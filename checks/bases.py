# Bases on a phone and desktop, then two friends and a watcher in an online room.
import os,sys,socket,subprocess,time,base64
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
    p.set_default_timeout(24000)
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
    m.views.forEach((v,i)=>{v.ready=0; v.bot=false; v.p.x=[2230,2800,1512,1970,2620,3180][i]; v.p.y=[424,560,560,288,288,560][i];});
    for(let i=0;i<168;i++)stepBases(m,DT);
    Object.assign(m.views[1].p,{x:2410,y:424});
}"""
rules="""()=>{
  const results={},make=()=>{ const m=newMatch(fillSix([],HEROES),{bases:1,ready:0}); for(const v of m.views)v.bot=false; return m; };
  for(const [count,ticks] of [[1,288],[2,180],[3,120]]){
    const m=make(),b=m.bases[0],friends=m.views.filter(v=>!v.side).slice(0,count);
    for(const v of friends)v.p.x=b.x;
    for(let i=1;i<ticks;i++)stepBases(m,DT);
    const before=b.side; stepBases(m,DT);
    results['capture with '+count]=before===-1&&b.side===0&&friends.every(v=>v.takes===1&&Math.abs(v.held-DT*ticks)<.001);
  }
  const m=make(),[a,b,c]=m.bases,[v,r]=m.views,run=n=>{while(n-->0)stepBases(m,DT)};
  const first=make(),nearest=first.views[4];
  first.ins[4].x=1;
  for(let i=0;i<360;i++)stepMatch(first,DT);
  results['three seconds from closest start']=nearest.p.x<a.x-BASES.radius;
  for(const d of[-1,1]){
    const edge=make(),p=edge.views[0].p;
    p.x=d>0?1426:BASES.width-1426; p.y=152;
    stepMatch(edge,DT); edge.ins[0].down=edge.ins[0].jump=true;
    for(let i=0;i<100;i++)stepMatch(edge,DT);
    results['drop with one foot on ledge '+d]=p.y===FLOOR&&p.ground;
  }
  const guard=make(),[home,away]=guard.views;
  away.p.x=BASES.safe+50; guard.ins[1].x=-1; guard.ins[1].dash=true; guard.ins[1].fire=true;
  for(let i=0;i<180;i++)stepMatch(guard,DT);
  inView(away,()=>pvpDamage(away.mobs[0],500,false,'shot','ilvara'));
  results['protected start']=away.p.x>=BASES.safe+22&&home.team[0].hp===home.team[0].max;
  for(const [i,s] of SLUICES.entries()){
    const n=make(),[hero,foe]=n.views,p=hero.p,k=n.ins[0],step=t=>{while(t-->0)stepMatch(n,DT)};
    p.x=s.doors[0]; k.down=k.jump=true; step(60);
    results['hatch '+i]=p.y===BASES.depth&&p.ground;
    foe.p.x=s.x; step(1); results['hidden '+i]=!baseVisible(foe.p,p)&&foe.mobs[0].gone===1;
    foe.p.x=s.doors[1]; results['visible from entrance '+i]=baseVisible(foe.p,p);
    hero.team[0].hp=10; k.down=false; k.x=1; step(156); k.x=0; step(50);
    results['healing light '+i]=hero.team[0].hp>10&&p.y===BASES.depth;
    k.jump=true; step(90); results['roof '+i]=p.y===BASES.depth;
    k.x=1; step(152); k.x=0; step(24); k.jump=true; step(116);
    results['exit '+i]=p.y===FLOOR&&p.ground;
    const remote=make(); remote.remote=true;
    p.y=BASES.depth;
    applySnap(remote,snapMatch(n),0,null);
    results['joining below '+i]=remote.views[0].p.y===BASES.depth&&remote.views[0].p.x===r2(p.x);
    p.y=FLOOR;
    applySnap(remote,snapMatch(n),0,{x:p.x,y:BASES.depth});
    results['correct to surface '+i]=remote.views[0].p.y===FLOOR;
  }
  v.p.x=b.x; run(120); results['under bridge does not count']=!b.progress;
  v.p.y=b.y; v.p.ground=false; run(120); results['airborne does not count']=!b.progress;
  v.p.ground=true; run(144); r.p.x=b.x; r.p.y=b.y; run(120); results['contest freezes']=b.contested&&Math.abs(b.progress-.5)<.001;
  v.p.x=720; r.p.x=2900; v.p.y=r.p.y=FLOOR; run(120); results['abandoned progress drains slowly']=b.progress>0&&b.progress<.5;
  a.side=0; b.side=0; c.side=1; run(120);
  results['middle scores 50% more']=Math.abs(m.score[0]-m.score[1]*2.5)<.001;
  r.p.x=a.x; run(288); results['neutral first']=a.side===-1&&r.takes===0;
  run(288); results['then taken']=a.side===1&&r.takes===1;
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
  m.score=[15,20]; m.t=BASES.time; run(1); results['time']=m.over.why==='time'&&m.over.side===1;
  const n=make(); n.score[0]=99.999; n.bases[0].side=0; stepBases(n,DT);
  results['full']=n.over.why==='full'&&n.over.side===0&&n.score[0]===100;
  g=match.views[match.me]; return results;
}"""
try:
  with sync_playwright() as pw:
    browser=pw.chromium.launch()
    A=page('Sage')
    check('page fits',A.evaluate("$('duel').scrollHeight<=innerHeight+1"))
    A.click('#vmode-3v3')
    # Each part can also run separately on a busy two-core host.
    part=os.environ.get('BASES_PART','all')
    if part in ('all','offline'):
      A.click('#vbot'); shot(A,'start')
      for name,value in A.evaluate(rules).items(): check(name,value)
      A.evaluate(scene); A.wait_for_timeout(950); shot(A,'phone')
      check('on the field',A.evaluate("match.bases[1].contested&&match.views.length===6&&match.views.every(v=>v.team.length===1)"))
      A.evaluate("()=>{match.views[1].p.x=2800; match.bases[1].progress=.99}")
      A.wait_for_function("g.takes===1"); shot(A,'taken')
      A.evaluate("""()=>{const m=match; m.bases[2].side=g.side; m.views[1].p.x=m.bases[2].x;
        m.views[0].p.x=1970; m.views[5].p.x=2930; m.views[4].p.x=1660;
        inView(m.views[1],()=>{m.views[2].team[0].hp=1; pvpDamage(g.mobs[1],500,false,'shot','ilvara')});
      }""")
      shot(A,'threat')
      check('offscreen attack and fallen friend',A.evaluate("match.bases[2].active&&match.views[2].falls===1"))
      A.evaluate("()=>{g.p.x=SLUICES[0].doors[0]; g.p.y=FLOOR; Object.assign(match.views[3].p,{x:1700,y:BASES.depth})}")
      A.wait_for_timeout(650); shot(A,'entrance')
      A.evaluate("()=>{g.p.x=1504; g.p.y=BASES.depth}"); shot(A,'tunnel')
      check('camera follows underground',A.evaluate("g.p.y===BASES.depth&&(g.p.y+camY+sky)*wcss<innerHeight*.72"))
      A.evaluate("()=>{g.p.x=1240; g.p.y=152}"); shot(A,'high')
      check('camera follows high road',A.evaluate("g.p.y===152&&(g.p.y+camY+sky)*wcss>innerHeight*.36"))
      A.evaluate("match.score[0]=99.999"); A.wait_for_function("state==='done'"); shot(A,'end'); A.click('#dleave')
      check('offline frames',A.evaluate('BROKE.n===0'))
      big=page('Sage',False); big.click('#vmode-3v3'); big.click('#vbot'); big.evaluate(scene); big.wait_for_timeout(1000); shot(big,'desktop')
      # One cutaway for review, with both vaults open. No gameplay fog is changed.
      data=big.evaluate('''()=>{
        const c=document.createElement('canvas'); c.width=W; c.height=1024;
        const old=[G,cam,vw,lowest,camY,g.sluiceFade];
        G=c.getContext('2d'); cam=0; vw=W; lowest=900; camY=0; g.sluiceFade=[1,1];
        G.translate(0,136); drawScenery(G,1,W); drawGround(G,0,W); drawDeep(G,0,W);
        drawSluices(1,0,false); drawBases(1);
        [G,cam,vw,lowest,camY,g.sluiceFade]=old;
        return c.toDataURL().split(',')[1];
      }''')
      with open(O+'/bases-whole.png','wb') as f: f.write(base64.b64decode(data))
      big.close()
    if part in ('all','online'):
      A.click('#vmake'); A.wait_for_function('inRoom()'); code=A.inner_text('#droomcode')
      B=page('Rain'); B.click('#vcode'); B.fill('#dcode',code); B.click('#djoin'); A.wait_for_function('inRoom().who.length===2')
      B.click('#dside'); A.wait_for_function('inRoom().who[1].side===1'); B.click('#dside'); A.wait_for_function('inRoom().who[1].side===0')
      W=page('Iris'); W.click('#vcode'); W.fill('#dcode',code); W.click('#dlook'); A.wait_for_function('inRoom().who.length===3')
      players=[A,B,W]
      for p in players:
          p.evaluate("""()=>{ window.D=draw; draw=()=>{}; window.rounds={}; const apply=applySnap;
            applySnap=(m,s,i,past)=>{apply(m,s,i,past); if(s.t>0)rounds[s.t]=[m.score,m.bases.map(b=>[b.side,b.progress,b.contested]),m.views.map(v=>[v.kos,v.falls,v.takes,v.held])];};
          }""")
      # Steer a real client to the hatch, using only the ordinary input stream.
      A.evaluate('''()=>{
        const read=readKeys;
        readKeys=()=>{
          read();
          if(!match||match.ready>0||g.p.y>FLOOR)return;
          const dx=SLUICES[0].doors[0]-g.p.x;
          input.x=Math.abs(dx)>24?Math.sign(dx):0;
          if(!input.x&&g.p.ground&&g.p.y===FLOOR)input.down=input.jump=true;
        };
      }''')
      A.click('#dgo'); B.click('#dgo')
      for p in players: p.wait_for_function("state==='play'&&match&&match.net")
      check('friends and watcher',[p.evaluate('[match.you,g.side]') for p in players]==[[0,0],[2,0],[-1,0]])
      W.click('#look-1')
      check('watching right side',W.evaluate('g.side===1&&sideC(g)===TEAMC[0]&&sideC(match.views[0])===TEAMC[1]'))
      A.wait_for_function("match&&match.t>10",timeout=40000)
      for p in players: p.wait_for_function('match.views[0].p.y===BASES.depth')
      check('phone prediction and watcher agree in tunnel',all(p.evaluate('Math.abs(match.views[0].p.x-SLUICES[0].doors[0])<96') for p in players))
      logs=[p.evaluate('rounds') for p in players]
      keys=set(logs[0]).intersection(*logs[1:])
      check('same scores, zones and stats for both players and watcher',len(keys)>20 and all(logs[0][k]==logs[1][k]==logs[2][k] for k in keys))
      stats=logs[0][max(keys,key=float)][2]
      check('online counters',len(stats)==6 and all(all(x is not None for x in v) for v in stats) and sum(v[2] for v in stats)>0 and sum(v[3] for v in stats)>0 and sum(v[0]-v[1] for v in stats)==0)
      W.click('#look-0')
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
