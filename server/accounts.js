// Players, their progress and their records (branch accounts). One file of SQLite beside the live copy, so putting a new version live never touches it.
// Nobody needs an account to play. An account begins as a guest (a name and a key kept as a cookie) and can be joined with Google; a code of 16 letters brings it to another device.
// Kept: name, time of the last visit, progress, records, and from Google only the number that says who it is. No mail address, no picture, no real name.
'use strict';
const crypto=require('crypto'), fs=require('fs'), path=require('path');
const YEAR=365*864e5, ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LIMIT={players:2000,save:300e3,kept:6};
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'), token=()=>crypto.randomBytes(32).toString('base64url'), codeOf=()=>Array.from({length:16},()=>ABC[crypto.randomInt(32)]).join('');
const TABLES=`
create table if not exists players(id text primary key, name text not null, made integer not null, seen integer not null) strict;
create table if not exists logins(kind text not null, who text not null, player text not null references players on delete cascade, made integer not null, primary key(kind,who)) strict;
create table if not exists sessions(key text primary key, player text not null references players on delete cascade, made integer not null, seen integer not null) strict;
create table if not exists codes(key text primary key, player text not null unique references players on delete cascade, made integer not null) strict;
create table if not exists saves(player text not null references players on delete cascade, n integer not null, at integer not null, body text not null, primary key(player,n)) strict;
create table if not exists records(player text not null references players on delete cascade, mode text not null, won integer not null default 0, lost integer not null default 0, drawn integer not null default 0, primary key(player,mode)) strict;
create table if not exists bests(player text not null references players on delete cascade, boss text not null, pts integer not null, t real not null, team text not null, at integer not null, primary key(player,boss)) strict;
create table if not exists fights(id integer primary key, at integer not null, mode text not null, secs real not null, result text not null) strict;`;

/* ---------- Google: is this really their word? ---------- */
let certs={at:0,keys:[]};
async function googleKeys(){ if(Date.now()-certs.at>36e5){ const r=await fetch('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(6000)}); if(!r.ok)throw new Error('no keys'); certs={at:Date.now(),keys:(await r.json()).keys}; } return certs.keys; }
// Checks the signature, for whom it was made, by whom and until when. Returns the number of the person or null
async function googleWho(word,client,keys=googleKeys){ const p=String(word).split('.'); if(p.length!==3)return null; let h,c; try{ [h,c]=p.slice(0,2).map(s=>JSON.parse(Buffer.from(s,'base64url'))); }catch{ return null; }
  if(h.alg!=='RS256')return null; const jwk=(await keys()).find(k=>k.kid===h.kid); if(!jwk)return null; if(!crypto.verify('RSA-SHA256',Buffer.from(p[0]+'.'+p[1]),crypto.createPublicKey({key:jwk,format:'jwk'}),Buffer.from(p[2],'base64url')))return null;
  const now=Date.now()/1000; if(c.aud!==client||!['accounts.google.com','https://accounts.google.com'].includes(c.iss)||!(c.exp>now-30)||c.nbf&&c.nbf>now+60||typeof c.sub!=='string'||!c.sub||c.sub.length>255)return null; return c.sub; }

module.exports=function accounts({file,client='',keys}={}){ const{DatabaseSync}=require('node:sqlite'); fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
  const db=new DatabaseSync(file); db.exec('pragma journal_mode=wal; pragma foreign_keys=on; pragma busy_timeout=3000; pragma synchronous=normal;'+TABLES); try{ fs.chmodSync(file,0o600); }catch{}
  const Q=new Map(), q=s=>{ let p=Q.get(s); if(!p)Q.set(s,p=db.prepare(s)); return p; }, one=(s,...a)=>q(s).get(...a), all=(s,...a)=>q(s).all(...a), run=(s,...a)=>q(s).run(...a);
  const together=f=>{ db.exec('begin immediate'); try{ const r=f(); db.exec('commit'); return r; }catch(e){ db.exec('rollback'); throw e; } };
  const cleanName=s=>typeof s==='string'?s.replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12):'';

  /* ---------- who is it ---------- */
  function newPlayer(name){ if(one('select count(*) n from players').n>=LIMIT.players)throw Object.assign(new Error('full'),{code:503}); const id=crypto.randomUUID(),now=Date.now(); run('insert into players values(?,?,?,?)',id,cleanName(name)||'Player',now,now); return id; }
  function open(player){ const t=token(),now=Date.now(); run('insert into sessions values(?,?,?,?)',hash(t),player,now,now); run('delete from sessions where seen<?',now-YEAR); return t; }
  const keyIn=req=>((req.headers.cookie||'').match(/(?:^|; )splotl=([\w-]{43})(?:;|$)/)||[])[1];
  function whoIs(req){ const k=keyIn(req); if(!k)return null; const s=one('select player,seen from sessions where key=?',hash(k)); if(!s)return null; const now=Date.now(); if(now-s.seen>36e5){ run('update sessions set seen=? where key=?',now,hash(k)); run('update players set seen=? where id=?',now,s.player); } return s.player; }
  const newCode=player=>{ const c=codeOf(); run('insert into codes values(?,?,?) on conflict(player) do update set key=excluded.key, made=excluded.made',hash(c),player,Date.now()); return c.match(/.{4}/g).join('-'); };
  const about=player=>{ const p=one('select name,made from players where id=?',player); return{name:p.name,made:p.made,google:!!one("select 1 y from logins where player=? and kind='google'",player),save:one('select max(n) n from saves where player=?',player).n||0,records:all('select mode,won,lost,drawn from records where player=?',player)}; };

  /* ---------- progress ---------- */
  function putSave(player,base,body){ const now=Date.now(); return together(()=>{ const have=one('select n,body from saves where player=? order by n desc limit 1',player),n=have?have.n:0; if(have&&have.body===body)return{n}; if(base!==n)return{clash:1,n,body:have.body}; run('insert into saves values(?,?,?,?)',player,n+1,now,body); run('delete from saves where player=? and n<=?',player,n+1-LIMIT.kept); return{n:n+1}; }); }

  /* ---------- records ---------- */
  // After an online fight: [[player or null, 'won'|'lost'|'drawn'], ...]
  function fought(mode,secs,L){ if(!L.some(x=>x[0]))return; together(()=>{ run('insert into fights(at,mode,secs,result) values(?,?,?,?)',Date.now(),mode,secs,JSON.stringify(L)); run('delete from fights where id<=(select max(id) from fights)-5000'); for(const[p,how]of L)if(p&&one('select 1 y from players where id=?',p)){ run('insert or ignore into records(player,mode) values(?,?)',p,mode); run(`update records set ${{won:'won',lost:'lost',drawn:'drawn'}[how]}=${{won:'won',lost:'lost',drawn:'drawn'}[how]}+1 where player=? and mode=?`,p,mode); } }); }
  const board=()=>({versus:all("select p.name, sum(r.won) won, sum(r.lost) lost, sum(r.drawn) drawn from records r join players p on p.id=r.player group by p.id having won+lost+drawn>0 order by won desc, lost limit 100"),challenge:all('select b.boss, p.name, b.pts, b.t, b.team from bests b join players p on p.id=b.player order by b.boss, b.pts desc, b.t')});
  // The best Challenge result comes from the browser, so it can be made up. Good enough among friends
  function putBest(player,b){ if(!/^[a-z]{2,12}$/.test(b.boss)||!Number.isInteger(b.pts)||b.pts<0||b.pts>200||!(b.t>=5&&b.t<=600)||!Array.isArray(b.team)||b.team.length>3)return false; const team=JSON.stringify(b.team.map(q=>[].concat(q).slice(0,2).map(s=>String(s).slice(0,12)))),o=one('select pts,t from bests where player=? and boss=?',player,b.boss); if(o&&(o.pts>b.pts||o.pts===b.pts&&o.t<=b.t))return true; run('insert into bests values(?,?,?,?,?,?) on conflict(player,boss) do update set pts=excluded.pts,t=excluded.t,team=excluded.team,at=excluded.at',player,b.boss,b.pts,b.t,team,Date.now()); return true; }

  /* ---------- what a browser may ask ---------- */
  const tries=new Map(); // address and kind -> times. Against guessing codes and making thousands of guests
  const often=(req,kind,most)=>{ const now=Date.now(),k=kind+' '+(req.headers['cf-connecting-ip']||(req.headers['x-forwarded-for']||'').split(',').pop().trim()||req.socket.remoteAddress); if(tries.size>5000)tries.clear(); const L=(tries.get(k)||[]).filter(t=>now-t<36e5); L.push(now); tries.set(k,L); return L.length>most; };
  const read=req=>new Promise((ok,no)=>{ let n=0; const L=[]; req.on('data',d=>{ n+=d.length; if(n>LIMIT.save+2000){ no(Object.assign(new Error('big'),{code:413})); req.destroy(); return; } L.push(d); }); req.on('end',()=>{ try{ const o=L.length?JSON.parse(Buffer.concat(L)):{}; o&&typeof o==='object'?ok(o):no(Object.assign(new Error('text'),{code:400})); }catch{ no(Object.assign(new Error('text'),{code:400})); } }); req.on('error',no); });
  async function answer(req,res){ const p=new URL(req.url,'http://x').pathname; if(!p.startsWith('/api/'))return false;
    const safe=/https/.test(req.headers['x-forwarded-proto']||'')||(req.headers['cf-visitor']||'').includes('https'), say=(code,o,cookie)=>{ const h={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}; if(cookie!==undefined)h['Set-Cookie']=`splotl=${cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${cookie?YEAR/1000:0}${safe?'; Secure':''}`; res.writeHead(code,h).end(JSON.stringify(o)); };
    try{ const what=req.method+' '+p.slice(5), me=whoIs(req);
      if(req.method!=='GET'&&req.headers['x-splotl']!=='1')return say(403,{why:'no'}),true; // another web page cannot set this header, so it cannot speak for the player
      if(what==='GET me')return say(200,{me:me?about(me):null,google:client}),true;
      if(what==='GET board')return say(200,board()),true;
      const d=req.method==='GET'?{}:await read(req);
      if(what==='POST guest'){ if(me)return say(200,{me:about(me)}),true; if(often(req,'new',12))return say(429,{why:'Too many new players from here. Try again in an hour.'}),true; const id=newPlayer(d.name); return say(200,{me:about(id),code:newCode(id),fresh:1},open(id)),true; }
      if(what==='POST google'){ if(!client)return say(404,{why:'Google is not set up here.'}),true; if(often(req,'google',40))return say(429,{why:'Too many tries. Try again in an hour.'}),true; let who=null; try{ who=await googleWho(d.word,client,keys); }catch{ return say(502,{why:'Google does not answer.'}),true; } if(!who)return say(401,{why:'Google did not confirm this.'}),true;
        const had=one("select player from logins where kind='google' and who=?",who); if(had)return say(200,{me:about(had.player),same:had.player===me},had.player===me?undefined:open(had.player)),true;
        if(me&&one("select 1 y from logins where player=? and kind='google'",me))return say(409,{why:'This account already has another Google account.'}),true;
        const id=me||newPlayer(d.name); run("insert into logins values('google',?,?,?)",who,id,Date.now()); return say(200,{me:about(id),fresh:me?0:1},me?undefined:open(id)),true; }
      if(what==='POST code'){ if(often(req,'code',15))return say(429,{why:'Too many tries. Try again in an hour.'}),true; const c=String(d.code||'').toUpperCase().replace(/[^A-Z2-9]/g,''),h=c.length===16&&one('select player from codes where key=?',hash(c)); return h?say(200,{me:about(h.player)},open(h.player)):say(404,{why:'No account has this code.'}),true; }
      if(!me)return say(401,{why:'Not signed in.'}),true;
      if(what==='POST newcode')return say(200,{code:newCode(me)}),true;
      if(what==='POST name'){ const n=cleanName(d.name); if(n)run('update players set name=? where id=?',n,me); return say(200,{me:about(me)}),true; }
      if(what==='GET save'){ const s=one('select n,at,body from saves where player=? order by n desc limit 1',me); return say(200,s||{n:0}),true; }
      if(what==='PUT save'){ if(typeof d.body!=='string'||d.body.length>LIMIT.save||!Number.isInteger(d.base))return say(400,{why:'text'}),true; const r=putSave(me,d.base,d.body); return say(r.clash?409:200,r),true; }
      if(what==='POST best')return say(putBest(me,d)?200:400,{}),true;
      if(what==='POST out'){ run('delete from sessions where key=?',hash(keyIn(req))); return say(200,{},''),true; }
      if(what==='DELETE me'){ run('delete from players where id=?',me); return say(200,{},''),true; }
      return say(404,{why:'Not found'}),true;
    }catch(e){ if(!e.code||e.code>=500)console.error('account',e.message); if(!res.headersSent)say(Number.isInteger(e.code)?e.code:500,{why:e.message==='full'?'No more accounts can be made.':'Something went wrong.'}); return true; } }
  // A copy of everything, one for each of the last seven days
  function backup(){ const f=path.join(path.dirname(file),`copy-${new Date().getDay()}.db`); try{ fs.rmSync(f,{force:true}); db.exec(`vacuum into '${f.replaceAll("'","''")}'`); fs.chmodSync(f,0o600); }catch(e){ console.error('backup',e.message); } }
  const daily=setInterval(backup,864e5); daily.unref();
  return{answer,whoIs,fought,backup,putSave,close(){ clearInterval(daily); db.close(); }}; };
module.exports.googleWho=googleWho;
