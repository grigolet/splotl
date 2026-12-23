# scenes from a fight: each weapon normal and charged, marks, bursts, boss attacks. fight.py <out> <look>
import sys,io
from PIL import Image
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
O,LOOK=sys.argv[1:3]
with P() as p:
    b=p.chromium.launch(); errs=[]; g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); g.set_default_timeout(9000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400])); g.goto(URL); g.wait_for_function("ART.ready"); g.evaluate("l=>{nextLook(l);menu()}",LOOK)
    g.evaluate("""()=>{window.step=sec=>{for(let i=0;i<sec*120;i++)update(DT)};window.go=(a,boss,guns={})=>{save.team=[...ADVANCED];save.guns=guns;save.core='echo';save.boss=boss;start();state='pose';g.ready=0;swapTo(a,1);g.p.x=560;g.b.x=1020;g.b.f=-1;g.b.t=99;g.msg=null;g.rings=[];g.bits=[];input.fire=false}}""")
    Q=[("world bounce","go(0,'crab');input.aim=.55;g.team[0].n=1;input.fire=true;step(.42)"),("supernova + double burst","go(0,'crab');for(let i=0;i<5;i++){addMark('haunt','lumi',1020,440);addMark('wound','nyra',1030,430)}g.team[0].n=3;input.fire=true;step(.5)"),
       ("tide","go(1,'gulp');input.fire=true;step(1.2)"),("serpent","go(1,'gulp');g.team[1].n=13;input.fire=true;step(.42)"),("lantern","go(2,'crab');input.fire=true;step(1.9)"),("wraith","go(2,'crab');for(let i=0;i<6;i++)addMark('haunt','lumi',1020,440);input.fire=true;step(.75)"),
       ("prism","go(1,'gulp',{nyra:'prism'});input.fire=true;step(.75)"),("halo + crystal","go(1,'gulp',{nyra:'prism'});g.team[1].n=4;input.fire=true;step(.95)"),
       ("gulp inhale","go(0,'gulp');bossState('gulp',2.3);g.b.y=400;step(.7)"),("gulp lamps","go(2,'gulp');bossState('lamps',1.2);step(1.3)"),("gulp swoop","go(1,'gulp');g.b.next='swoop';g.b.y=440;g.b.x=1500;g.b.f=-1;bossState('swoop',4);step(.62)"),("gulp choke, one down","go(0,'gulp');bossState('dizzy',3);g.team[1].dead=true;g.team[1].hp=0;g.team[0].hp=34;touch.on=true;step(.3)"),
       ("monolith slam","go(0,'monolith');g.b.next='slam';bossState('tele',.4);step(1.2)"),("beam","go(1,'monolith');g.b.next='beam';bossState('tele',1.1);step(2)"),("storm","go(2,'monolith');g.b.next='storm';wallsOf(g.b);bossState('tele',.6);step(3.4)"),
       ("core open","go(0,'monolith');bossState('dizzy',3);g.b.apart=1;step(.8)"),("shards","go(2,'monolith');bossState('shards',9);step(.7)"),("magenta","go(1,'monolith');g.rage=2;g.t=41;bossState('slam',9);step(1.5)")]
    N=[]
    for n,js in Q:
        g.evaluate("js=>{input.aim=null;touch.on=false;eval(js);g.cut=null;hitstop=0;slow=0}",js); g.wait_for_timeout(150); N.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    for j in (0,1,2):
        W=Image.new('RGB',(1696,1180)); [W.paste(i.resize((844,390)),(k%2*850,k//2*394)) for k,i in enumerate(N[j*6:j*6+6])]; W.save(f'{O}/ft{j}_{LOOK}.png')
    N[1].save(f'{O}/ft_burst_{LOOK}.png'); print('ERR',errs); b.close()
