# Bases on a phone and desktop, then two friends and a watcher in an online room.
import os,sys,socket,subprocess,time
from playwright.sync_api import sync_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0))
    port=sock.getsockname()[1]
srv=subprocess.Popen(['node',here+'/server/server.js'],env={**os.environ,'PORT':str(port)},stderr=subprocess.PIPE)
time.sleep(1)
errors=[]
def check(name,value):
    print('ok  ' if value else 'FAIL',name)
    if not value: errors.append(name)
def shot(page,name):
    page.wait_for_timeout(350)
    page.screenshot(path=O+'/bases-'+name+'.png')
def page(name,phone=True):
    w,h=(844,390) if phone else (1920,1080)
    p=browser.new_page(viewport={'width':w,'height':h},has_touch=phone,is_mobile=phone)
    p.set_default_timeout(12000)
    p.on('pageerror',lambda e: errors.append(str(e)+(e.stack or '')[:400]))
    p.goto('http://127.0.0.1:%d/?menu'%port)
    p.wait_for_function('ART.ready')
    p.evaluate('n=>{save.name=n; backStage=()=>{}}',name)
    p.click('#duelbtn')
    return p
# Pin the combatants in place for the pictures. The capture ring is filled
# by the real rules before the rival steps in.
scene="""()=>{ const m=match; m.ready=0; m.t=76; m.score=[36,54];
    m.bases[0].side=0; m.bases[2].side=1;
    m.views.forEach((v,i)=>{v.ready=0; v.bot=false; v.p.x=[1410,2240,512,1120,1880,2570][i];});
    for(let i=0;i<228;i++)stepBases(m,DT);
    m.views[1].p.x=1590;
}"""
rules="""()=>{
  const results={},make=()=>{ const m=newMatch(fillSix([],HEROES),{bases:1,ready:0}); for(const v of m.views)v.bot=false; return m; };
  for(const [count,ticks] of [[1,360],[2,240],[3,180]]){
    const m=make(),b=m.bases[0],friends=m.views.filter(v=>!v.side).slice(0,count);
    for(const v of friends)v.p.x=b.x;
    for(let i=1;i<ticks;i++)stepBases(m,DT);
    const before=b.side; stepBases(m,DT);
    results['capture with '+count]=before===-1&&b.side===0&&friends.every(v=>v.takes===1&&Math.abs(v.held-DT*ticks)<.001);
  }
  const m=make(),[a,b,c]=m.bases,[v,r]=m.views,run=n=>{while(n-->0)stepBases(m,DT)};
  v.p.x=b.x; v.p.ground=false; run(120); results['airborne does not count']=!b.progress;
  v.p.ground=true; run(180); r.p.x=b.x; run(120); results['contest freezes']=b.contested&&Math.abs(b.progress-.5)<.001;
  v.p.x=100; r.p.x=2900; run(120); results['abandoned progress drains slowly']=b.progress>0&&b.progress<.5;
  a.side=0; b.side=0; c.side=1; run(120);
  results['two held score twice as fast']=Math.abs(m.score[0]-m.score[1]*2)<.001;
  r.p.x=a.x; run(360); results['neutral first']=a.side===-1&&r.takes===0;
  run(360); results['then taken']=a.side===1&&r.takes===1;
  v.team[0].hp=1; inView(r,()=>pvpDamage(r.mobs[0],500,false,'shot','ilvara'));
  results['fall']=v.falls===1&&r.kos===1&&v.team[0].dead;
  const copy=newMatch(m.views.map(v=>({team:[[v.team[0].id,v.w.id]]})),{bases:1,remote:1,ready:0});
  applySnap(copy,snapMatch(m),0,null);
  results['all four stats in snapshots']=copy.views.every((o,i)=>['kos','falls','takes','held'].every(k=>o[k]===r2(m.views[i][k])));
  for(let i=0;i<602;i++)stepMatch(m,DT);
  copy.views[0].p.x=b.x;
  applySnap(copy,snapMatch(m),0,null);
  results['respawn without pending inputs']=copy.views[0].p.x===v.p.x&&!copy.views[0].team[0].dead;
  results['safe return']=!v.team[0].dead&&v.p.x===baseSpawn(v)&&v.p.inv>0&&v.team[0].hp===v.team[0].max;
  m.t=180; run(1); results['time']=m.over.why==='time'&&m.over.side===1;
  const n=make(); n.score[0]=99.999; n.bases[0].side=0; stepBases(n,DT);
  results['full']=n.over.why==='full'&&n.over.side===0&&n.score[0]===100;
  g=match.views[match.me]; return results;
}"""
try:
  with sync_playwright() as pw:
    browser=pw.chromium.launch()
    A=page('Sage')
    check('page fits',A.evaluate("$('duel').scrollHeight<=innerHeight+1"))
    A.click('#vmode-3v3'); A.click('#vbot'); shot(A,'start')
    for name,value in A.evaluate(rules).items(): check(name,value)
    A.evaluate(scene); A.wait_for_timeout(950); shot(A,'phone')
    check('on the field',A.evaluate("match.bases[1].contested&&match.views.length===6&&match.views.every(v=>v.team.length===1)"))
    A.evaluate("()=>{match.views[1].p.x=2100; match.bases[1].progress=.99}")
    A.wait_for_function("g.takes===1"); shot(A,'taken')
    A.evaluate("""()=>{const m=match; m.bases[2].side=g.side; m.views[1].p.x=m.bases[2].x;
      m.views[5].p.x=2210; m.views[4].p.x=1660;
      inView(m.views[1],()=>{m.views[2].team[0].hp=1; pvpDamage(g.mobs[1],500,false,'shot','ilvara')});
    }""")
    shot(A,'threat')
    check('offscreen attack and fallen friend',A.evaluate("match.bases[2].active&&match.views[2].falls===1"))
    A.evaluate("match.score[0]=99.999"); A.wait_for_function("state==='done'"); shot(A,'end'); A.click('#dleave')
    big=page('Sage',False); big.click('#vmode-3v3'); big.click('#vbot'); big.evaluate(scene); big.wait_for_timeout(1000); shot(big,'desktop'); big.close()
    A.click('#vmake'); A.wait_for_function('inRoom()'); code=A.inner_text('#droomcode')
    B=page('Rain'); B.click('#vcode'); B.fill('#dcode',code); B.click('#djoin'); A.wait_for_function('inRoom().who.length===2')
    B.click('#dside'); A.wait_for_function('inRoom().who[1].side===1'); B.click('#dside'); A.wait_for_function('inRoom().who[1].side===0')
    W=page('Iris'); W.click('#vcode'); W.fill('#dcode',code); W.click('#dlook'); A.wait_for_function('inRoom().who.length===3')
    players=[A,B,W]
    for p in players:
        p.evaluate("""()=>{ window.D=draw; draw=()=>{}; window.rounds={}; const apply=applySnap;
          applySnap=(m,s,i,past)=>{apply(m,s,i,past); if(s.t>0)rounds[s.t]=[m.score,m.bases.map(b=>[b.side,b.progress,b.contested]),m.views.map(v=>[v.kos,v.falls,v.takes,v.held])];};
        }""")
    A.click('#dgo'); B.click('#dgo')
    for p in players: p.wait_for_function("state==='play'&&match&&match.net")
    check('friends and watcher',[p.evaluate('[match.you,g.side]') for p in players]==[[0,0],[2,0],[-1,0]])
    W.click('#look-1')
    check('watching right side',W.evaluate('g.side===1&&sideC(g)===TEAMC[0]&&sideC(match.views[0])===TEAMC[1]'))
    A.wait_for_function("match&&match.t>7",timeout=40000)
    logs=[p.evaluate('rounds') for p in players]
    keys=set(logs[0]).intersection(*logs[1:])
    check('same scores, zones and stats for both players and watcher',len(keys)>20 and all(logs[0][k]==logs[1][k]==logs[2][k] for k in keys))
    stats=logs[0][max(keys,key=float)][2]
    check('online counters',len(stats)==6 and all(all(x is not None for x in v) for v in stats) and sum(v[2] for v in stats)>0 and sum(v[3] for v in stats)>0 and sum(v[0]-v[1] for v in stats)==0)
    W.evaluate('()=>{draw=D}'); shot(W,'watch')
    check('no frame errors',all(p.evaluate('BROKE.n===0') for p in players))
    browser.close()
finally:
    srv.terminate()
    err=srv.stderr.read().decode()
    if err: errors.append(err[:600])
    if errors: print(errors[:3])
print('errors',errors)
sys.exit(bool(errors))
