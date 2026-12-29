# contact sheets: every hero animation as a row of moments. anim.py <out> [look] [names,...]
import sys,io,base64,os
from PIL import Image
URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; LOOK=sys.argv[2] if len(sys.argv)>2 else 'animepix'; ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
SW=[.03,.09,.15,.21,.28,.38,.48,.58]; HERO='[g.p.x-200,330,400,270]'; ALL='[cam,-90,vw,730]'; MARK="addMark('wound','nyra',g.b.x,440);addMark('haunt','lumi',g.b.x,430);"
# hero: 0-2 the advanced team, 3-5 the starters
Q={ # name: (hero, boss, js at the start, moments, what to show, {moment index: js just before it})
 'in-ilvara':(1,'crab','swapTo(0,1)',SW,HERO,{}),'in-nyra':(2,'crab','swapTo(1,1)',SW,HERO,{}),'in-lumi':(0,'crab','swapTo(2,1)',SW,HERO,{}),
 'run-in':(1,'crab','input.x=1;step(.3);g.p.x=560;swapTo(0,1);input.fire=true',SW,HERO,{}),
 'fallen':(0,'crab','hurt(999,0);step(1.25)',[.03,.08,.14,.2,.28,.38,.5,.65],HERO,{}),
 'crouch':(0,'crab','input.down=true',[.03,.08,.2,.4,.5,.6,.7,.8],HERO,{4:'input.x=1',6:'input.fire=true'}),
 'rocks':(2,'monolith',"g.b.next='storm';wallsOf(g.b);bossState('tele',.8)",[.5,1.2,1.7,2.1,2.6,3.2],ALL,{}),
 'bell-low':(0,'bell',"g.b.next='hammer';g.b.t=0;g.p.x=700",[.15,.8,1.3,1.55,1.8,2.2],ALL,{4:'input.jump=true;input.jumpHeld=true'}),
 'bell-high':(0,'bell',"g.b.next='low';g.b.t=0",[.2,1,1.15,1.3,1.6,2],ALL,{1:'input.down=true',5:'input.down=false'}),
 'bell-hammer':(0,'bell',"g.b.next='high';g.b.t=0;input.fire=true",[.3,.5,.8,1.25,1.33,1.8,3.3,4.6],ALL,{2:'input.x=-1',3:'input.x=0'}),
 'bell-walk':(0,'bell',"g.b.t=3;g.p.x=300;g.b.x=1400",[.1,.3,.5,.7,.9,1.1],ALL,{}),
 'bell-red':(0,'bell',"g.t=41;g.timed=false;g.b.hp=2000;g.b.max=6600;g.b.next='hammer';g.b.t=0;g.p.x=640",[.6,1.35,2.2,2.7,5.2,5.9],ALL,{}),
 'bell-end':(0,'bell',"g.b.hp=1;g.b.max=6600;damage(9,1000,300,'help',null,'ilvara');g.nums=[]",[.05,.5,.9,1.4,1.7,2.2],ALL,{}),
 'dash':(0,'crab','input.dash=true;input.x=1',[.02,.05,.09,.13,.17,.21,.27,.35],HERO,{}),
 'cast-ilvara':(0,'crab','useSkill()',[.03,.08,.14,.2,.26,.32,.4,.55],HERO,{}),'cast-nyra':(1,'crab','useSkill()',[.03,.08,.14,.2,.26,.32,.4,.55],HERO,{}),'cast-lumi':(2,'crab','useSkill()',[.03,.08,.14,.2,.26,.32,.4,.55],HERO,{}),
 'verdict':(0,'crab','useSkill()',[.08,.2,.5,.9,1.15,1.6,1.68,1.8],ALL,{4:MARK,3:'g.tossT=0;useSkill()',5:'g.tossT=0;crownSkill(me(),1)'}),
 'veil':(1,'crab','useSkill()',[.06,.14,.3,1.2,1.5,1.56,1.66,1.9],HERO,{5:'g.p.inv=0;hurt(20,0)'}),
 'dream':(2,'crab',"useSkill();for(let i=0;i<4;i++)foe({k:'bubble',x:900-i*40,y:330,vx:-150-i*60,vy:-430,g:1150,r:19})",[.08,.25,.5,.9,1.6,2.6,4.02,4.2],ALL,{4:"foe({k:'wave',ground:1,x:900,y:FLOOR,vx:-540,vy:0,r:24});for(let i=0;i<3;i++)foe({k:'bubble',x:900-i*40,y:330,vx:-150-i*60,vy:-430,g:1150,r:19})"}),
 'decree':(0,'crab','me().en=100;useUlt()',[.12,.28,.4,.48,.52,.6,.8,1.1],ALL,{}),
 'fullmoon':(1,'crab','me().en=100;useUlt()',[.1,.3,.5,.75,1,1.5,4,7.8],ALL,{}),
 'night':(2,'crab','me().en=100;useUlt()',[.12,.28,.45,.6,.8,2,4.2,4.42],ALL,{}),
 'in-rhea':(4,'crab','swapTo(0,1)',SW,HERO,{}),'in-oren':(5,'crab','swapTo(1,1)',SW,HERO,{}),'in-tali':(3,'crab','swapTo(2,1)',SW,HERO,{}),
 'move-rhea':(3,'crab','input.x=1',[.05,.12,.2,.28,.4,.5,.7,1],HERO,{4:'input.x=0;input.down=true',6:'input.down=false;input.jump=true'}),'move-oren':(4,'crab','input.x=1',[.05,.12,.2,.28,.4,.5,.7,1],HERO,{4:'input.x=0;input.down=true',6:'input.down=false;input.jump=true'}),'move-tali':(5,'crab','input.x=1',[.05,.12,.2,.28,.4,.5,.7,1],HERO,{4:'input.x=0;input.down=true',6:'input.down=false;hurt(999,0)'}),
 'sunstroke':(3,'crab',"addMark('crystal','oren',g.b.x-40,440);useSkill()",[.03,.08,.16,.26,.36,.5],ALL,{}),'cutglass':(4,'crab','useSkill()',[.05,.12,.2,.28,.36,.6],ALL,{}),'mend':(5,'crab','me().hp=60;useSkill()',[.04,.12,.2,.3,.4,.5,.6,.75],HERO,{}),
 'noon':(3,'crab','me().en=100;useUlt()',[.12,.3,.5,.58,.7,.95],ALL,{}),'rose':(4,'crab','me().en=100;useUlt()',[.15,.4,.8,1.5,4,7.8],ALL,{}),'sanctuary':(5,'crab','me().en=100;useUlt()',[.08,.2,.4,1,2,3,5,6.8],HERO,{}),
 'fire-day':(3,'crab','input.fire=true',[.3,.9,1.5,1.62,1.7,1.8],ALL,{}),'fire-facet':(4,'crab','input.fire=true',[.2,.45,.9,1.2,1.35,1.6],ALL,{}),'fire-reed':(5,'crab','input.fire=true',[.2,.4,.6,.9],ALL,{}),
 'decree-gulp':(0,'gulp','me().en=100;useUlt()',[.2,.46,.54,.7],ALL,{}),'night-gulp':(2,'gulp','me().en=100;useUlt()',[.3,1],ALL,{}),'dream-gulp':(2,'gulp','useSkill()',[.3,1],ALL,{}),'verdict-gulp':(0,'gulp','useSkill();'+MARK,[.3,1],ALL,{}) }
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]; g.set_default_timeout(20000)
    g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400])); g.goto(URL); g.wait_for_function("ART.ready"); g.evaluate("l=>{nextLook(l);HEROES&&CREW.forEach(bannerOf)}",LOOK); g.wait_for_timeout(300)
    g.evaluate("()=>{window.requestAnimationFrame=()=>0}") # the page's own loop would only eat time here
    g.evaluate("""()=>{window.step=sec=>{for(let i=0;i<Math.round(sec*120);i++)update(DT)};window.pre=(a,boss)=>{save.team=a>2?['rhea','oren','tali']:['ilvara','nyra','lumi'];a%=3;save.guns={};save.boss=boss;start();state='pose';g.ready=0;swapTo(a,1);g.swapT=0;input.x=0;input.down=false;input.fire=false;input.aim=null;Object.assign(g.p,{x:560,inv:0});g.b.x=1020;g.b.f=-1;g.b.t=99;g.vis=null;g.msg=null;g.rings=[];g.bits=[];lookX=(560*.75+1020*.25);state='menu';draw(0);state='pose'};
      window.snap=(ms,box)=>{ slowPix=0; draw(ms); const[x,y,w,h]=box, c=document.createElement('canvas'); const Z=scale; c.width=w*Z; c.height=h*Z; c.getContext('2d').drawImage(cv,(x-cam)*Z,(y+sky)*Z,w*Z,h*Z,0,0,w*Z,h*Z); return c.toDataURL('image/jpeg',.93).slice(23); }}""")
    for n,(hero,boss,js,T,box,more) in Q.items():
        if ONLY and n not in ONLY: continue
        L=g.evaluate("""([a,boss,js,T,box,more])=>{ pre(a,boss); eval(js); hitstop=0; let was=0; const r=[]; T.forEach((q,i)=>{ if(more[i])eval(more[i]); if(g.cut)g.cut.t=Math.max(0,1.15-q)||(g.cut=null); step(q-was); was=q; r.push(snap(1000+q*1000,eval(box))); }); return r; }""",[hero,boss,js,T,box,{str(k):v for k,v in more.items()}])
        I=[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L]; cols=4 if box==HERO else 2; w=420 if box==HERO else 840; h=round(I[0].height*w/I[0].width)
        S=Image.new('RGB',((w+6)*cols,(h+6)*-(-len(I)//cols)),(20,16,28)); [S.paste(q.resize((w,h),Image.LANCZOS),(i%cols*(w+6),i//cols*(h+6))) for i,q in enumerate(I)]; S.save(f'{O}/an_{n}_{LOOK}.png')
    print('ERR',errs); b.close()
