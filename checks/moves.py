# film strips of how a hero moves in the fight: turning, starting, stopping, jumping, landing, hit, falling, casting while running and in the air, swapping in.
# moves.py <out> [names,...] [what,...]    one picture per hero: <out>/moves_<name>.png
import sys,io,base64,os
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'); O=sys.argv[1]; arg=lambda i,d:sys.argv[i].split(',') if len(sys.argv)>i and sys.argv[i] else d
ONLY=arg(2,'ilvara nyra lumi rhea oren tali'.split()); BW,BH=250,230
Q={'turn':('',[.01,.035,.06,.085,.11,.14,.18,.25],'input.x=-1'),'turn running':('input.x=1;step(.5)',[.01,.035,.06,.085,.11,.14,.2,.3],'input.x=-1'),
 'start':('',[.02,.05,.09,.14,.2,.27,.35,.45],'input.x=1'),'stop':('input.x=1;step(.6)',[.01,.03,.06,.09,.13,.18,.26,.4],'input.x=0'),
 'jump':('input.x=1;step(.3)',[.02,.06,.13,.25,.4,.52,.6,.7],'input.jump=true;input.jumpHeld=true'),'jump twice':('input.x=1;step(.3);input.jump=true;input.jumpHeld=true;step(.3)',[.02,.07,.13,.19,.25,.32,.45,.65],'input.jump=true'),'jump backwards':('input.x=-1;input.fire=true;input.aim=0;step(.2)',[.02,.06,.13,.25,.4,.52,.6,.7],'input.jump=true;input.jumpHeld=true'),'land':('input.jump=true;input.jumpHeld=true;step(.62)',[.02,.05,.08,.11,.15,.19,.25,.35],''),
 'hit':('',[.01,.04,.08,.12,.18,.25,.32,.42],'hurt(20,g.p.x+90)'),'fall':('',[.03,.1,.18,.3,.42,.5,.6,.9],'hurt(999,g.p.x+90)'),
 'skill running':('input.x=1;step(.3)',[.03,.09,.15,.2,.28,.4,.5,.62],'useSkill()'),'skill air':('input.jump=true;input.jumpHeld=true;step(.14)',[.03,.09,.15,.2,.28,.36,.44,.55],'useSkill()'),
 'ult running':('input.x=1;step(.25)',[.05,.15,.3,.44,.5,.7,.85,1.1],'useUlt()'),'ult air':('input.jump=true;input.jumpHeld=true;step(.1)',[.05,.15,.3,.45,.52,.6,.72,.8],'useUlt()'),
 'swap in':('OTHER',[.03,.08,.13,.18,.22,.26,.32,.45],'swapTo(ME,1)')}
WHAT=arg(3,list(Q))
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); g.set_default_timeout(40000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:500])); g.goto(URL); g.wait_for_function('ART.ready')
    g.evaluate("""()=>{ window.requestAnimationFrame=()=>0; heroBar=()=>{}; window.step=s=>{for(let i=0;i<Math.round(s*120);i++)update(DT)};
      window.pre=id=>{ const S=STARTERS.includes(id); save.team=S?['rhea','oren','tali']:['ilvara','nyra','lumi']; save.guns={}; save.boss='crab'; start(); g.ready=0; g.b.x=1500; g.b.t=99; window.ME=save.team.indexOf(id); window.OTHER=(ME+1)%3; swapTo(OTHER,1); step(.7); swapTo(ME,1); step(.8); g.swapT=0; input.x=0; input.jumpHeld=false; Object.assign(g.p,{x:640,vx:0,inv:0,face:1}); g.team.forEach(m=>{m.cd=0;m.en=100}); state='menu'; draw(0); state='pose'; step(.1); g.msg=null; hitstop=0; };
      window.snap=(ms,w,h)=>{ slowPix=0; g.cut=null; g.shake=0; g.nums=[]; draw(ms); const c=document.createElement('canvas'),z=scale; c.width=w*z; c.height=h*z; c.getContext('2d').drawImage(cv,(g.p.x-w/2-cam)*z,(FLOOR+30-h+sky+camY)*z,w*z,h*z,0,0,w*z,h*z); return c.toDataURL().slice(22); }; }""")
    for id in ONLY:
        rows=[]
        for k in WHAT:
            before,T,js=Q[k]
            L=g.evaluate("""([id,before,T,js,w,h])=>{ pre(id); if(before==='OTHER'){ swapTo(OTHER,1); step(.7); } else eval(before); eval(js); hitstop=0; let was=0; return T.map(t=>{ step(t-was); was=t; hitstop=0; return snap(1000+t*1000,w,h); }); }""",[id,before,T,js,BW,BH])
            rows.append((k,[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L],T))
        w,h=rows[0][1][0].size; S=Image.new('RGB',((w+3)*8,(h+3)*len(rows)),(16,14,24)); d=ImageDraw.Draw(S)
        for j,(k,I,T) in enumerate(rows):
            for i,q in enumerate(I): S.paste(q,(i*(w+3),j*(h+3))); d.text((i*(w+3)+4,j*(h+3)+2),(k+' ' if i==0 else '')+'%.2f'%T[i],fill=(20,16,28))
        S.save(f'{O}/moves_{id}.png'); print(id,S.size)
    print('ERR',errs); b.close()
