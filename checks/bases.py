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
# Compare colour across the field separately from the opaque part of the HUD.
colour="""()=>{
  const w=cv.width,h=cv.height;
  const sample=(x,y,width,height)=>{
    const a=cx.getImageData(x*w/hw,y*h/hh,width*w/hw,height*h/hh).data;
    let sum=0;
    for(let i=0;i<a.length;i+=16)sum+=Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2]);
    return sum*16/a.length;
  };
  // The score bar is opaque. The sky around the portraits is part of the field.
  return [sample(0,hh*.42,hw,hh*.28),sample(hw/2+62,23,42,16)];
}"""
# Pin the combatants in place for the pictures. The capture ring is filled
# by the real rules before the rival steps in.
scene="""()=>{ const m=match; m.ready=0; m.t=76; m.score=[36,54];
    m.bases[0].side=0; m.bases[2].side=1;
    const mid=m.bases[1].x;
    m.views.forEach((v,i)=>{v.ready=0; v.bot=false; v.p.x=mid+[-90,480,-808,-416,178,860][i]; v.p.y=[424,560,560,152,288,560][i];});
    for(let i=0;i<168;i++)stepBases(m,DT);
    Object.assign(m.views[1].p,{x:mid+90,y:424});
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
    p.x=BASES.width/2-d*222; p.y=152;
    stepMatch(edge,DT); edge.ins[0].down=edge.ins[0].jump=true;
    for(let i=0;i<100;i++)stepMatch(edge,DT);
    results['drop with one foot on ledge '+d]=p.y===BASES.bridge&&p.ground;
  }
  for(const [i,base] of m.bases.entries()){
    const n=make(),p=n.views[0].p,k=n.ins[0];
    const step=t=>{while(t-->0)stepMatch(n,DT)};
    // One jump from the bridge or two from the step beside an outer ring.
    const d=i===2?-1:1;
    p.x=base.x-(i===1?0:d*224); p.y=BASES.bridge; step(2);
    k.jumpHeld=k.jump=true;
    if(i!==1){ k.x=d; step(45); k.jump=true; step(36); k.x=0; }
    step(120);
    results['overlook '+base.id]=p.ground&&p.y===(i===1?288:152)&&Math.abs(p.x-base.x)<130&&!n.bases[i].progress;
  }
  const squad=make(),bot=squad.views[0],ring=squad.bases[0];
  bot.bot=true; bot.target=ring; bot.p.x=ring.x; bot.team[0].hp=bot.team[0].max*.2;
  ring.taking=bot.side; ring.progress=.95;
  for(let i=0;i<20;i++)stepMatch(squad,DT);
  results['wounded bot finishes close capture then retreats']=ring.side===bot.side&&bot.retreat;
  for(let i=0;i<500;i++)stepMatch(squad,DT);
  results['bot reaches home without firing']=baseSafe(bot)&&bot.healing&&!bot.p.n;
  for(let i=0;i<480;i++)stepMatch(squad,DT);
  results['healthy bot returns to play']=!bot.retreat&&!baseSafe(bot)&&bot.team[0].hp>=bot.team[0].max*.9;
  const guard=make(),[home,away]=guard.views;
  guard.server=true;
  away.p.x=BASES.safe+50; guard.ins[1].x=-1; guard.ins[1].dash=true; guard.ins[1].fire=true;
  stepMatch(guard,DT);
  results['server ignores dash']=!away.p.dash&&!away.p.ghost&&!away.p.dcd;
  for(let i=1;i<180;i++)stepMatch(guard,DT);
  inView(away,()=>pvpDamage(away.mobs[0],500,false,'shot','ilvara'));
  results['protected start']=away.p.x>=BASES.safe+22&&home.team[0].hp===home.team[0].max;
  const heal=make(),hero=heal.views[0],h=hero.team[0],k=heal.ins[0],step=t=>{while(t-->0)stepMatch(heal,DT)};
  const atHP=f=>Math.abs(h.hp/h.max-f)<1e-6;
  h.hp=h.max*.1; step(480);
  results['home heals 20% each second without stacking']=atHP(.9)&&hero.healing;
  step(120); results['healing capped']=atHP(1)&&!hero.healing;
  hero.p.x=700; h.hp=h.max*.4; k.fire=true; step(1); k.fire=false;
  step(360); results['no healing in first three seconds']=atHP(.4)&&!hero.healing;
  step(120); results['quiet heals 5% each second']=atHP(.45)&&hero.healing;
  const remote=make(); remote.remote=true; applySnap(remote,snapMatch(heal),0,null);
  const hp=remote.views[0].team[0].hp;
  for(let i=0;i<480;i++)stepMatch(remote,DT);
  results['client shows healing but waits for HP']=remote.views[0].healing&&remote.views[0].team[0].hp===hp;
  k.fire=true; step(1); k.fire=false;
  results['shot stops healing']=!hero.healing&&atHP(.45);
  step(420);
  const foe=heal.views[1],before=h.hp;
  inView(foe,()=>pvpDamage(foe.mobs[0],50,false,'shot','ilvara'));
  const hurt=h.hp; step(1); // finish the step in which the hit landed
  step(360);
  results['hit stops healing']=hurt<before&&h.hp===hurt&&!hero.healing;
  step(1); results['quiet resumes after hit']=hero.healing&&h.hp>hurt;
  // Oren needs a visible target to cast.
  foe.p.x=1000; step(1); k.buddy=true; step(1);
  results['skill stops healing']=(hero.casts===1||hero.tosses===1)&&!hero.healing;
  step(370); h.en=ENERGY; k.ult=true; step(1);
  results['ultimate stops healing']=hero.ults===1&&!hero.healing;
  for(const [i,s] of SLUICES.entries()){
    const n=make(),[hero,foe]=n.views,p=hero.p,k=n.ins[0],step=t=>{while(t-->0)stepMatch(n,DT)};
    p.x=s.doors[0]; k.down=k.jump=true; step(60);
    results['hatch '+i]=p.y===BASES.depth&&p.ground;
    foe.p.x=s.x; step(1); results['hidden '+i]=!baseVisible(foe.p,p)&&foe.mobs[0].gone===1;
    foe.p.x=s.doors[1]; results['visible from entrance '+i]=baseVisible(foe.p,p);
    hero.team[0].hp=10; k.down=false; k.x=1; step(234); k.x=0; step(150);
    results['healing light '+i]=hero.team[0].hp>10&&p.y===BASES.depth;
    const h=hero.team[0],before=h.hp; step(120);
    results['light heals 12% without stacking '+i]=Math.abs(h.hp-before-h.max*.12)<.001;
    k.jump=true; step(90); results['roof '+i]=p.y===BASES.depth;
    k.x=1; step(230); k.x=0; step(24); k.jump=true; step(116);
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
      A.evaluate("()=>{match.views[1].p.x=match.bases[1].x+480; match.bases[1].progress=.99}")
      A.wait_for_function("g.takes===1"); shot(A,'taken')
      A.evaluate("""()=>{const m=match; m.bases[2].side=g.side; Object.assign(m.views[1].p,{x:m.bases[2].x,y:FLOOR});
        m.views[0].p.x=1970; m.views[5].p.x=2930; m.views[4].p.x=1660;
        inView(m.views[1],()=>{m.views[2].team[0].hp=1; pvpDamage(g.mobs[1],500,false,'shot','ilvara')});
      }""")
      shot(A,'threat')
      check('offscreen attack and fallen friend',A.evaluate("match.bases[2].active&&match.views[2].falls===1"))
      A.evaluate("()=>{g.p.x=SLUICES[0].doors[0]; g.p.y=FLOOR; Object.assign(match.views[3].p,{x:1700,y:BASES.depth})}")
      A.wait_for_timeout(650); shot(A,'entrance')
      A.evaluate("()=>{g.p.x=BASES.sideX; g.p.y=BASES.depth; g.team[0].hp=g.team[0].max*.6}"); shot(A,'tunnel')
      check('camera follows underground',A.evaluate("g.p.y===BASES.depth&&(g.p.y+camY+sky)*wcss<innerHeight*.72"))
      A.evaluate("()=>{g.p.x=BASES.sideX; g.p.y=152}"); A.wait_for_timeout(500); shot(A,'high')
      check('camera follows high road',A.evaluate("g.p.y===152&&(g.p.y+camY+sky)*wcss>innerHeight*.36&&(FLOOR+35+camY+sky)*wcss<innerHeight"))
      active=A.evaluate(colour)
      A.evaluate("""()=>{ g.team[0].hp=1; inView(match.views[1],()=>pvpDamage(g.mobs[0],500,false,'shot','ilvara')); }""")
      shot(A,'fallen'); fallen=A.evaluate(colour)
      check('grey field while fallen',A.evaluate('g.team[0].dead') and fallen[0]<active[0]*.5)
      check('score stays in colour',fallen[1]>50 and fallen[1]>active[1]*.9)
      A.evaluate('()=>{match.you=-1}'); A.wait_for_timeout(300)
      check('watching a fallen hero stays in colour',A.evaluate('g.team[0].dead') and A.evaluate(colour)[0]>active[0]*.75)
      A.evaluate('()=>{match.you=0; g.p.ko=.1}'); A.wait_for_function('!g.team[0].dead')
      shot(A,'returned')
      check('colour comes back on respawn',A.evaluate(colour)[0]>fallen[0]*1.8)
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
      # Render the same fallen snapshot for a player and watcher, then put
      # the live snapshot back before the next network event.
      fallen="""()=>{
        const live=snapMatch(match),down=snapMatch(match),q=down.v[0];
        q.p[PKEYS.indexOf('ko')]=4; q.m[0][0]=0; q.m[0][3]=1;
        const field=()=>{ D(performance.now()); return ("""+colour+""")()[0]; };
        const before=field();
        applySnap(match,down,match.you,null);
        const during=field();
        applySnap(match,live,match.you,null);
        return during/before;
      }"""
      check('online grey only for the fallen player',A.evaluate(fallen)<.5 and W.evaluate(fallen)>.75)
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
