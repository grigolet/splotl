# film strips of the introductions on the hero page, and of the breathing afterwards. intros.py <out> [names,...] [idle]
import sys,io,base64,os
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'); O=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else 'ilvara nyra lumi rhea oren tali'.split(); IDLE=len(sys.argv)>3
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); g.set_default_timeout(40000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400])); g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='warning' and 'WebGL' not in m.text else 0); g.goto(URL); g.wait_for_function('ART.ready')
    g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); rows=[]
    for h in ONLY:
        g.evaluate("h=>{save.view=h;hero();liveOf(h);introOf(h);bendMap();for(const k in POR.all)delete POR.all[k].in}",h); g.wait_for_function("h=>POR.live[h].ok&&POR.intro[h].ok&&POR.live.map.ok",arg=h)
        L,T=g.evaluate("""([h,idle])=>{ const q=POR.all['po'+h],E=ENTER[h],map=bendMap(),r=[],T=[]; const c=q.c,D=cv.width/innerWidth,n=px?Math.max(1,Math.round(px*scale)):1; q.w=Math.round(c.clientWidth*D/n); q.h=Math.round(c.clientHeight*D/n); q.pic=liveOf(h); q.t=0; q.gust=0; q.blink=9; let t=0; const go=to=>{ while(t<to-1e-6){ const d=Math.min(1/60,to-t); stepPortrait(q,d); t+=d; } paintPortrait(q,map); T.push(t); r.push(c.toDataURL().slice(22)); };
          if(idle){ q.in=null; for(let i=0;i<10;i++){ if(i===7)q.blink=.001; if(i===8)q.blink=-.06; if(i===9)q.blink=3; go(i*.45); } } else { enterNow(q); for(const s of [.1,...E.f.slice(1).map(f=>f[0]+.035),E.hit+.12,E.end+.08,E.end+.17,E.end+.3,E.end+.6].sort((a,b)=>a-b))go(s); } return[r,T]; }""",[h,IDLE])
        rows.append((h,[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L],T))
    print('ERR',errs); b.close()
w,h=rows[0][1][0].size; n=max(len(r[1]) for r in rows); S=Image.new('RGB',((w+4)*n,(h+18)*len(rows)),(16,14,24)); d=ImageDraw.Draw(S)
for j,(name,I,T) in enumerate(rows):
    for i,q in enumerate(I): S.paste(q,(i*(w+4),j*(h+18)+15)); d.text((i*(w+4)+4,j*(h+18)+2),f'{name} {T[i]:.2f}',fill=(255,255,255))
f=O+('/idle.png' if IDLE else '/intros.png'); S.save(f); print(f,S.size)
