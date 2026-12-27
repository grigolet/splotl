# The six later servants (mobs2.js). mobs2.py <out> [rules] [film [name,...]] [doc] (rules and film without the second word). rules: every attack hits, can be dodged, everyone can be beaten. film: pictures, moment by moment. doc: docs/servants-2.png.
import sys,io,base64,os
from PIL import Image
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'); O=sys.argv[1]; A=sys.argv[2:]; PART=[a for a in A if a in('rules','film','doc')] or ['rules','film']; ONLY=[a for a in A if a not in('rules','film','doc')]; ONLY=ONLY[0].split(',') if ONLY else None; HERE=os.path.dirname(os.path.abspath(__file__)); bad=0
SETUP="""()=>{window.requestAnimationFrame=()=>0; window.stepS=s=>{for(let i=0;i<Math.round(s*120);i++){hitstop=0;update(DT)}};
 window.arena=()=>{ save.realm='free'; save.team=[...ADVANCED]; stageCheck=null; startStage(null); state='pose'; g.ready=0; Object.assign(input,{fire:false,x:0,down:false,jump:false,jumpHeld:false,aim:null}); const S=g.stage; g.p.x=S.L.scenes[0].lo+400; S.way=99; stepS(.01); g.mobs=[]; S.queue=[]; stepS(1.7); S.queue=[]; g.mobs=[]; S.wave=-1; S.wait=1e9; g.msg=null; g.p.inv=0; g.foes=[]; };
 window.put=(id,dx,o={})=>{ const e=enemy(id,{hp:99999,...o}); e.x=g.p.x+dx; e.f=-Math.sign(dx)||-1; e.t=9; e.tx=e.x; g.mobs.push(e); g.b=e; return e; };
 window.snap=(ms,box)=>{ slowPix=0; const inv=g.p.inv; g.p.inv=0; draw(ms); g.p.inv=inv; const[x,y,w,h]=box,c=document.createElement('canvas'),Z=scale; c.width=w*Z; c.height=h*Z; c.getContext('2d').drawImage(cv,(x-cam)*Z,(y+sky)*Z,w*Z,h*Z,0,0,w*Z,h*Z); return c.toDataURL('image/jpeg',.93).slice(23); };}"""
# name: (enemy, how far from the hero, js at the start, moments in seconds, box from the hero [x,y,w,h], {moment index: js just before})
S7=[.02,.3,.6,.9]
FILM={'censer':('censer',330,"e.vx=-70;mobGo(e,'idle',.25)",[.2,.6,1.0,1.28,1.42,1.6,2.15,3.2],[-150,180,640,420],{}),
 'vane':('vane',255,"e.y=VANEY;mobGo(e,'idle',.2)",[.15,.5,.9,1.18,1.32,1.42,1.6,2.1],[-260,130,640,470],{}),
 'herald':('herald',330,"const q=put('skid',180);q.t=99;q.x=g.p.x+200;const w=put('piper',470);w.t=99;mobGo(e,'idle',.4)",[.3,.7,1.05,1.3,1.6,2.4,2.7,3.2],[-80,180,640,420],{6:"onto(e,()=>BOSS.herald.burst(e))"}),
 'gong':('herald',110,"mobGo(e,'idle',.1)",[.1,.4,.75,1.02,1.1,1.2,1.4,1.7],[-250,180,640,420],{}),
 'mortar':('mortar',330,"mobGo(e,'idle',.2)",[.1,.5,.9,1.15,1.5,1.9,2.3,2.75],[-210,180,640,420],{}),
 'hop':('mortar',120,"mobGo(e,'idle',.5)",[.2,.4,.55,.65,.75,.9,1.0,1.2],[-150,180,640,420],{}),
 'marshal':('marshal',560,"e.vx=-90;mobGo(e,'idle',.3)",[.2,.7,1.2,1.5,1.75,2.0,2.3,2.7,3.0,3.3,3.7,4.3,4.9,5.3,5.9,7.2],[-640,160,1280,440],{}),
 'stamp':('marshal',160,"mobGo(e,'idle',.1)",[.1,.35,.7,1.1,1.24,1.3,1.5,2.0],[-190,160,640,440],{}),
 'open':('marshal',330,"e.x=g.p.x+300;mobGo(e,'dizzy',2)",[.06,.2,.5,1.2],[-150,160,640,440],{}),
 'cantrix':('cantrix',430,"e.y=SONGY;mobGo(e,'idle',.2)",[.1,.6,1.0,1.33,1.5,1.7,2.1,2.8,3.4,4.6,6.4,7.2,7.35,7.6,8.6,9.6],[-240,120,820,480],{}) }
def sheet(L,cols,w,path):
    I=[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L]; h=round(I[0].height*w/I[0].width); s=Image.new('RGB',((w+6)*cols,(h+6)*-(-len(I)//cols)),(20,16,28))
    for i,q in enumerate(I): s.paste(q.resize((w,h),Image.LANCZOS),(i%cols*(w+6),i//cols*(h+6)))
    s.save(path)
with P() as p:
    b=p.chromium.launch(); errs=[]; g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); g.set_default_timeout(55000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:500])); g.goto(URL); g.wait_for_function('ART.ready||ART.error'); g.add_script_tag(path=HERE+'/stagebot.js'); g.evaluate(SETUP)
    if 'rules' in PART:
        r=g.evaluate("""()=>{ const R=[],ok=(n,v,t)=>R.push([t(v)?'ok  ':'FAIL',n,JSON.stringify(v)]); sim=true;
          // one attack: how much health it costs. ctl(e,t): what the hero does meanwhile
          const lose=(id,dx,s,ctl,o={})=>{ arena(); g.p.x+=o.at||0; const e=put(id,dx); if(id==='vane')e.y=VANEY; if(id==='cantrix')e.y=SONGY; if(o.set)o.set(e); mobGo(e,'idle',.05); const seen=new Set(); let l=0; for(let i=0;i<s*120;i++){ const h=me().hp; hitstop=0; input.x=0; input.down=false; input.jumpHeld=true; if(ctl)ctl(e,i/120); update(DT); l+=Math.max(0,h-me().hp); me().hp=me().max; seen.add(e.state); } input.x=0; input.down=input.jump=false; return Object.assign(new Number(Math.round(l)),{e,seen:[...seen].join()}); };
          const bot=e=>{ const roll=()=>true; let x=DODGE2.foes(g.p,0,roll); for(const q of g.mobs)if(!q.gone&&DODGE2[q.id])x=DODGE2[q.id](q,g.p,x); input.x=x; };
          for(const[n,id,dx,s,hit,o]of[['Censer coal','censer',330,2.6,1],['Vane dive','vane',255,2,1],['Herald gong','herald',110,1.6,1],['Mortar shells','mortar',330,3.2,1],['Marshal charge, both passes','marshal',560,6,2,{at:150}],['Marshal stamp','marshal',150,1.6,1],['Cantrix beam','cantrix',420,2.2,1]]){ const a=lose(id,dx,s,null,o),b=lose(id,dx,s,bot,o); ok(n+' hits who stands',+a,v=>v>4); ok(n+' can be dodged',+b,v=>v===0); }
          ok('Cantrix orbs hit who stays below',+lose('cantrix',420,8,e=>{ input.down=e.state==='beam'||e.state==='tele'; const q=g.mobs.find(q=>q.id==='orb'); if(q)g.p.x=q.x; }),v=>v>4); ok('Cantrix, the whole round, dodged',+lose('cantrix',420,8,bot),v=>v===0);
          let shotAt=0,openAt=0; lose('cantrix',420,8,(e,t)=>{ for(const q of g.mobs)if(q.id==='orb'&&!q.gone&&q.age>.6){ onto(q,()=>damage(99,q.x,q.y,'help',null,'ilvara')); shotAt=t; } if(e.state==='dizzy'&&!openAt)openAt=t; }); ok('orbs shot down: she opens early',[shotAt,openAt].map(v=>+v.toFixed(1)),v=>v[0]>0&&v[1]>=v[0]&&v[1]-v[0]<.2);
          ok('fire is harmless on a platform',+lose('censer',330,4,e=>{ g.p.x=g.lo+300; g.p.y=416; g.p.vy=0; g.p.ground=true; const f=g.foes.find(f=>f.k==='fire'); if(f)f.x=g.p.x; }),v=>v===0); { arena(); BOSS.censer; onto(put('censer',300),()=>foe({k:'fire',ground:1,x:g.p.x,y:FLOOR,r:-99,vx:0,vy:0,dmg:10,life:fsec(5)})); g.mobs=[]; const x=g.p.x; let n=0; for(let i=0;i<6*120;i++){ update(DT); if(g.foes.length)n=i/120; } ok('fire lasts 5 s',+n.toFixed(1),v=>v>4.8&&v<5.2); }
          { const a=lose('mortar',120,1.2); ok('Mortar hops away from who is close',[+a,Math.round(Math.abs(a.e.x-g.p.x)),a.seen],v=>v[0]===0&&v[1]>=200&&v[2].includes('hop')); arena(); g.p.x=g.hi-300; const e=put('mortar',160); mobGo(e,'idle',.1); const x=e.x; stepS(1.8); ok('at the wall it hops over the hero',Math.round(e.x-g.p.x),v=>v<-150); }
          { const a=lose('marshal',560,6.2,null,{at:150}); ok('Marshal opens after the second pass',a.e.state,v=>v==='dizzy'); }
          // the banner
          { arena(); const s=put('skid',200),far=put('piper',760),h=put('herald',330); h.t=.05; for(const q of[s,far]){ q.state='rest'; q.t=99; } const hit=(e,shot)=>onto(e,()=>damage(1,e.x,e.y-40,shot?'weapon':'help',shot?{own:'nyra',x:e.x,w:WEAPONS[1],S:kit(mate('nyra'))}:null,'nyra',{nocrit:1})), r=()=>[hit(s,0),hit(s,1),hit(far,0),hit(h,0)], a=r(); stepS(1.6); s.vx=0; const b=r(); ok('banner: skill, shot, far away, itself',b.map((v,i)=>+(v/a[i]).toFixed(2)),v=>v.join()==='0.6,0.6,1,1'); onto(h,()=>addMark('burst','ilvara',h.x,h.y-80,4)); ok('a Burst breaks it',[h.state,wardCut(s)],v=>v.join()==='dizzy,1'); mobGo(h,'stand',9); ok('up again',wardCut(s),v=>v===.6); h.hp=1; onto(h,()=>damage(9,0,0,'help',null,'ilvara')); ok('its death ends it',[h.gone,wardCut(s)],v=>v.join()==='1,1'); }
          for(const id of['censer','vane','herald','mortar','marshal','cantrix']){ arena(); const e=put(id,300); if(BOSS[id].y!==FLOOR)e.y=BOSS[id].y; e.t=.05; stepS(.6); g.dream=4; stepS(.3); g.dream=0; g.sleep=1; const y=[e.x,e.y,e.t].join(); stepS(.5); const slept=[e.x,e.y,e.t].join()===y; for(const m of['wound','haunt','crystal'])onto(e,()=>addMark(m,'nyra',e.x,e.y-40)); e.hp=1; onto(e,()=>damage(5,0,0,'help',null,'ilvara')); g.sleep=9; stepS(1.7); ok(id+' sleeps, falls apart, is gone',[slept,e.gone,g.mobs.length,g.foes.filter(f=>f.src===e).length],v=>v.join()==='true,1,0,0'); }
          // coming in, and whole fights with the bot
          for(const[id,how]of[['censer','L'],['vane','R'],['vane',.4],['herald',.5],['mortar','R'],['marshal','R'],['marshal',.5],['cantrix','L'],['cantrix',.6]]){ arena(); const e=callMob([id,how]); let t=0; while(e.state==='enter'&&t<6){ update(DT); t+=DT; } ok(id+' comes in ('+how+')',[+t.toFixed(1),e.x>g.lo&&e.x<g.hi],v=>v[0]<4.5&&v[1]); }
          const S0=LEVELS.quay.scenes[0]; sim=false; for(const[n,w]of[...['censer','vane','mortar'].map(id=>[id,[[[id,'R'],[id,'L']]]]),['herald',[[['herald','R'],['skid','L'],['skid','R']]]],['marshal',[[['marshal','R']]]],['cantrix',[[['cantrix','R']]]],['mixed',[[['censer','R'],['vane','L'],['herald','R'],['piper','R'],['mortar','L']],[['marshal','R'],['cantrix','L']]]]]){ LEVELS.probe={...LEVELS.quay,id:'probe',boss:0,heal:0,scenes:[{...S0,way:[],waves:w}]}; const L=[0,1,2,3].map(()=>simStage({level:'probe',care:.9,fire:.7,max:120})),av=k=>+(L.reduce((s,r)=>s+r[k],0)/4).toFixed(1); ok('bot against '+n+': time, hits, falls, warnings, gap',[L.map(r=>r.done).join(''),av('time'),av('hits'),av('falls'),Math.max(...L.map(r=>r.tele)),Math.min(...L.map(r=>r.gap)),Math.max(...L.map(r=>r.outside)),JSON.stringify(L[0].winds)],v=>!v[0].includes('0')&&v[4]<=2&&v[5]>=1.1&&v[6]===0); } delete LEVELS.probe; return R; }"""); print('\n'.join(' '.join(q) for q in r)); bad=sum(q[0]=='FAIL' for q in r)
    PICK={'censer':[1,2,5,7],'vane':[1,2,5,6],'herald':[0,2,5,7],'mortar':[0,2,5,6],'marshal':[0,2,5,9],'stamp':[0,2,5,6],'cantrix':[0,2,4,10]}; DOC=[]
    if 'film' in PART or 'doc' in PART:
        for n,(id,dx,js,T,box,more) in FILM.items():
            if ONLY and n not in ONLY or 'film' not in PART and n not in PICK: continue
            L=g.evaluate("""([id,dx,js,T,box,more])=>{ arena(); if(dx>500){ g.p.x+=180; } const x0=g.p.x,e=put(id,dx),out=[]; eval(js); let was=0; const B=[x0+box[0],...box.slice(1)]; g.stage.cam.x=B[0]+B[2]/2-vw/2; const keep=glideCam; T.forEach((q,i)=>{ if(more[i])eval(more[i]); for(let k=0;k<Math.round((q-was)*120);k++){ hitstop=0; if(g.p.inv<=0)g.p.inv=9; me().hp=me().max; update(DT); } was=q; g.stage.cam.x=B[0]+B[2]/2-vw/2; camF=g.stage.cam.x; g.nums=[]; g.msg=null; g.shake=0; out.push(snap(1000+q*1000,B)); }); return out; }""",[id,dx,js,T,box,{str(k):v for k,v in more.items()}])
            if n in PICK: DOC+=[(q,n) for i,q in enumerate(L) if i in PICK[n]]
            if 'film' in PART: sheet(L,4 if box[2]<700 else 3 if box[2]<900 else 2,480 if box[2]<700 else 560 if box[2]<900 else 800,f'{O}/mobs2_{n}.png')
    if 'doc' in PART:
        w,h=460,302; s=Image.new('RGB',((w+6)*4,(h+6)*(len(DOC)//4)),(20,16,28))
        for i,(q,n) in enumerate(DOC):
            m=Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB')
            if n=='marshal': x=int(m.width*[.46,.46,.36,.02][i%4]); m=m.crop((x,0,x+int(m.width*.54),m.height))
            H=round(w*m.height/m.width); m=m.resize((w,H),Image.LANCZOS); c=Image.new('RGB',(w,h),(20,16,28)); c.paste(m,(0,(h-H)//2)); s.paste(c,(i%4*(w+6),i//4*(h+6)))
        s.save(HERE+'/../docs/servants-2.png')
    print('ERR',errs); b.close(); sys.exit(1 if errs or bad else 0)
