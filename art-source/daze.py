# Stunned heroes. daze.py <folder with <id>.mp4> : each film (kling-video, first and last picture from gpt-image, prompts in daze/) shows the hero swaying on the spot. Every STEP-th picture goes to prototype/img/daze-<id>.webp, the positions to prototype/dazedata.js. Keying and packing as in wins.py
import sys,os,json,numpy as np
from PIL import Image
from wins import film,key,box,here,ONLY
RES=2.3; TAKE=dict(rhea=(0,72,4),oren=(0,72,4),tali=(0,72,4),ilvara=(0,72,4),nyra=(0,72,4),lumi=(0,72,4),casimir=(0,72,4),aurel=(0,72,4),vesna=(0,72,4))
if 'look' in sys.argv:
    Z=150; o=Image.new('RGB',(Z*12,Z*6),(120,140,190))
    for r,h in enumerate(TAKE):
        v=film(f'{sys.argv[1]}/{h}.mp4')
        for k in range(12): q=Image.fromarray(key(v[min(len(v)-1,k*6)])).resize((Z,Z),Image.LANCZOS); o.paste(q,(k*Z,r*Z),q)
    o.save(sys.argv[1]+'/look.png'); sys.exit()
W0=f'{here}/../prototype/dazedata.js'; out=json.loads(open(W0).read().split('DAZES=')[1].rstrip().rstrip(';')) if ONLY else {}
for h,(a,e,d) in TAKE.items():
    if ONLY and h not in ONLY: continue
    v=film(f'{sys.argv[1]}/{h}.mp4'); one=key(v[0]); x0,y0,x1,y1=box(one); p=np.array(Image.open(f'{here}/anim/puppet-{h}.webp').convert('RGBA')); b=box(p,200); tall=(b[3]-b[1])*1.12/6.6*float(dict(ilvara=.93,nyra=.95,oren=.94,casimir=.94,aurel=.94).get(h,.97))
    feet=one[y1-30:y1,:,3]>120; fx=np.where(feet.any(0))[0]; X=(fx[0]+fx[-1])/2; z=tall*RES/(y1-y0); n=round(720*z); I=[]
    for i in range(a,min(e,len(v)),d):
        q=key(v[i]).astype('f4'); q[...,:3]*=q[...,3:]/255; r=np.dstack([np.array(Image.fromarray(q[...,c]).resize((n,n),Image.LANCZOS)) for c in range(4)]); r[...,:3]/=np.maximum(r[...,3:],1)/255; r=np.clip(r,0,255).astype('u1'); m=box(r,16); I.append((Image.fromarray(r[m[1]:m[3],m[0]:m[2]]),m[0]-X*z,m[1]-y1*z))
    x=y=row=0; P=[]; WI=1500
    for q,_,_ in I:
        if x+q.width+4>WI: x=0; y+=row+4; row=0
        P.append((x,y)); row=max(row,q.height); x+=q.width+4
    A=Image.new('RGBA',(WI,y+row))
    for (q,_,_),at in zip(I,P): A.paste(q,at)
    o=f'{here}/../prototype/img/daze-{h}.webp'; A.save(o,quality=86,method=6,alpha_quality=90); out[h]=[[*P[k],*I[k][0].size,round(I[k][1]),round(I[k][2])] for k in range(len(I))]; print(h,A.size,len(I),os.path.getsize(o)//1024,'KB')
open(f'{here}/../prototype/dazedata.js','w').write('// Written by art-source/daze.py. The stunned heroes in img/daze-<id>.webp: [x, y, width, height on the sheet, left edge and top edge seen from the feet]\nconst DAZERES='+str(RES)+', DAZES='+json.dumps(out,separators=(',',':'))+';\n')
