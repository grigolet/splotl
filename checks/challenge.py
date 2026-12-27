# PORT=8931 python checks/challenge.py [full] with prototype served on localhost.
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
rules="""()=>{
  const keep=g; sim=true;
  const team=STARTERS.map(id=>[id,HEROES[id].sig,[],0,1]),ok=(v,k)=>{if(!v)throw Error(k);};
  const eq=(x,y,k)=>ok(x===y||Math.abs(x-y)<1e-7,k+' got '+x+' expected '+y);
  const put=(p,id='ccrab1')=>{ newStage(id,null,{team,mods:[hurdleMods(p)]}); g.ready=0; for(const q of g.team)q.en=0; return me(); };
  const stat=(k,o={})=>total(brackets(1,kit(me()),o).A.filter(a=>a[2]==='run'),k);
  const hit=o=>stat('dmg',o),step=t=>hook('step',t);
  const expected='12345678 1234 123 124 12 12 12 12 12 2 3 12 1 24 2 2 2 2 2 2 2 3 2 2 3 2'.split(' ');
  eq(HURDLES.length,26,'count'); eq(HURDLES.filter(h=>h.twist).length,11,'twists');
  eq(new Set(CHALLENGES.flatMap(c=>c.scenes)).size,16,'scenes');
  let tested=0;
  const tests={
    hp(s){ eq(callMob(['skid','L']).max,90*TOUGH*g.stage.L.tough*(1+s*.25),'servant HP'); put({hp:s},'ccrab4'); eq(g.mobs[0].max,LEVELS.ccrab4.hp*TOUGH*(1+s*.25),'boss HP'); },
    atk(s,m){ hurt(20,0); eq(m.max-m.hp,Math.round(20*(1+.25*s)*1.2*(1-heroDef(m)/1000)),'hurt'); },
    def(s){eq(foeDef({id:'crab'}),450+s*80,'def'); eq(tw('foe',{def:890}).def,900,'cap');},
    time(s){eq(hurdleTime({time:s}),210-20*s,'time');},
    reload(s){ for(const m of g.team){startLoad(m); eq(m.load,m.w.load*(1+.3*s),'load');} },
    slowskill(s){swapTo(2);useSkill();eq(me().cd,HEROES.tali.cd*(1+.25*s),'cooldown');},
    noenergy(s,m){energize(10);eq(m.en,10*(1-.35*s),'energy');},
    swapslow(s){swapTo(1);eq(g.swapT,SWAP+s,'swap');},
    noheal(s,m){const k=s===1?.6:.25; m.hp=10; heal(m,20); eq(m.hp,10+20*k,'heal'); m.hp=m.max; bowl(m,20); eq(m.guard,20*k,'barrier'); eq(tw('guard',25),25*k,'barrier cap'); m.dead=true; mendAll(tw('heal',.6)); eq(m.hp,Math.round(m.max*.6*k),'revive');},
    clock(){ok(!tw('stuns',0,15),'stun threshold'); hurt(20,0);eq(g.p.stun,1.5,'stun');},
    elite(){for(const id of CHALLENGES[0].scenes){put({elite:1},id);updateStage(DT);step(DT);step(DT);const S=g.stage;eq(S.queue.filter(q=>ELITES.includes(q[0])).length,S.L.boss?0:1+S.L.scenes[0].waves[0].filter(q=>ELITES.includes(q[0])).length,'extra '+id);}},
    skull(s,m){const t=s===1?9:6;g.t=t-DT;step(DT);eq(g.foes.length,0,'early');g.t=t; step(DT);eq(g.foes[0].x,g.p.x,'target');eq(g.foes[0].dmg,16,'shell');updateFoes(fsec(SHELLT));ok(m.hp<m.max,'impact');},
    ember(){hook('fall',enemy('skid'));eq(g.foes.length,0,'no fire');const e=enemy('marshal');hook('fall',e);const f=g.foes[0];eq(f.x,e.x,'fire');eq(f.life,fsec(5),'life');eq(f.dmg,10,'fire hit');eq(2*FIREW,150,'width');},
    res(s){const e=foeStat({id:'bell'});eq(e.rcr,s===1?.15:.25,'crit');eq(e.rcd,s===1?.2:.35,'cd');eq(e.rpen,s===1?0:.1,'pen');},
    nomark(){for(const kind of PREP){put({nomark:kind});g.b=callMob(['skid','R']);for(const k of PREP){addMark(k,'rhea',0,0);eq(!!g.mk[k],k!==kind,'mark '+k);}}},
    air(){eq(hit({shot:true}),-.3,'ground'); g.p.ground=false;eq(hit({shot:true}),.2,'air');eq(hit({}),0,'skill');input.fire=true;eq(tw('fall',1),.65,'fall');input.fire=false;eq(tw('fall',1),1,'release');},
    stand(){eq(tw('run',1),.7,'run');step(1.49);eq(hit(),0,'early');step(.01);eq(hit(),.2,'still');stunHero();ok(!g.p.stun,'safe');g.p.vx=50;step(DT);eq(hit(),0,'moving');},
    close(){for(const [d,n] of [[300,.15],[500,0],[501,-.45]]){g.b.x=g.p.x+d;eq(hit(),n,'close');}},
    long(){for(const [d,n] of [[400,-.45],[600,0],[601,.15]]){g.b.x=g.p.x-d;eq(hit(),n,'long');}},
    drain(s,m){step(1);eq(m.hp,.97*m.max,'drain');eq(stat('rof'),0,'healthy');step(50);eq(m.hp,.15*m.max,'floor');eq(stat('rof'),.25,'low');eq(g.team[1].hp,g.team[1].max,'bench');},
    ammo(){for(const m of g.team){eq(m.ammo,Math.round(m.w.mag*1.5),'ammo');startLoad(m);eq(m.load,m.w.load*2.2,'reload');}},
    swap(){g.t=5;eq(stat('atk'),.15,'rare');swapTo(1);eq(g.swapT,8,'wait');eq(stat('atk'),0,'reset');},
    relaychoir(){eq(hit(),0,'start');g.t=6;eq(hit(),-.3,'late');swapTo(1);eq(hit(),.2,'new');g.t=9;eq(hit(),0,'end');},
    ult(){energize(10);eq(me().en,0,'passive');hook('skill',me());for(const m of g.team)eq(m.en,15,'team');eq(hit({ult:1}),.25,'ult');eq(hit(),0,'other');},
    glass(s,m){eq(m.max,Math.round(maxHp(m)*.65),'fragile');eq(hit({weak:1}),.2,'weak');eq(hit({cry:1}),.2,'crystal');eq(hit({spot:1.3}),0,'dizzy');},
    powder(s,m){eq(hit({shot:true}),-.25,'shot');eq(tw('burstdmg',0,m),.35,'burst');m.ammo=0;g.b=enemy('skid',{hp:1e6});setOff(m.id,4);eq(m.ammo,0,'single');addMark('crystal','oren',0,0);addMark('wound','tali',0,0);g.b.hp=1;setOff(m.id,4);eq(m.ammo,Math.ceil(magOf(m)*.15),'double');}
  };
  HURDLES.forEach((h,i)=>{eq(h.steps.join(''),expected[i],h.id);for(let n=1;n<=h.steps.length;n++){const v=h.kinds?'wound':n,p={[h.id]:v};eq(hurdlePoints(p),+expected[i][n-1],h.id);ok(h.text(v),h.id);tests[h.id](n,put(p));tested++;}});
  const block=(p,k,v=1,b=3)=>!!hurdleBlocked(p,k,v,team,b);
  eq([0,1,2,3].map(hurdleCap).join(),'12,18,24,Infinity','cap');
  ok(block({},'hp',5,1)&&block({},'hp',7,2)&&!block({},'hp',8),'HP tiers');
  ok(block({},'elite',1,1)&&block({atk:4},'glass',1,2)&&block({atk:4},'air',1,0)&&!block({atk:4},'air',1,1)&&block({hp:4,atk:4,air:1},'close',1,1)&&!block({hp:4,atk:4,air:1},'close',1,2),'tiers');
  ok(block({hp:4,atk:4,def:3},'time',2,0)&&!block({hp:4,atk:4,def:3},'time',1,0),'cap');
  for(const [a,b] of [['swap','swapslow'],['ult','noenergy'],['reload','ammo'],['close','long'],['air','stand'],['swap','relaychoir']])ok(block({hp:8,[a]:1},b),a+b);
  ok(block({},'nomark','haunt')&&block({},'nomark','burst')&&!block({},'nomark','crystal'),'weapons');
  ok(block({hp:3},'close')&&!block({hp:4},'close')&&block({hp:7,close:1},'stand')&&block({hp:8,atk:4,def:3,time:3,close:1,air:1,ammo:1},'swap'),'twist count');
  ok(block({hp:4},'drain')&&!block({hp:3,atk:1},'drain'),'threat');
  eq(JSON.stringify(cleanPicks({drain:1,hp:4,nomark:'haunt',air:1,stand:1,atk:7,bad:8},team,3)),'{"hp":4,"air":1}','clean');
  // The trip is real. Waiting does not reset a pact, spend time, cause damage or recharge skills forever.
  const prior=RUN,ch=CHALLENGES[0],picks={drain:1,skull:2,elite:1,noheal:1,stand:1};
  RUN={ch,picks,i:0,used:0}; put(picks); g.run='chal'; g.limit=g.sel.limit=hurdleTime(picks);
  me().hp=20; g.team[2].dead=true; g.team[2].hp=0; g.src.core=87;
  for(let i=0;i<3;i++){
    const S=g.stage; g.mobs=[]; S.wave=S.L.scenes[0].waves.length; S.queue=[]; S.phase='calm'; S.t=.2;
    g.t=11; me().cd=8; me().en=5; g.foes=[{k:'shell'}]; rushClock(); input.x=0; input.fire=true;
    ok(S.crossing&&!S.locked&&S.next&&!nextScene(),'wait for player');
    const hp=me().hp; for(let j=0;j<1200;j++)update(DT);
    eq(g.t,11,'time held'); eq(me().hp,hp,'no drain'); eq(g.foes.length+g.shots.length,0,'quiet road');
    eq(me().cd,6.5,'same recovery'); const energy=me().en; input.fire=false; input.x=1;
    for(let j=0;j<2000&&!g.done;j++)update(DT);
    const screen=g.p.x-S.cam.x,vx=g.p.vx; ok(g.done&&nextScene(),'arrive');
    eq(g.p.x-g.stage.cam.x,screen,'same position'); eq(g.p.vx,vx,'running'); eq(g.stage.L.id,ch.scenes[i+1],'one scene');
    eq(g.sel.limit,hurdleTime(picks)-11*(i+1),'time carried'); eq(g.src.core,87,'damage carried'); eq(me().cd,6.5,'cooldown carried'); eq(me().en,energy,'energy carried');
    eq(g.team[2].dead,i===0,'revival'); eq(me().hp,i===1?Math.round(me().max*.6*.6):hp,'healing before scene 3');
    input.x=0; update(DT); eq(g.stage.wave,0,'first wave'); if(!g.stage.L.boss)eq(g.stage.queue.at(-1)[0],ELITES[i+1],'elite restarts');
  }
  RUN=prior;
  g=keep;sim=false;release();return tested;
}"""
robot="""([boss,points,gear,seed])=>{
  const random=Math.random;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const starter=[['tempo','volley'],['volley','catalyst'],['catalyst','tempo']];
  const team=(gear===2?ADVANCED:STARTERS).map((id,i)=>[id,HEROES[id].sig,gear?WORN[id]:starter[i],!!gear,gear?3:0]);
  const picks=({0:{},10:{atk:2,slowskill:1,noenergy:1,swapslow:1,reload:1,clock:1,close:1},
    20:{hp:1,atk:2,def:1,slowskill:2,noenergy:1,swapslow:1,skull:2,ember:1,res:1,reload:1,clock:1,close:1,powder:1},
    30:{atk:4,def:1,time:1,reload:2,slowskill:2,noenergy:2,swapslow:2,noheal:1,clock:1,skull:2,ember:1,res:1,nomark:'wound',close:1,powder:1,stand:1}})[points];
  const limit=hurdleTime(picks),challenge=CHALLENGES.find(c=>c.id===boss);
  if(hurdlePoints(picks)!==points||hurdlePoints(cleanPicks(picks,team,3))!==points)throw Error('invalid picks '+points);
  try{ const sel={team,hard:0,limit,mods:[hurdleMods(picks)]};
    const q=simStage({level:challenge.scenes[0],challenge,picks,sel,fire:.6,care:.85,max:limit+3});
    return [!!q.done,q.time,q.arenas,q.timeout?'timeout':q.done?'win':'fallen'];
  }finally{Math.random=random;}
}"""
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'))
    assert not errors,errors[:3]
    if page.evaluate("typeof CHALLENGES==='undefined'"):
        page.add_script_tag(path=str(here.parent/'prototype/challenge.js'))
    page.add_script_tag(path=str(here/'stagebot.js'))
    page.evaluate("()=>{window.requestAnimationFrame=()=>0; if(!g)newGame(loadout());}")
    print("Steps tested",page.evaluate(rules),flush=True)
    runs=3 if 'full' in sys.argv else 1
    wins={}
    for seed in range(runs):
        for points,gear in [(0,0),(10,0),(20,1),(30,2)]+([(30,0)] if runs>1 else []):
            for boss in ['crab','bell','gulp','monolith']:
                result=page.evaluate(robot,[boss,points,gear,1776+seed])
                won,seconds,times,outcome=result
                print(1776+seed,boss,points,gear,seconds,times,outcome,flush=True)
                assert len(times)==4 if won else outcome in ('fallen','timeout')
                wins[points,gear]=wins.get((points,gear),0)+won
    browser.close()
    assert not errors,errors[:3]
    print('Wins out of',4*runs,wins)
    assert wins[0,0]>=3*runs and wins[30,2]>=2*runs
    if runs>1: assert wins[30,2]>wins[30,0]
