# film strips of every cast: 12 moments each. casts.py <out> [ult|skill] [ground,run,air] [names,...] [flat][big] [one picture of all, with big]
# flat: the bare figure in one colour on plain ground, to judge the silhouette. big: also three times as large, one file per hero.
import sys,io,base64,os
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'); O=sys.argv[1]; arg=lambda i,d:sys.argv[i] if len(sys.argv)>i and sys.argv[i] else d
KIND=arg(2,'ult'); HOW=arg(3,'ground').split(','); ONLY=arg(4,'ilvara,nyra,lumi,rhea,oren,tali,casimir,aurel,vesna').split(','); FLAT='flat' in arg(5,''); BIG='big' in arg(5,''); N=12; BW,BH=(230,280) if not BIG else (220,270)
START={'ground':'','run':'input.x=1;step(.35);g.p.x=560','air':'input.jump=true;input.jumpHeld=true;step(.12)','fire':'input.fire=true;step(.4)'}
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:500])); g.goto(URL); g.wait_for_function("ART.ready"); g.evaluate("()=>{nextLook('animepix');CREW.forEach(bannerOf);window.requestAnimationFrame=()=>0}")
    g.evaluate("""flat=>{ window.step=s=>{for(let i=0;i<Math.round(s*120);i++){update(DT);if(i%4===3)drawFighter(g.p,1)}};
      window.pre=id=>{ const S=STARTERS.includes(id); save.team=NEWCOMERS.includes(id)?['casimir','aurel','vesna']:S?['rhea','oren','tali']:['ilvara','nyra','lumi']; save.guns={}; save.boss='crab'; start(); g.ready=0; const i=save.team.indexOf(id); swapTo(i?0:1,1); swapTo(i,1); g.swapT=0; g.vis=null; Object.assign(g.p,{x:560,inv:0,face:1,squash:0}); g.b.x=1050; g.b.f=-1; g.b.t=99; g.msg=null; g.rings=[]; g.bits=[]; g.glass=g.rose=g.credit=g.tact=g.finale=0; g.pane=null; g.lastCast=null; g.team.forEach(m=>{m.hp=70;m.cd=0;m.en=100}); state='menu'; draw(0); state='pose'; input.x=0; step(.1); hitstop=0; };
      if(flat){ drawScenery=(c)=>{c.fillStyle='#d8d2c4';c.fillRect(0,0,9999,9999)}; for(const n of['drawCastBack','drawCut','drawHud','drawFootSign','drawSkillFar','drawSkillSky','drawSkillFront','drawSealFront','drawMoonLight','drawHaven','drawArrivalBack','drawBit'])window[n]=eval(n+'=()=>{}'); const o=drawHero; drawHero=(s,t)=>o({...s,flat:1},t); castGhosts=()=>{}; const of=drawFighter; drawFighter=(p,t)=>{ p.inv=0; of(p,t); }; }
      window.snap=(ms,w,h)=>{ slowPix=0; g.cut=null; g.shake=0; draw(ms); const c=document.createElement('canvas'),z=scale; c.width=w*z; c.height=h*z; c.getContext('2d').drawImage(cv,(g.p.x-w/2-cam)*z,(FLOOR+30-h+sky)*z,w*z,h*z,0,0,w*z,h*z); return c.toDataURL('image/png').slice(22); } }""",FLAT)
    rows=[]
    for id in ONLY:
        for how in HOW:
            L=g.evaluate("""([id,kind,how,js,n,w,h])=>{ pre(id); eval(js); how==='run'&&(input.x=1); kind==='ult'?useUlt():useSkill(); hitstop=0; const D=vis().cast.max,r=[],T=[]; let was=0; for(let i=0;i<n;i++){ const t=kind==='ult'?[.05,.12,.24,.34,.44,.52,.6,.7,.82,.95,1.1,1.28][i]:[.03,.08,.12,.17,.21,.25,.3,.37,.44,.5,.56,.62][i]; step(t-was); was=t; T.push(t); if(g.p.x>900&&how==='run')input.x=0; r.push(snap(1000+t*1000,w,h)); } input.x=0; return[r,T]; }""",[id,KIND,how,START[how],N,BW,BH])
            rows.append((id+' '+how,[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L[0]],L[1]))
    print('ERR',errs); b.close()
# layout: one strip at the real size (a phone held sideways), below it the same twelve three times as large
def sheet(R,path):
    w,h=R[0][1][0].width//2,R[0][1][0].height//2; Z=3 if BIG else 0; c=6; cw=w*3 if Z else w*3//2; ch=h*3 if Z else h*3//2; H=(h+4+2*(ch+4)+16) if Z else ch+16; S=Image.new('RGB',((cw+4)*c if Z else (cw+3)*N,len(R)*H),(20,16,28)); d=ImageDraw.Draw(S)
    for j,(n,I,T) in enumerate(R):
        y=j*H; d.text((6,y+2),n,fill=(255,255,255))
        for i,q in enumerate(I):
            if Z: S.paste(q.resize((w,h),Image.LANCZOS),(60+i*(w+4),y+14)); xy=((i%c)*(cw+4),y+18+h+i//c*(ch+4)); S.paste(q.resize((cw,ch),Image.NEAREST),xy); d.text((xy[0]+5,xy[1]+3),'%.2f'%T[i],fill=(40,30,60) if FLAT else (255,255,255))
            else: S.paste(q.resize((cw,ch),Image.LANCZOS),(i*(cw+3),y+14)); d.text((i*(cw+3)+90,y+1),'%.2f'%T[i],fill=(255,255,255))
    S.save(path); print(path,S.size)
name=f"{O}/casts_{KIND}_{'-'.join(HOW)}{'_flat' if FLAT else ''}"
if BIG:
    for id in ONLY: sheet([r for r in rows if r[0].startswith(id)],name+'_'+id+'.png')
    if arg(6,''): # all heroes in one picture
        L=[Image.open(f'{name}_{id}.png') for id in ONLY]; A=Image.new('RGB',(L[0].width,sum(q.height+10 for q in L)),(20,16,28)); y=0
        for q in L: A.paste(q,(0,y)); y+=q.height+10
        A.save(sys.argv[6],optimize=True)
else: sheet(rows,name+'.png')
