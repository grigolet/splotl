# Pictures of every place, phone size in the pixel look: two heroes and the servants in front. Usage: places.py <folder> [place ...]; without names all, and docs-ready places.png
import os,sys,io
from PIL import Image
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'); O=(sys.argv+['.'])[1]; ALL=['quay','causeway','foundry','ramparts','gate','flood','citadel']; names=sys.argv[2:] or ALL
SCENE="""id=>{ sim=false; save.team=[...ADVANCED]; const KEEP=Object.keys(STANDS).filter(k=>STANDS[k][0]===id); const L=LEVELS.shot={id:'shot',w:5200,place:id,sub:'',name:PLACES[id].name,target:9,boss:'bell',hp:1,scenes:[{name:'x',lo:300,hi:3700,tint:['#000000',0],way:[],waves:[],layout:[[200,416,220,46],[640,300,320,46],[1120,416,190,46]],props:id==='quay'?[['post',60,1],['pipes',500,.8],['arch',1000,1]]:KEEP.map((k,i)=>[k,[80,700,1090][i],1])}]}; L.layout=L.scenes[0].layout.map(([x,...q])=>[300+x,...q]);
  touch.on=true; setLook('animepix'); newStage('shot'); state='test'; show(null); const S=g.stage; S.phase='x'; g.ready=0; const x=1050; g.p.x=x-250; g.p.y=FLOOR; g.p.aim=0; g.mobs=[];
  const cast=['citadel','flood'].includes(id)?[['auger',-555,0],['reel',420,0],['mender',210,0],['chevalier',620,0],['vane',140,-300]]:[['skid',-430,0],['skid',420,0],['piper',290,0],['door',560,0],['chime',120,-330]]; for(const[k,dx,dy]of cast){ const e=callMob([k,.5,{x:x+dx}]); e.state='idle'; e.x=x+dx; e.y=dy?e.y:FLOOR; if(dy)e.y=FLOOR+dy; e.drop=0; e.f=dx>0?-1:1; } g.b=g.mobs[2];
  if(id==='flood'||id==='citadel'){
    const [a,r,m,c]=g.mobs;
    a.x=x-620;
    if(id==='flood'){
      r.x=x+355; r.hp*=.55; m.x=x+95; m.sewn=r; mobGo(m,'mend',2); m.f=1;
      r.wx=r.x-42; r.edge=r.x-660; mobWind(r,'roll',1); r.t=sec(.23);
    }else{
      m.x=x-452; m.f=1; c.x=x+193;
      mobWind(c,'thrust',1.05); c.t=sec(.25);
    }
  }
  S.cam.x=x-vw/2; g.pvp=null; return vw; }"""
DRAW="""([id,time])=>{ const D=window.D0||=drawFighter; drawFighter=(p,t)=>{ D(p,t); const a=g.a,w=g.w; g.a=1; g.w=g.team[1].w; const q={...p,x:p.x+230,y:300,ground:true,face:-1}; g.p=q; D(q,t); g.p=p; g.a=a; g.w=w; }; draw(time); return [shownPlace(),ART.ready]; }"""
if __name__=='__main__':
    with P() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); pg.on('console',lambda m:'place' in m.text and errs.append(m.text)); pg.goto(URL); pg.evaluate('window.requestAnimationFrame=()=>0'); pg.wait_for_function('ART.ready',polling=100,timeout=30000); pics=[]
        for n in names:
            pg.evaluate(SCENE,n); pg.wait_for_function('id=>placeReady(id)',arg=n,polling=100,timeout=40000); r=pg.evaluate(DRAW,[n,4200]); assert r==[n,True] and pg.evaluate('!!LK.pixel && !!PALS[palNow()]'); s=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); s.save(f'{O}/place-{n}.png'); pics.append(s); print(n,r,'ERR',errs)
        t=pg.evaluate('''async()=>{ const c=document.createElement('canvas'); c.width=1688; c.height=780; const k=c.getContext('2d'); k.fillStyle='#14111d'; k.fillRect(0,0,1688,780); const all=()=>Object.keys(PLACES).map((id,i)=>drawPlaceThumb(k,id,24+(i%3)*552,12+(i/3|0)*255,520,235)).every(Boolean); for(let i=0;i<200&&!all();i++)await new Promise(r=>setTimeout(r,50)); return all()?c.toDataURL():null; }'''); import base64; thumbs=Image.open(io.BytesIO(base64.b64decode(t.split(',')[1]))).convert('RGB'); b.close(); assert not errs, errs
        if names==ALL or names==['flood','citadel']:
            w,h=pics[0].size; o=Image.new('RGB',(w*2+12,(h+12)*((len(pics)+1)//2)-12),(20,17,29)); [o.paste(q,((i%2)*(w+12),(i//2)*(h+12))) for i,q in enumerate(pics+([thumbs] if names==ALL else []))]; o.save(O+'/places.png')
