# The films on the hero page, in real time: each one plays once, ends in the painting (before the camera pulls back) and does not start again. intros.py <out> [names,...]
import sys,io,base64,os
from PIL import Image,ImageDraw,ImageChops,ImageStat
from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'); O=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else 'ilvara nyra lumi rhea oren tali casimir aurel vesna'.split(); bad=0
def ok(n,v,x=''):
    global bad; print('ok  ' if v else 'FAIL',n,x,flush=True); bad+=not v
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1); g.set_default_timeout(20000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400])); g.goto(URL); g.wait_for_function('ART.ready'); rows=[]
    for h in ONLY:
        g.evaluate("h=>{filmOf(h);liveOf(h);bendMap()}",h); g.wait_for_function("h=>POR.film[h].ok&&POR.live[h].ok",arg=h)
        L,T,first=g.evaluate("""async h=>{ save.view=h; hero(); const q=()=>POR.all['po'+h], r=[],T=[], nap=ms=>new Promise(f=>setTimeout(f,ms)), snap=()=>r.push(q().c.toDataURL().slice(22)); let was=0,starts=0,end=0,pose=0; const t0=performance.now(), now=()=>(performance.now()-t0)/1000; let next=.1;
          while(now()<9){ const e=q()&&q().in; if(e&&e!==was){ starts++; was=e; } if(e&&e.end&&e.t>e.end-.08&&!pose){ pose=1; snap(); T.push(now()); next=99; } if(!e&&was&&!end){ end=now(); const o=q(), pull=o.pull; o.pull=o.dt=0; paintPortrait(o,bendMap()); snap(); o.pull=pull; T.push(end); } if(e&&e.on&&now()>next&&r.length<8){ snap(); T.push(now()); next=now()+.28; } if(end&&now()>end+1)break; await nap(30); } snap(); T.push(now()); return[r,T,[starts,end]]; }""",h)
        I=[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in L]; ok(h+': plays once',first[0]==1,first[0]); ok(h+': over after 1.8 to 5 s',1.8<first[1]<5,round(first[1],1)); top=lambda q:q.crop((0,0,q.width,q.height//2)).resize((16,20),Image.BOX); d=ImageStat.Stat(ImageChops.difference(top(I[-3]),top(I[-2]))).mean; ok(h+': ends in the pose of the painting',sum(d)/3<22,round(sum(d)/3,1)); rows.append((h,I,T))
    print('ERR',errs); b.close()
w,h=rows[0][1][0].size; n=max(len(r[1]) for r in rows); S=Image.new('RGB',((w+4)*n,(h+18)*len(rows)),(16,14,24)); d=ImageDraw.Draw(S)
for j,(name,I,T) in enumerate(rows):
    for i,q in enumerate(I): S.paste(q,(i*(w+4),j*(h+18)+15)); d.text((i*(w+4)+4,j*(h+18)+2),f'{name} {T[i]:.2f}',fill=(255,255,255))
S.save(O+'/intros.png'); sys.exit(bool(bad or errs))
