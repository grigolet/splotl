"""Run against prototype served at PORT. Use 'full' for repeated trials, 'rules' to skip the robot."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
SETUP="""()=>{
 window.requestAnimationFrame=()=>0;
 window.builds=[['rhea oren tali'],['rhea oren tali'],['ilvara oren lumi','powder','skill'],['rhea oren tali','brass','dash'],['nyra tali rhea','salt','dash'],['lumi tali ilvara','wick','skill'],['oren rhea lumi','shard','swap'],['tali nyra rhea','hearth','ult']];
 window.lineup=(j,buy=0)=>builds[j][0].split(' ').map((id,i)=>[id,HEROES[id].sig,buy<0?[]:[['tempo','volley'],['volley','catalyst'],['catalyst','tempo']][i],buy===3?i<2:buy>0,buy===2?3:0]);
 window.deck=(j,seed,len=20)=>{
   const team=lineup(j),have=[],[,craft,move]=builds[j];
   if(!j)return have;
   for(let i=0;i<len;i++){
     const offer=drawCards(have,team,(len===10?i===6:i===7||i===14)?4:3,seed+97*i);
     if(offer.length!==((len===10?i===6:i===7||i===14)?4:3)||new Set(offer).size!==offer.length||offer.some(k=>have.includes(k)))throw Error('invalid offer');
     const n=cardCount(have),score=k=>{ const q=CARD_BY_ID[k]; return 2*(q.craft===craft&&n[craft]<7)+(q.move===move&&n[move]<(j>=5?7:5))+(j>=2&&['edge','salute','lamp','fuse','horn','sea','dreams','plate','belt','drum'].includes(k)?.2:0); };
     have.push(offer.sort((a,b)=>score(b)-score(a))[0]);
   }
   return have;
 };
 window.trial=(c,i,j,seed,buy=0,count=i+1)=>{
   const C=CHAPTERS[c],team=lineup(j,buy),cards=deck(j,seed,count),mods=[cardMods(cards)];
   if(C.rule)mods.push(C.rule.mod); mods.push(growth(c,C.stages[i])); if(!c)for(const q of team)if(q[0]!=="rhea")q[1]="pistol";
   let game; mods.push(g=>{game=g; when('step',()=>{ if(input.swap>=0&&!g.team[(g.a+1)%3].dead)input.swap=(g.a+1)%3; }); });
   let r=seed; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
   try{ const q=simStage({level:chapterStage(c,i),care:.85,fire:.6,max:65,sel:{team,mods,hard:C.hard}});
     return[q.done,q.time,Math.round(game.score/1000),game.kills||0];
   }finally{ Math.random=old; }
 };
}"""
def balance(page,full):
    print('Crab with 3 and 5 first picks and no cores',page.evaluate('()=>[3,5].map(n=>buildSeeds[1].map(s=>trial(0,9,1,s,-1,n)))'),flush=True)
    print('Stage   bare   mix   burst   ammo   wound   haunt   crystal   healing   (seconds or ×seconds lost/damage in thousands)')
    rates=[[] for _ in range(6)]
    for c in range(6):
        cleared=played=0
        hp=page.evaluate('c=>{const q=CHAPTERS[c].stages.at(-1); return (q.hp+(q.with?BOSS[q.with[0]].hp*ELITE:0))*TOUGH/1000;}',c)
        for i in ([0,5,9] if not c else [0,6,13,19]):
            if 'boss' in sys.argv and i not in (9,19): continue
            cells=[]
            for j in range(8):
                trials=page.evaluate("""([c,i,j,n])=>Array.from({length:n},(_,k)=>trial(c,i,j,buildSeeds[j][k]))""",[c,i,j,5 if full else 1])
                played+=len(trials)
                cleared+=sum(t[0] for t in trials)
                if i==19 and j>=2:
                    rates[j-2].extend((hp if won else d)/t for won,t,d,_ in trials)
                cells.append(' '.join(str(t) if won else '×'+str(t)+'/'+str(d) for won,t,d,_ in trials))
            print(f'{c+1}-{i+1}',*cells,sep=' | ',flush=True)
        print(f'Chapter {c+1} wins {cleared}/{played}',flush=True)
        if 'boss' in sys.argv: continue
        for buy in ([-1] if c in (0,3) else [1,2,3] if c>=4 else []):
            print('gear',buy,page.evaluate('([c,b])=>[0,1,2,3,4,5,6,7].map(j=>trial(c,c?19:9,j,buildSeeds[j][0],b))',[c,buy]),flush=True)
    means=[sum(a)/len(a) for a in rates]
    print('Boss DPS, chapters 2 to 6', [round(1000*v) for v in means], 'spread',round((max(means)/min(means)-1)*100,1),'%')
def checks(page):
    print(page.evaluate("""()=>{
      const keep=g,old=Math.random; sim=true; Math.random=()=>.999;
      let checks=0,errors=[];
      const eq=(name,v,w)=>{ checks++; if(!(Math.abs(v-w)<1e-6))errors.push(name+' got '+v+' expected '+w); };
      const MAIN=CARDS.slice(0,MAINCARDS),count=cardCount(MAIN.map(q=>q.id));
      eq('cards',MAIN.length,48); eq('more cards',CARDS.length,89); eq('ids',new Set(CARDS.map(q=>q.id)).size,89); eq('names',new Set(CARDS.map(q=>q.name)).size,89);
      for(const [k,F]of Object.entries(FAMILIES))if(!BONDS.includes(k))eq(k,count[k],F.craft?8:12);
      for(const q of MAIN){
        eq(q.id,/bell/i.test(q.name+q.text),false);
        eq('pair '+q.id,MAIN.filter(c=>c.craft===q.craft&&c.move===q.move).length,2);
      }
      eq('distinct waves',new Set(CHAPTERS.flatMap(C=>C.stages.map(q=>JSON.stringify(q.waves)))).size>=24,true);
      for(const C of CHAPTERS)for(const s of C.stages)eq('plain stage',/bell/i.test(s.name),false);
      const house=c=>newGame({boss:'skid',level:'r11',team:lineup(1),mods:[CHAPTERS[c].rule.mod]});
      house(2); eq('defence',foeDef(g.b),FOES.skid.def+100);
      house(3); eq('half healing',tw('heal',20),10);
      house(4); g.b.x=g.p.x+501; eq('distance',total(against(me(),g.w,{}),'dmg'),-.25);
      house(5); eq('mark time',tw('marktime',10,'wound'),8);
      eq('starter pool',cardPool(lineup(1)).length,40);
      eq('no crown without Sia',cardPool(lineup(1),'mara').some(q=>q.craft==='crown'),false); eq('crown with Sia',cardPool([['ilvara','world']]).filter(q=>q.craft==='crown').length,6); for(let i=0;i<30;i++)eq('the first offer is all from the partner',drawCards([],lineup(1),3,i,'mara').every(id=>CARD_BY_ID[id].craft==='tug'),true); eq('none without a partner',cardPool(lineup(1)).some(q=>q.craft==='tug'),false);
      eq('replay',drawCards([],lineup(1),4,99).join()===drawCards([],lineup(1),4,99).join(),true);
      eq('chapters',CHAPTERS.length,6);
      for(const [c,C]of CHAPTERS.entries()){
        eq('unique waves',new Set(C.stages.map(q=>JSON.stringify(q.waves))).size,c?20:10);
        eq('hard stages',C.stages.filter(q=>q.hard).length,c?2:1);
        for(const [i,s]of C.stages.entries()){
          const L=LEVELS[chapterStage(c,i)], [a,b]=L.scenes;
          eq('level',L.exp,1); eq('arenas',L.scenes.length,s.boss?1:2);
          eq('roster',JSON.stringify(L.scenes.flatMap(q=>q.waves))===JSON.stringify(s.waves),true);
          eq('start',a.lo,0); eq('end',L.scenes.at(-1).hi,L.w);
          if(!s.boss){
            eq('opening',a.waves.length>0&&a.waves.length<4,true); eq('crossing',b.lo>a.hi,true);
            for(const o of[a,b])eq('flat, nothing at the sides',o.layout.length<3&&o.layout.every(q=>q[0]>=440&&q[0]+q[2]<=1320),true);
            eq('new props',JSON.stringify(a.props)!==JSON.stringify(b.props),true);
            eq('new light',a.tint[1]!==b.tint[1],true);
          }
        }
      }
      const step=n=>{ for(let i=0;i<n;i++)if(update(DT))return true; return false; };
      for(const late of [false,true]){
        newStage('x101',null,{team:lineup(1),mods:[cardMods(['drum'])]}); g.ready=0; g.p.inv=90;
        const S=g.stage; eq('first gate',g.hi,1760); eq('all waves',rushLeft(),7);
        step(220); eq('all entered',g.mobs.length,3); hook('skill',me());
        for(const e of g.mobs)beaten(e);
        foe({by:'skid',x:200,y:200,vx:0,vy:0}); step(1);
        const at=rushTime(); eq('clear hazards',g.foes.length,0); eq('future enemies',rushLeft(),4);
        eq('gate opens',S.crossing,true); eq('no checkpoint',stageCheck===null,true);
        step(900); eq('paused',rushTime(),at); eq('world moves',g.t>at+7,true); eq('card paused',tw('noammo',0),1);
        input.x=1; for(let i=0;i<800&&S.crossing;i++)update(DT); input.x=0;
        eq('second gate',g.lo,2200); eq('second count',rushLeft(),4); eq('no early spawn',g.mobs.length,0);
        step(340); eq('resumed',rushTime(),at+340*DT); eq('second wave',g.mobs.length,4);
        const [last,...rest]=g.mobs; for(const e of rest)beaten(e);
        g.b=last; last.hp=1; addMark('haunt','rhea',last.x,last.y); last.mk.haunt.tick=1-(late?1.5:.5)*DT;
        g.t=S.walked+LIMIT-DT; step(1);
        eq('last tick',!!g.timeup,late); eq('left at zero',rushLeft(),+late);
        const stats=()=>JSON.stringify([g.kills,g.score,g.src,g.line,g.hits,g.taken,g.falls,g.bursts,g.ults]),atZero=stats();
        input.fire=late; eq('result',step(300),true); input.fire=false;
        eq('settled',g.over===null,!late); eq('final count',rushLeft(),+late); eq('elapsed',rushTime(),LIMIT);
        if(late){ eq('stats stay put',stats()===atZero,true); g.mobs=[]; eq('saved count',rushLeft(),1); }
      }
      const init=(...ids)=>{
        newGame({boss:'skid',level:'r11',team:lineup(1),mods:[cardMods(ids)]}); g.ready=0; g.b.x=g.p.x+30; g.b.y=g.p.y;
        for(const m of g.team)m.en=0;
        return me();
      };
      const teamEn=n=>g.team.every(m=>m.en===n);
      const event=k=>hook(k,me()),hit=(cry=0)=>hook('hit',g.b,{own:me().id,cry},true,10),swap=()=>hook('swap',g.team[1],me(),false);
      const wound=(v=1)=>addMark('wound','rhea',g.b.x,g.b.y,v),haunt=(v=1)=>addMark('haunt','rhea',g.b.x,g.b.y,v);
      const amount=(k='dmg',o={})=>total([...kit(me()).L,...against(me(),g.w,o)].filter(q=>q[2]==='run'),k);
      const dmg=o=>amount('dmg',o),burst=()=>dmg({burst:1}),rof=()=>amount('rof'),dash=()=>event('stride');
      const one=()=>brackets(1,kit(me()),{}),power=()=>{const {base,F,R}=one(); return g.score/(base*F.atk*F.dmg*F[R]*F.vul*F.pen);};
      const other=()=>{const q=enemy('skid',{x:g.b.x+100,y:g.b.y}); g.mobs.push(q); return q;};
      let m=init('fuse'); event('skill'); eq('fuse',burst(),.6); setOff(m.id,4); eq('fuse spent',burst(),0);
      init('horn'); event('skill'); eq('horn',g.mk.burst.n,2);
      init('grand','echo'); other(); event('ult'); eq('grand',g.bursts,2); eq('no chain',teamEn(0),true); eq('credit',g.src.run>0,true);
      init('echo'); setOff('rhea',4); setOff('rhea',4); eq('echo',teamEn(3),true);
      init('match'); swap(); for(let i=0;i<4;i++)hit(); eq('match',g.mk.burst.n,3);
      init('hot'); swap(); eq('hot',burst(),.3); g.t=6; eq('hot expires',burst(),0);
      init('spark'); event('land'); eq('spark',g.mk.burst.n,2);
      init('running'); event('stride'); eq('running',burst(),.25);
      m=init('belt'); m.ammo=0; event('skill'); eq('belt',m.ammo,magOf(m)); eq('belt rate',rof(),.15);
      init('drum'); event('skill'); eq('drum',tw('noammo',0),1); g.t=5; eq('drum expires',!!tw('noammo',0),false);
      init('salute'); event('ult'); eq('salute',rof(),.3);
      init('counted'); event('reload'); event('reload'); eq('counted',teamEn(5),true);
      init('barrel'); swap(); eq('barrel',rof(),.25);
      init('empty'); swap(); eq('empty threshold',dmg(),0); g.t=4;g.team[1].ammo=0;swap();eq('empty',dmg(),.35);
      m=init('quick');m.load=1;m.ammo=0;event('stride');eq('quick',m.ammo,magOf(m));m.load=1;event('stride');eq('quick cooldown',m.load,1);
      init('low'); g.p.low=1;hook('step',.3);eq('low early',rof(),0);hook('step',.2);g.p.low=0;eq('low',rof(),.18);
      init('brine');const out=other();out.x=g.p.x+401;event('skill');eq('brine',g.mk.wound.n,2);eq('range',!!out.mk.wound,false);
      init('sea');wound(3);eq('sea',dmg({skill:1}),.24);eq('sea shots',dmg({shot:1}),0);
      init('tide');event('ult');eq('tide',g.mk.wound.n,6);eq('time',g.mk.wound.t,10);
      init('red');wound(5);eq('red',teamEn(1),true);
      init('salt');wound(3);swap();eq('salt',dmg(),.12);
      init('water');swap();for(let i=0;i<5;i++)hit();eq('water',g.mk.wound.n,4);
      init('cut');dash();eq('cut',g.mk.wound.n,2);eq('cut hit',power()*1.04,.6);
      init('slip');wound(4);eq('slip',tw('hurt',1),.75);
      init('oil');event('skill');eq('oil',tw('burn',1),1.5);
      init('dreams');haunt();eq('dreams',tw('cdrate',1),1.2);
      init('vigil');haunt(3);eq('vigil',dmg({ult:1}),.21);
      init('smoke');haunt();hook('fall',g.b);eq('smoke',teamEn(5),true);
      init('lamp');swap();swap();eq('lamp',g.mk.haunt.n,2);
      init('moth');swap();haunt(3);eq('moth',dmg(),.2);
      init('wisp');event('land');eq('wisp',g.mk.haunt.n,2);
      init('shadow');event('stride');eq('shadow',tw('burn',1),1.75);g.t=2;eq('shadow wait',tw('burn',1),1);
      init('cold');event('skill');eq('cold',g.b.stun,1);
      init('edge');event('skill');eq('edge',amount('cr'),.1);eq('edge crit',amount('cd'),.2);
      init('cathedral');event('ult');eq('cathedral',g.mk.crystal.n,1);
      init('tone');hit(1);hit(1);eq('tone',teamEn(1),true);
      init('mirror');addMark('crystal','oren',0,0);g.mk.crystal.t=1;swap();eq('mirror',g.mk.crystal.t,g.mk.crystal.max);eq('mirror crit',amount('cd'),.2);
      init('weak');stunFoe(g.b);g.t=3;swap();eq('weak',dmg(),.4);
      init('splinter');event('airjump');eq('splinter',g.mk.crystal.n,1);eq('splinter stun',g.b.stun,1);
      init('view');g.p.ground=false;eq('view',amount('cr'),.12);
      m=init('bread');m.hp=1;event('skill');eq('bread',m.hp,11);
      m=init('plate');m.hp=60;event('skill');eq('plate',dmg(),.09);
      init('harvest');for(const q of g.team)q.hp=1;event('ult');eq('harvest',g.team.every(q=>q.hp===31),true);
      m=init('kept');m.hp=1;heal(m,25);eq('kept',teamEn(3),true);
      m=init('table');swap();eq('table',m.guard,15);eq('table time',m.guardT,6);
      init('bowl');g.team[1].hp=1;swap();hook('step',1);eq('bowl',dmg(),.2);eq('bowl heal',g.team[1].hp,3);
      m=init('feet');m.hp=1;event('land');eq('feet',m.hp,9);
      m=init('open');event('stride');eq('open',dmg(),.14);m.hp=m.max*.8;eq('open threshold',dmg(),0);
      // Sia's crown and the partner
      const sia=(...ids)=>{ newGame({boss:'skid',level:'r11',team:[['ilvara','world'],['rhea','day'],['tali','reed']],mods:[cardMods(ids)]}); g.ready=0; g.b.x=g.p.x+200; g.b.y=g.p.y; return me(); };
      sia('ripe');throwPoint(me());g.spikes[0].st=1;setOff('ilvara',4);eq('ripe',g.spikes[0].age,N.points.ripe);
      m=sia('gate');throwPoint(m);g.spikes[0].st=1;hook('swap',m,g.team[1],false);eq('gate',g.spikes[0].st,2);eq('gate age',g.spikes[0].age,N.points.ripe);
      m=sia('quay');for(let i=0;i<5;i++)event('stride');eq('quay',g.spikes.length,3);eq('quay crown',crownLeft(),N.points.n);
      sia('luck');eq('luck',chanceOf(.25),.45);eq('luck cr',amount('cr'),.12);
      sia('gems','ripe');eq('crown 2',tw('pointdmg',0),1.2);sia('gems','ripe','gate','quay');eq('crown 4',crownAll(),7);eq('crown 4 cd',tw('cd',8,me()),5);g.pride=5;g.st.pride=4;g.a=1;eq('pride for all',dmg(),.2);
      sia('again');{ let n=0,worst=0,row=0; const R=Math.random; Math.random=()=>.99; for(let i=0;i<20;i++){ if(lucky('x',.25)){ worst=Math.max(worst,row); row=0; n++; } else row++; } Math.random=R; eq('bad luck ends',worst,3); }
      init();eq('nobody',g.pal===null||g.pal===undefined,true);init('whistle');eq('no third button',g.pal.act,0);init('whistle','cargo','anchor','flare');eq('third button',g.pal.act,1);init('whistle','cargo','anchor','flare','coal','rope');eq('broadside',g.pal.act,2);eq('tug 2 and the whole family',dmg(),.1+COMPLETE);
      init('whistle','cargo','anchor','flare');g.b.hp=g.b.max=1e6;usePal();eq('pal on',g.pal.on>0,true);eq('pal waits',palReady(),false);
      m=init('cargo');m.hp=1;m.ammo=0;{ const R=Math.random; Math.random=()=>0; hook('fall',{...g.b,big:0}); Math.random=R; }eq('cargo',m.hp,11);eq('cargo ammo',m.ammo,magOf(m));
      init('coal');for(let i=0;i<10;i++)hook('palhit',g.b);eq('coal',dmg(),.16);
      // Test each threshold against the actual modifiers and events it installs.
      const family=(k,v)=>init(...CARDS.filter(q=>q.craft===k||q.move===k).slice(0,v).map(q=>q.id));
      family('powder',3);eq('burst 3',burst(),.2);
      family('powder',5);other();hook('burst',g.b,'rhea');eq('burst 5',power(),.6);
      family('powder',7);addMark('burst','rhea',0,0,3);eq('burst 7',g.bursts,1);
      m=family('brass',3);eq('ammo 3',magOf(m),Math.round(m.w.mag*1.3));
      family('brass',5);event('reload');eq('ammo 5',dmg(),.55);
      m=family('brass',7);m.ammo=1;eq('ammo 7',dmg({shot:1}),.6+COMPLETE);eq('ammo crit',amount('cd'),.9);eq('ammo rate',amount('cr'),.15);
      family('salt',3);eq('wound 3',maxOf('wound'),8);
      family('salt',5);wound(8);wound(6);eq('wound 5',power(),.85*3);
      family('salt',7);wound(8);eq('wound 7',amount('vul'),.24);const dest=other();hook('fall',g.b);eq('pass wounds',dest.mk.wound.n,8);
      family('wick',3);eq('haunt 3',tw('burn',1),1.25);
      family('wick',5);haunt(5);const to=other();hook('fall',g.b);eq('haunt 5',to.mk.haunt.n,3);
      family('wick',7);eq('haunt 7',maxOf('haunt'),9);
      family('shard',3);eq('crystal 3',tw('crystal',1.18),1.26);
      family('shard',5);other();for(let i=0;i<8;i++)hit(1);eq('crystal 5',power(),.5);
      family('shard',7);addMark('crystal','oren',0,0);eq('crystal 7',amount('cd',{cry:1}),.75);
      m=family('hearth',3);heal(m,80);eq('heal 3',m.guard,30);eq('barrier',m.guardT,8);
      m=family('hearth',5);heal(m,1);eq('heal 5',dmg(),.55);
      m=family('hearth',7);heal(m,25);m.guard=0;eq('heal 7',dmg(),.08+COMPLETE);eq('heal crit',amount('cd'),.1);eq('heal rate',amount('cr'),.02);heal(m,400);m.guard=0;eq('heal cap',dmg(),.64+COMPLETE);eq('crit cap',amount('cd'),.8);
      family('skill',3);eq('skill 3',tw('cdrate',1),1.2);
      family('skill',5);event('skill');eq('skill 5',dmg(),.2);
      m=family('skill',7);for(let i=0;i<6;i++){m.cd=10;event('skill');eq('skill 7',m.cd,i===2?0:10);}
      newGame({boss:'skid',level:'r11',team:lineup(1),mods:[cardMods(['grand','echo','salute'])]});eq('ult 3',teamEn(40),true);
      family('ult',5);eq('ult 5',dmg({ult:1}),.5);
      family('ult',7);g.t=11;event('ult');eq('ult 7',g.team[1].en,35);event('ult');eq('energy cap',g.team[1].en,40);
      family('swap',3);swap();eq('swap 3',dmg(),.15);eq('swap fire',rof(),.4);
      family('swap',5);hook('swap',me(),g.team[1],false);eq('swap 5',power(),1.2);
      family('swap',7);for(g.t=0;g.t<=8;g.t+=4)swap();eq('swap 7',g.bursts,1);
      family('dash',3);g.p.ground=true;g.p.vx=332;input.x=1;hook('step',.5);eq('no stride yet',rof(),0);hook('step',.2);eq('dash 3',rof(),.12);input.x=0;
      family('dash',5);event('stride');eq('dash 5',dmg(),.2);
      init('spark','running','quick','low','slip','wisp','shadow');dash();hit();eq('every 2nd',!!g.mk.crystal,false);dash();hit();eq('dash 7',g.mk.crystal.n+g.mk.wound.n+g.mk.burst.n,3);g.b.mk.wound=g.b.mk.crystal=null;eq('dash power',power(),1.5);
      init(...CARDS.map(c=>c.id));event('skill');event('stride');event('land');swap();eq('burn cap',tw('burn',1),2.5);eq('damage cap',burst(),1.5+COMPLETE*12);
      init('echo');for(let i=0;i<4;i++)setOff('rhea',4);eq('burst cap',g.bursts,2);
      Math.random=old;g=keep;sim=false;buildTerrain(placeOf(g.sel));
      if(errors.length)throw Error(errors.join(', '));
      return checks+' checks passed';
    }"""),flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e: (print(e,flush=True),errors.append(str(e))))
    # Skip menu art and the animation loop. The robot only needs a game to restore.
    page.route('**/boot.js',lambda route:route.fulfill(content_type='application/javascript',body='newGame(loadout());'))
    page.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'))
    for file,symbol in [('cards','CARDS'),('chapters','CHAPTERS')]:
        if not page.evaluate('typeof '+symbol+'!=="undefined"'):
            page.add_script_tag(path=str(ROOT/'prototype'/(file+'.js')))
    page.add_script_tag(path=str(ROOT/'checks/stagebot.js'))
    page.evaluate(SETUP)
    print('offers',page.evaluate("""()=>{
      let won=0; for(let i=1;i<=1000;i++){const n=cardCount(deck(3,123457*i)); if(n.brass>=7&&n.dash>=5)won++; }
      window.buildSeeds=builds.map(([,a,b],j)=>Array.from({length:5},(_,k)=>{ let start=10513+k*7919+(j===6&&k>0?1:0),seed=start;
        if(a)for(;seed<start+100;seed++){const n=cardCount(deck(j,seed)); if(n[a]>=7&&n[b]>=(j>=5?7:5))break; }
        if(seed>=start+100)throw Error('missing build'); return seed; }));
      if(won<750||won>870)throw Error('draft odds '+won); return [won,buildSeeds];
    }"""),flush=True)
    checks(page)
    if 'rules' not in sys.argv: balance(page,'full' in sys.argv)
    assert not errors,errors[:5]
    browser.close()
