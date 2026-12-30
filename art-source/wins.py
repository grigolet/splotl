# Victory animations. wins.py <folder with <id>.mp4> [look <id> <from> <to>]
# Each film (kling-video v3 pro, first and last picture from gpt-image, prompts in wins/) shows the small figure in front of one flat colour: ready, a jump with a twist, the pose seen from the front.
# The colour is taken out, the pictures in TAKE are kept, and everything is packed into prototype/img/win-<id>.webp. Positions and times go to prototype/windata.js.
import sys,subprocess,os,json,numpy as np,imageio_ffmpeg
from PIL import Image,ImageDraw
from scipy import ndimage as N
ONLY=os.environ.get('ONLY','').split() # only these heroes, the others keep their pictures
here=os.path.dirname(os.path.abspath(__file__)); F=imageio_ffmpeg.get_ffmpeg_exe(); S=720; RES=2.3 # pixels per unit of the arena
# Which pictures of the film are used, blurred ones are left out. After '|' comes the pose that is held, played forwards and backwards
TAKE=dict(rhea=('18 20 22 23 27 29 30 31 33 35 36 38 39 41 43 45 47 52 57 62 66 69 72 74 75 76 77 78',(80,96,3)), oren=('14 18 20 23 26 28 31 32 35 37 38 40 43 44 47 49 51 53 55 59 63 67 69 70 71',(73,95,3)),
 tali=('24 28 31 34 36 37 38 40 42 44 46 48 50 52 54 56 58 60 62 63 65 68 78',(79,96,3)), ilvara=('23 24 25 27 30 31 33 35 36 37 39 40 55 56 59 61 62 63 64 65 67 68 70 71 73 75',(77,95,3)),
 nyra=('14 16 18 20 22 24 27 29 31 33 35 37 39 42 45 48 50 52 54 55 56 58 60 63 66 69 72 75 78',(81,96,3)), vesna=('24 26 27 28 31 34 36 37 38 40 42 45 52 54 56 60 62 64 66 68 71 74 77 78 80 82',(84,96,3)), lumi=('14 20 21 23 25 27 28 30 32 35 37 39 43 44 59 61 62 63 64 66 67 68',(70,95,4)),
 casimir=('13 16 19 20 23 24 28 30 32 36 38 39 41 43 46 50 55 57 59 61 64 67 70 73 75 76 77',(78,95,3)), aurel=('13 22 25 29 31 33 36 39 44 46 49 52 55 56 59 61 63 64 67 69 71 72 74 76 77',(79,95,3)))
def film(p): return np.frombuffer(subprocess.run([F,'-v','error','-i',p,'-vf',f'scale={S}:{S}:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True,check=True).stdout,'u1').reshape(-1,S,S,3)
def key(f,all=False): # all: take the colour of the ground out of the whole figure, not only its edge (hands that turn pink when they are fast)
    f=f.astype('f4'); bg=np.median(f[:24].reshape(-1,3),0); green=bg[1]>bg[0]
    k=(f[...,1]-np.maximum(f[...,0],f[...,2]) if green else np.minimum(f[...,0],f[...,2])-f[...,1])/(bg[1]-max(bg[0],bg[2]) if green else min(bg[0],bg[2])-bg[1]) # how much of the colour of the ground is in it
    far=np.sqrt(((f-bg)**2).sum(-1))/255; a=np.clip((1-k-.12)/.6,0,1); a=np.where(far>.62 if green else (k<.45),1,a); a=np.where(k>.9,0,a)
    l,n=N.label(a>.5); z=np.bincount(l.ravel()); z[0]=0; big=N.binary_dilation(np.isin(l,np.where(z>max(60,z.max()*.004))[0]),iterations=2); a=a*big # loose specks
    edge=N.binary_dilation(a<.98,iterations=3); c=f.copy()
    if green: c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*1.02)
    else:
        m=np.maximum(0,np.minimum(c[...,0],c[...,2])-c[...,1]-26); m=np.where(edge|all,m,0); c[...,0]-=m; c[...,2]-=m
    c=np.where(a[...,None]>.02,c,0); return np.dstack([np.clip(c,0,255),a*255]).astype('u1')
if __name__=='__main__' and 'look' in sys.argv:
    src,_,h,a,b=sys.argv[1:6]; v=film(f'{src}/{h}.mp4'); I=list(range(int(a),min(int(b),len(v)))); C=9; Z=220; o=Image.new('RGB',(Z*C,Z*((len(I)+C-1)//C)),(120,140,190))
    for k,i in enumerate(I): q=Image.fromarray(key(v[i])).resize((Z,Z),Image.LANCZOS); o.paste(q,(k%C*Z,k//C*Z),q); ImageDraw.Draw(o).text((k%C*Z+4,k//C*Z+4),str(i),fill=(255,255,255))
    o.save(f'{src}/look-{h}.png')

def box(q,t=40): a=q[...,3]>t; y=np.where(a.any(1))[0]; x=np.where(a.any(0))[0]; return x[0],y[0],x[-1]+1,y[-1]+1
if __name__=='__main__' and 'look' not in sys.argv:
    W0=f'{here}/../prototype/windata.js'; out=json.loads(open(W0).read().split('WINS=')[1].rstrip().rstrip(';')) if ONLY else {}
    for h in [k for k in TAKE if not ONLY or k in ONLY]:
        v=film(f'{sys.argv[1]}/{h}.mp4'); one=key(v[0]); x0,y0,x1,y1=box(one); p=np.array(Image.open(f'{here}/anim/puppet-{h}.webp').convert('RGBA')); b=box(p,200); tall=(b[3]-b[1])*1.12/6.6 # how tall the hero stands in the arena
        feet=one[y1-30:y1,:,3]>120; fx=np.where(feet.any(0))[0]; X=(fx[0]+fx[-1])/2; z=tall*RES/(y1-y0); act,(a,e,d)=TAKE[h]; act=[int(i) for i in act.split()]; hold=list(range(a,e,d)); I=[]
        for i in act+hold:
            q=key(v[i],h=='tali').astype('f4'); q[...,:3]*=q[...,3:]/255; n=round(S*z); r=np.dstack([np.array(Image.fromarray(q[...,c]).resize((n,n),Image.LANCZOS)) for c in range(4)]); r[...,:3]/=np.maximum(r[...,3:],1)/255; r=np.clip(r,0,255).astype('u1'); m=box(r,16); I.append((Image.fromarray(r[m[1]:m[3],m[0]:m[2]]),m[0]-X*z,m[1]-y1*z))
        order=sorted(range(len(I)),key=lambda k:-I[k][0].height); x=y=row=0; P={}; WI=1800
        for k in order:
            w,g=I[k][0].size
            if x+w+4>WI: x=0; y+=row+4; row=0
            P[k]=(x,y); row=max(row,g); x+=w+4
        A=Image.new('RGBA',(WI,y+row))
        for k in P: A.paste(I[k][0],P[k])
        o=f'{here}/../prototype/img/win-{h}.webp'; A.save(o,quality=86,method=6,alpha_quality=90); out[h]=dict(n=len(act),f=[[*P[k],*I[k][0].size,round(I[k][1]),round(I[k][2])] for k in range(len(I))]); print(h,A.size,len(I),'pictures',os.path.getsize(o)//1024,'KB, tall',round(tall),'end',max(round(-I[-1][2]/RES),0),flush=True)
    open(f'{here}/../prototype/windata.js','w').write('// Written by art-source/wins.py. The victory animations in img/win-<id>.webp: n pictures of the jump, the rest is the held pose. f: [x, y, width, height on the sheet, left edge and top edge seen from the feet]\nconst WINRES='+str(RES)+', WINS='+json.dumps(out,separators=(',',':'))+';\n')
