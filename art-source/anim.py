# Living portraits and drawn movement. Reads anim/*.gif (made by the image model, prompts next to them) and the banners, writes
#  prototype/img/live-<id>.webp    the banner figure cut out of its background, below it the two eyelid patches
#  prototype/img/intro-<id>.webp   the drawn introduction, frames packed side by side
#  prototype/img/live-weights.png  how much every place of a figure moves: red = lifts with the breath, green = head, blue = sways like cloth
#  prototype/img/anime-moves.webp  the small figures: turning, hit, falling, casting in the air
#  prototype/portraitdata.js       where everything is
# anim.py [live] [intro] [weights] [moves]   without arguments: everything
import numpy as np, os, sys, json
from PIL import Image, ImageSequence
from scipy import ndimage as N
from build import here, save
OUT=f'{here}/../prototype/img'; IDS='ilvara nyra lumi rhea oren tali'.split(); SRC=f'{here}/anim'; CREAM=np.array([228,205,186],np.float32)
ONLY=os.environ.get('ONLY','').split() or None
HF=1200; WF=720   # the figure, in pixels. All positions in the game are on a sheet of 600 x 1000
frames=lambda p:[np.array(f.convert('RGBA')).astype(np.float32) for f in ImageSequence.Iterator(Image.open(p))]
def size(f,w,h):   # premultiplied resize
    f=f.copy(); f[...,:3]*=f[...,3:]/255; r=np.stack([np.array(Image.fromarray(f[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)],-1); a=np.clip(r[...,3:],0,255); r[...,:3]=np.clip(r[...,:3]*255/np.maximum(a,1),0,255); r[...,3:]=a; return r
def put(path,f,q=84): Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(path,quality=q,method=6); print(os.path.basename(path),f.shape,os.path.getsize(path)//1024,'KB')
def banner(n):
    a=np.array(Image.open(f'{here}/anime/full-{n}.webp').convert('RGB')).astype(np.float32)
    if n in('rhea','oren','tali'): m=a.mean(-1,keepdims=True); a=np.clip(m+(a-m)*(1+.3*np.clip((m-40)/40,0,1)),0,255)
    return a
def figure(n):   # the background is a smooth dark grey, and a light line runs round the figure
    a=banner(n); lo=a.min(-1); hi=a.max(-1); m=a.mean(-1); s=N.gaussian_filter(m,1.5); rough=np.sqrt(np.maximum(N.gaussian_filter(m*m,2)-N.gaussian_filter(m,2)**2,0))
    bg=(s>24)&(s<84)&(hi-lo<24)&(a[...,2]>=a[...,0]-2)&(rough<5); l,k=N.label(bg); z=np.bincount(l.ravel()); edge=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}
    big=[i for i in range(1,k+1) if i in edge and z[i]>500]; hole=[i for i in range(1,k+1) if i not in edge and z[i]>380 and rough[l==i].mean()<2.2]; print(n,'holes',[(int(z[i]),[int(v) for v in N.center_of_mass(l==i)][::-1]) for i in hole])
    out=np.isin(l,big+hole); out=N.binary_dilation(out,iterations=3)&(m<150); l2,k2=N.label(~out); z=np.bincount(l2.ravel()); z[0]=0; fig=np.isin(l2,[i for i in range(1,k2+1) if z[i]>1500])
    al=np.clip(N.gaussian_filter(fig.astype(np.float32),1.1)*2.2-.75,0,1); return np.dstack([a,al*255])
def bleed(f):   # colour under the clear parts, so that no dark fringe appears
    al=f[...,3]>200; i=N.distance_transform_edt(~al,return_distances=False,return_indices=True); f=f.copy(); f[...,:3]=np.where(al[...,None],f[...,:3],f[i[0],i[1],:3]); return f
FACE=dict(ilvara=(362,140),lumi=(345,210),rhea=(332,120),oren=(290,110),tali=(328,140))
def lids(n):   # what differs between open and closed eyes, with soft edges
    if n not in FACE: return None
    F=[f[...,:3] for f in frames(f'{SRC}/blink-{n}.gif')]; x,y=FACE[n]; k=WF/600; s=round(320/1.92*k); d=N.gaussian_filter(np.abs(F[2]-F[0]).max(-1),5); d[:150]=0; d[450:]=0; d[:,:120]=0; d[:,520:]=0; m=d>18; l,c=N.label(N.binary_dilation(m,iterations=10)); z=np.bincount(l.ravel()); z[0]=0; m=np.isin(l,[i for i in range(1,c+1) if z[i]>.25*z.max()]); al=np.clip(N.gaussian_filter(N.binary_dilation(m,iterations=4).astype(np.float32),7)*1.6-.2,0,1)*255
    ys,xs=np.where(al>3); b=[xs.min(),ys.min(),xs.max()+1,ys.max()+1]; q=s/640; x0=x*k-s/2; y0=y*k-s/2; ref=np.array(Image.fromarray(banner(n).astype(np.uint8)).crop((int(x*1.92)-160,int(y*1.92)-160,int(x*1.92)+160,int(y*1.92)+160)).resize((640,640),Image.LANCZOS)).astype(np.float32)
    skin=(al>200); R=[]
    for f in F[1:]: g=f+(ref[skin]-F[0][skin]).mean(0); R.append(np.dstack([g,al])[b[1]:b[3],b[0]:b[2]])
    w=round((b[2]-b[0])*q); h=round((b[3]-b[1])*q); return[size(r,w,h) for r in R],[round((x0+b[0]*q)/k,1),round((y0+b[1]*q)/k,1),round(w/k,1),round(h/k,1)],w,h
DATA={}; J=f'{here}/anim/data.json'
if os.path.exists(J): DATA=json.load(open(J))
def jade(f,k):   # Tali's green lies on the edge between olive and green in the palette of the menus: drawing and painting are both set down on the green side
    g=np.clip((f[...,1]-np.maximum(f[...,0],f[...,2])-1)/9,0,1)[...,None]; f[...,:3]=np.clip(f[...,:3]*(1+g*np.array(k)),0,255); return f
def live():
    for n in ONLY or IDS:
        f=size(bleed(figure(n)),WF,HF); f=jade(f.astype(np.float32),[-.24,0,-.03]) if n=='tali' else f; L=lids(n); S=np.zeros((HF+112,WF,4),np.float32); S[:HF]=f; e=None
        if L: (a,b),e,w,h=L; assert h<=108 and w<WF//2,(w,h); S[HF+2:HF+2+h,2:2+w]=a; S[HF+2:HF+2+h,WF//2+2:WF//2+2+w]=b; e+=[w,h]
        put(f'{OUT}/live-{n}.webp',S,85); DATA.setdefault(n,{})['eye']=e
def rim(f):   # the light line round the figure, as on the banner
    d=N.distance_transform_edt(f[...,3]<128); g=np.clip(2.6-d,0,1); a=f[...,3:]/255; r=f.copy(); r[...,:3]=f[...,:3]*a+CREAM*(1-a); r[...,3]=np.maximum(f[...,3],g*255); return r
MATCH={'tali':0}   # how far the colours of the frames are pulled towards the banner
TURNED={'oren':[4]}   # frames shown mirrored: the drawing arm comes down on the other side
def intro():
    for n in ONLY or IDS:
        F=frames(f'{SRC}/intro-{n}.gif')
        if n=='lumi': F[0]=np.array(Image.open(f'{SRC}/intro-lumi-first.webp').convert('RGBA')).astype(np.float32)
        fig=size(figure(n),600,1000); A=fig[...,3]>128; E=F[-1]; ys,xs=np.where(E[...,3]>128); Y,X=np.where(A); best=None
        k0=(Y.max()-Y.min())/(ys.max()-ys.min())
        def fit(k,dx,dy): # share of overlap when the last frame lies on the figure
            i=((Y-dy)/k).astype(int); j=((X-dx)/k).astype(int); ok=(i>=0)&(j>=0)&(i<E.shape[0])&(j<E.shape[1]); hit=(E[i[ok],j[ok],3]>128).sum(); return hit/(len(Y)+(E[...,3]>128).sum()*k*k-hit)
        for st in(24,10,4,2): # coarse to fine
            c=best or (0,k0,X.mean()-xs.mean()*k0,Y.mean()-ys.mean()*k0)
            for k in np.linspace(c[1]*(1-st/250),c[1]*(1+st/250),5):
                for dx in(-st,0,st):
                    for dy in(-st,0,st):
                        q=fit(k,c[2]+dx-(k-c[1])*xs.mean(),c[3]+dy-(k-c[1])*ys.mean())
                        if best is None or q>best[0]: best=(q,k,c[2]+dx-(k-c[1])*xs.mean(),c[3]+dy-(k-c[1])*ys.mean())
        q,k,dx,dy=best; print(n,'overlap %.3f scale %.3f'%(q,k)); src=fig[A][:,:3]; dst=E[E[...,3]>128][:,:3]
        T=[np.interp(np.arange(256),np.percentile(dst[:,c],np.arange(0,101,4)),np.percentile(src[:,c],np.arange(0,101,4))) for c in range(3)] # same colours as the banner
        z=1.0; P=[]
        for i,f in enumerate(F):
            for c in range(3): f[...,c]=(1-MATCH.get(n,.75))*f[...,c]+MATCH.get(n,.75)*T[c][np.clip(f[...,c],0,255).astype(int)]
            if n=='tali': f=jade(f,[-.24,.19,.08])
            l,c=N.label(f[...,3]>100); s=np.bincount(l.ravel()); s[0]=0; f[...,3]*=np.isin(l,[j for j in range(1,c+1) if s[j]>150])
            f=np.pad(f,((6,6),(6,6),(0,0))); x0,y0=dx-6*k,dy-6*k
            if i in TURNED.get(n,[]): f=f[:,::-1]; b=np.where(f[...,3]>128); x0=dx-6*k; foot=lambda q:np.where(q[-120:,:,3]>128)[1].mean(); x0+=(foot(np.pad(F[i],((6,6),(6,6),(0,0))))-foot(f))*k
            f=rim(bleed(f)); ys2,xs2=np.where(f[...,3]>8); b=(xs2.min(),ys2.min(),xs2.max()+1,ys2.max()+1); P.append((f[b[1]:b[3],b[0]:b[2]],round(x0+b[0]*k,1),round(y0+b[1]*k,1)))
        W=max(p[0].shape[1] for p in P); x=y=row=0; box=[]; S=np.zeros((4000,2040,4),np.float32)
        for f,ox,oy in P:
            h,w=f.shape[:2]
            if x+w>2040: x=0; y+=row+2; row=0
            S[y:y+h,x:x+w]=f; box.append([x,y,w,h,ox,oy]); x+=w+2; row=max(row,h)
        put(f'{OUT}/intro-{n}.webp',S[:y+row],68); DATA.setdefault(n,{}).update(k=round(k,4),f=box)
# Strokes that sway: (x,y,weight),(x,y,weight),...,radius. Strokes that stay stiff: the same without weights. lift: from here down to there the breath fades out. head: centre and size.
W=dict(
 ilvara=dict(lift=(300,430),head=(362,120,86),sway=[[(265,235,.1),(110,330,.7),(45,520,1),70],[(300,150,0),(235,200,.4),35],[(405,140,0),(415,235,.35),26],[(225,500,0),(150,700,.7),(80,860,1),95],[(455,500,0),(500,700,.7),(530,850,1),65]],stiff=[[(255,460),(225,740),(210,960),48],[(395,460),(410,740),(440,960),48],[(362,150),62],[(120,215),(240,240),45]]),
 nyra=dict(lift=(320,470),head=(330,135,86),sway=[[(180,180,.2),(95,330,.7),(45,490,1),48],[(270,110,0),(120,170,.6),50],[(230,330,0),(130,480,.6),(80,600,1),62],[(445,300,0),(530,430,.6),(540,600,1),55],[(240,540,0),(130,700,1),85],[(420,560,0),(455,720,.9),60],[(345,430,.1),(355,590,.5),38]],stiff=[[(325,165),60],[(355,265),(420,250),44],[(290,740),(295,950),44]]),
 lumi=dict(lift=(330,480),head=(345,170,120),sway=[[(230,60,0),(140,60,.6),(118,175,1),34],[(200,260,.1),(75,360,.8),(40,490,1),72],[(420,240,.1),(540,330,.8),(555,480,1),60],[(230,520,0),(130,690,.7),(110,830,1),95],[(480,540,.1),(515,590,.5),40]],stiff=[[(345,205),66],[(100,240),45],[(420,240),40],[(400,420),(500,740),46],[(370,500),(310,930),46]]),
 rhea=dict(lift=(250,400),head=(330,110,80),sway=[[(280,205,0),(160,290,.7),(55,340,1),62],[(230,290,.2),(130,390,1),40],[(260,80,.1),(228,150,.7),34],[(250,440,0),(245,470,.35),40]],stiff=[[(340,125),44],[(390,85),(460,170),50],[(200,360),(185,540),40]]),
 oren=dict(lift=(260,440),head=(280,95,84),sway=[[(280,470,0),(170,690,.8),95],[(300,470,0),(300,690,.6),70],[(330,470,0),(415,690,.8),70],[(365,395,.1),(385,490,.8),26]],stiff=[[(285,110),70],[(400,120),(450,290),52],[(170,430),(240,410),45]]),
 tali=dict(lift=(260,390),head=(320,120,84),sway=[[(245,95,.1),(225,160,.9),28],[(190,410,0),(95,520,.6),(70,640,1),42],[(400,440,0),(440,540,.8),(420,640,1),36],[(270,500,0),(200,650,.5),(130,735,1),80],[(380,520,0),(400,735,.7),60],[(220,400,.1),(240,470,.6),34],[(375,390,.1),(400,430,.3),20]],stiff=[[(328,145),58],[(300,385),46],[(425,390),36],[(275,830),(275,960),40]]))
def weights():
    w,h=90,150; g=np.mgrid[0:h,0:w].astype(np.float32); Y=(g[0]+.5)*1000/h; X=(g[1]+.5)*600/w; M=[]; smooth=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    def stroke(P,r):   # nearest place on the line, its weight, and how close it is
        best=np.full_like(X,1e9); W0=np.zeros_like(X)
        for a,b in zip(P,P[1:] or P): dx,dy=b[0]-a[0],b[1]-a[1]; t=np.clip(((X-a[0])*dx+(Y-a[1])*dy)/max(1,dx*dx+dy*dy),0,1); d=np.hypot(X-a[0]-t*dx,Y-a[1]-t*dy); n=d<best; best=np.where(n,d,best); W0=np.where(n,(a[2]+(b[2]-a[2])*t) if len(a)>2 else 1,W0)
        return W0*smooth(1.75-best/r)
    for n in IDS:
        q=W[n]; lift=1-smooth((Y-q['lift'][0])/(q['lift'][1]-q['lift'][0])); hx,hy,hr=q['head']; head=smooth((1.7-np.hypot(X-hx,(Y-hy)*.85)/hr)/.7)*(1-smooth((Y-hy-hr*.9)/60)); s=np.zeros_like(X); k=np.zeros_like(X)
        for p in q['sway']: s=np.maximum(s,stroke(p[:-1],p[-1]))
        for p in q['stiff']: k=np.maximum(k,smooth(stroke(p[:-1],p[-1])*1.0))
        s=N.gaussian_filter(s*(1-k),2.2); M.append(np.dstack([N.gaussian_filter(lift,1),N.gaussian_filter(head,1.2),s])*255)
    Image.fromarray(np.concatenate(M,1).astype(np.uint8)).save(f'{OUT}/live-weights.png',optimize=True); print('weights',os.path.getsize(f'{OUT}/live-weights.png')//1024,'KB')
# The small figures. Frames: 0 reference, 1 2 turning, 3 4 hit, 5 6 7 8 falling, 9 10 skill, 11 12 ultimate. Sheet: PU pixels per puppet unit
PU=3; GROUND={1,2,3,5,7,8}
def moves():
    from build import ink
    P=[]
    for n in IDS:
        F=frames(f'{SRC}/moves-{n}.gif'); H=68.7 # puppet units from feet to top of the reference picture are measured below
        ref=np.array(Image.open(f'{SRC}/puppet-{n}.webp').convert('RGBA')); ys,_=np.where(ref[...,3]>128); H=(ys.max()-ys.min())/9.9; k=None
        for i,f in enumerate(F):
            if (f[...,3]>200).mean()>.7: # painted on white
                small,c=N.label(f[...,:3].min(-1)>226); z=np.bincount(small.ravel()); dk=np.where(f[...,:3].max(-1)<90); y0,y1,x0,x1=dk[0].min(),dk[0].max(),dk[1].min(),dk[1].max(); W0=np.zeros(small.shape,bool)
                big=[j for j in range(1,c+1) if 50<z[j]<900]
                for j,(cy,cx) in zip(big,N.center_of_mass(small>0,small,big) if big else []): # the gap between the tip of the hat and its brim
                    if i in(0,1,2,3,4,9,10,11,12) and cy<y0+(y1-y0)*.32 and cx<x0+(x1-x0)*(.3 if i==11 else .45) and not(i==11 and cy>y0+(y1-y0)*.16 and cx<x0+(x1-x0)*.2): W0|=small==j
                W0=N.binary_dilation(W0,iterations=2); w=(f[...,:3].min(-1)>168)&(f[...,:3].max(-1)-f[...,:3].min(-1)<26); w[:9]=w[-9:]=True; w[:,:9]=w[:,-9:]=True; l,c=N.label(w); out=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}; al=1-N.binary_dilation(np.isin(l,list(out))|W0,iterations=1).astype(np.float32); f[...,3]=np.clip(N.gaussian_filter(al,.8)*2-1,0,1)*255
            f[:9,:,3]=f[-9:,:,3]=0; f[:,:9,3]=f[:,-9:,3]=0
            if n in('rhea','oren','tali'): c3=f[...,:3]; g=c3.mean(-1,keepdims=True); f[...,:3]=np.clip(g+(c3-g)*1.3,0,255) # as in build.py
            l,c=N.label(f[...,3]>110); s=np.bincount(l.ravel()); s[0]=0; f[...,3]*=np.isin(l,[j for j in range(1,c+1) if s[j]>.03*s.max()]); ys,xs=np.where(f[...,3]>128)
            if i==0: k=H/(ys.max()-ys.min()); print(n,'units per pixel %.4f'%k); continue
            f=np.pad(f,((12,12),(12,12),(0,0))); f=ink(bleed(f).astype(np.uint8),.3/k); f[...,:3]*=1; w,h=round(f.shape[1]*k*PU),round(f.shape[0]*k*PU); g=np.stack([np.array(Image.fromarray(f[...,c]).resize((w,h),Image.LANCZOS)) for c in range(4)],-1); ys,xs=np.where(g[...,3]>20); m=g[...,3]>128; cy,cx=N.center_of_mass(m); y0,x0=ys.min(),xs.min(); g=g[y0:ys.max()+1,x0:xs.max()+1]; my=np.where(m)[0].max(); P.append((n,i,g,cx-x0,(my if i in GROUND else cy)-y0))
    P.sort(key=lambda p:-p[2].shape[0]); x=y=4; row=0; S=np.zeros((4000,2012,4),np.float32); B={n:[None]*13 for n in IDS}
    for n,i,g,ax,ay in P:
        h,w=g.shape[:2]
        if x+w>2006: x=4; y+=row+6; row=0
        S[y:y+h,x:x+w]=g; B[n][i]=[x,y,x+w,y+h,round(x+ax),round(y+ay)]; x+=w+6; row=max(row,h)
    p=f'{OUT}/anime-moves.webp'; T=S[:y+row+4]; al=np.clip(T[...,3:],0,255); T=np.concatenate([np.clip(T[...,:3]*255/np.maximum(al,1),0,255),al],-1); Image.fromarray(T.astype(np.uint8)).save(p,quality=72,method=4); print('moves',y+row,os.path.getsize(p)//1024,'KB'); DATA['moves']=B
if __name__=='__main__':
    WHAT=sys.argv[1:] or ['live','intro','weights','moves']; DONE={'eye' if q=='live' else q for q in WHAT}
    for q in WHAT: globals()[q]()
    was=json.load(open(J)) if os.path.exists(J) else {}   # two runs side by side do not undo each other
    for n in IDS:
        o=was.get(n,{}); o.update({k:v for k,v in DATA.get(n,{}).items() if ('eye' if k=='eye' else 'intro') in DONE}); was[n]=o
    if 'moves' in DONE: was['moves']=DATA['moves']
    DATA=was; json.dump(DATA,open(J,'w')); M=DATA.get('moves',{}); js=lambda o:json.dumps(o,separators=(',',':'))
    open(f'{here}/../prototype/portraitdata.js','w').write('// Written by art-source/anim.py: where the pictures of the living portraits (LIVE) and of the drawn movement (MOVES) lie on their sheets.\n// eye: [x,y,w,h on the 600 x 1000 figure, w,h in pixels]. k: size of a frame pixel on the figure. f: frames [x,y,w,h, where on the figure x,y]. MOVES: [box, point that stands on the ground or is the middle of the body]\nconst LIVE={\n'+',\n'.join(f' {n}:{js(DATA[n])}' for n in IDS if n in DATA)+' };\nconst MOVES={\n'+',\n'.join(f' {n}:{js(M[n])}' for n in IDS if n in M)+' };\n')
