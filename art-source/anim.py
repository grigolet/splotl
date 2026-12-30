# Living portraits and drawn movement. Reads anim/*.gif (made by the image model, prompts next to them) and the banners, writes
#  prototype/img/live-<id>.webp    the banner figure cut out of its background, below it the two eyelid patches
#  prototype/img/live-weights.png  how much every place of a figure moves: red = lifts with the breath, green = head, blue = sways like cloth
#  prototype/img/anime-moves.webp  the small figures: turning, hit, falling, casting in the air
#  prototype/portraitdata.js       where everything is
# anim.py [live] [weights] [moves]   without arguments: everything
import numpy as np, os, sys, json
from PIL import Image, ImageSequence
from scipy import ndimage as N
from build import here, save
OUT=f'{here}/../prototype/img'; IDS='ilvara nyra lumi rhea oren tali casimir aurel vesna'.split(); FIGS=IDS+['ilvara-emerald'];   # a second dress has its own banner, eyelids and weights, but no small figure (skins.js dyes that one)
SRC=f'{here}/anim'; CREAM=np.array([228,205,186],np.float32)
ONLY=os.environ.get('ONLY','').split() or None
HF=1200; WF=720   # the figure, in pixels. All positions in the game are on a sheet of 600 x 1000
frames=lambda p:[np.array(f.convert('RGBA')).astype(np.float32) for f in ImageSequence.Iterator(Image.open(p))]
def size(f,w,h):   # premultiplied resize
    f=f.copy(); f[...,:3]*=f[...,3:]/255; r=np.stack([np.array(Image.fromarray(f[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)],-1); a=np.clip(r[...,3:],0,255); r[...,:3]=np.clip(r[...,:3]*255/np.maximum(a,1),0,255); r[...,3:]=a; return r
def put(path,f,q=84): Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(path,quality=q,method=6); print(os.path.basename(path),f.shape,os.path.getsize(path)//1024,'KB')
def banner(n):
    a=np.array(Image.open(f'{here}/anime/full-{n}.webp').convert('RGB')).astype(np.float32)
    return a
HOLE={'rhea':5000,'vesna':3000}   # smaller places of the colour of the ground are folds of the clothes
def figure(n):   # the background is a smooth dark grey, and a light line runs round the figure
    a=banner(n); lo=a.min(-1); hi=a.max(-1); m=a.mean(-1); s=N.gaussian_filter(m,1.5); rough=np.sqrt(np.maximum(N.gaussian_filter(m*m,2)-N.gaussian_filter(m,2)**2,0))
    bg=(s>24)&(s<84)&(hi-lo<24)&(a[...,2]>=a[...,0]-2)&(rough<5); l,k=N.label(bg); z=np.bincount(l.ravel()); edge=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}
    big=[i for i in range(1,k+1) if i in edge and z[i]>500]; hole=[i for i in range(1,k+1) if i not in edge and z[i]>HOLE.get(n,380) and rough[l==i].mean()<2.2]; print(n,'holes',[(int(z[i]),[int(v) for v in N.center_of_mass(l==i)][::-1]) for i in hole])
    out=np.isin(l,big+hole); out=N.binary_dilation(out,iterations=3)&(m<150); l2,k2=N.label(~out); z=np.bincount(l2.ravel()); z[0]=0; fig=np.isin(l2,[i for i in range(1,k2+1) if z[i]>1500])
    al=np.clip(N.gaussian_filter(fig.astype(np.float32),1.1)*2.2-.75,0,1); return np.dstack([a,al*255])
def bleed(f):   # colour under the clear parts, so that no dark fringe appears
    al=f[...,3]>200; i=N.distance_transform_edt(~al,return_distances=False,return_indices=True); f=f.copy(); f[...,:3]=np.where(al[...,None],f[...,:3],f[i[0],i[1],:3]); return f
FACE=dict(
 ilvara=(330,182),lumi=(262,306),oren=(312,202),casimir=(344,142),tali=(312,182),rhea=(312,182),nyra=(330,244),vesna=(318,192),**{'ilvara-emerald':(322,180)})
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
    for n in ONLY or FIGS:
        f=size(bleed(figure(n)),WF,HF); f=jade(f.astype(np.float32),[-.24,0,-.03]) if n=='tali' else f; L=lids(n); S=np.zeros((HF+112,WF,4),np.float32); S[:HF]=f; e=None
        if L: (a,b),e,w,h=L; assert h<=108 and w<WF//2,(w,h); S[HF+2:HF+2+h,2:2+w]=a; S[HF+2:HF+2+h,WF//2+2:WF//2+2+w]=b; e+=[w,h]
        put(f'{OUT}/live-{n}.webp',S,85); DATA.setdefault(n,{})['eye']=e
def rim(f):   # the light line round the figure, as on the banner
    d=N.distance_transform_edt(f[...,3]<128); g=np.clip(2.6-d,0,1); a=f[...,3:]/255; r=f.copy(); r[...,:3]=f[...,:3]*a+CREAM*(1-a); r[...,3]=np.maximum(f[...,3],g*255); return r
MATCH={}   # how far the colours of the frames are pulled towards the banner
TURNED={}   # frames shown mirrored: the drawing arm comes down on the other side
# Strokes that sway: (x,y,weight),(x,y,weight),...,radius. Strokes that stay stiff: the same without weights. lift: from here down to there the breath fades out. head: centre and size.
W=dict(
 ilvara=dict(lift=(300,430),head=(325,165,90),sway=[[(270,205,0),(150,310,.6),(60,470,1),62],[(255,330,0),(110,470,.8),(60,560,1),50],[(385,215,0),(440,330,.6),(500,570,1),46],[(150,440,.1),(120,620,.8),(50,790,1),62],[(500,440,.1),(470,560,.6),(570,740,1),60],[(230,560,0),(150,790,.7),(60,930,1),80],[(430,640,0),(480,800,.7),(550,930,1),70]],stiff=[[(328,168),58],[(335,280),(345,390),62],[(100,410),46],[(525,405),46],[(300,620),(300,780),(345,950),40]]),
 **{'ilvara-emerald':dict(lift=(300,430),head=(318,165,90),sway=[[(262,205,0),(150,310,.6),(60,470,1),62],[(250,330,0),(110,470,.8),(60,560,1),50],[(395,260,0),(470,400,.5),(530,540,1),46],[(140,440,.1),(110,620,.8),(50,790,1),62],[(480,300,.2),(530,420,.6),(560,700,1),60],[(230,560,0),(140,760,.7),(50,870,1),80],[(430,640,0),(500,800,.7),(560,880,1),70]],stiff=[[(320,168),58],[(330,280),(338,390),62],[(120,425),46],[(400,300),(410,220),(370,135),46],[(310,620),(300,780),(335,950),40]])},
 nyra=dict(lift=(420,560),head=(340,200,74),sway=[[(270,210,.1),(210,240,.7),40],[(260,270,.2),(130,320,.6),(70,470,.9),(60,590,1),56],[(200,360,.1),(180,470,.8),44],[(400,360,.1),(440,470,.7),40],[(250,480,0),(180,650,.6),(125,860,1),50],[(400,480,0),(450,650,.6),(460,870,1),50],[(330,460,0),(365,600,.5),50]],stiff=[[(340,205),50],[(245,280),40],[(350,280),(350,400),56],[(320,110),(210,150),(440,150),30],[(240,700),(230,900),40],[(350,700),(360,890),40]]),
 lumi=dict(lift=(420,570),head=(265,290,100),sway=[[(190,190,0),(110,180,.7),44],[(150,270,.2),(85,300,.9),(80,350,1),34],[(200,330,.1),(75,450,.8),(60,560,1),(130,690,1),70],[(350,400,.1),(400,470,.8),(400,560,1),46],[(400,130,.35),(450,230,.6),(430,330,.4),70],[(230,600,0),(180,760,.9),80],[(400,600,0),(480,690,1),60]],stiff=[[(268,305),56],[(280,430),(320,560),50],[(100,335),44],[(470,375),46],[(310,560),(300,900),46]]),
 rhea=dict(lift=(380,520),head=(300,170,84),sway=[[(240,160,.1),(150,150,.8),34],[(235,165,.1),(170,210,.7),30],[(265,265,0),(160,360,.6),(90,480,1),80],[(370,180,.1),(385,240,.6),22],[(330,500,0),(230,600,.5),(150,700,1),80],[(240,430,.1),(240,490,.6),40],[(380,560,.1),(385,660,.6),34]],stiff=[[(305,180),50],[(480,240),(480,200),86],[(220,400),36],[(340,700),(350,900),46],[(200,760),(180,920),46]]),
 oren=dict(lift=(420,560),head=(294,190,84),sway=[[(270,560,0),(215,700,.6),50],[(330,560,0),(385,700,.7),50],[(300,560,0),(300,705,.5),60]],stiff=[[(298,190),58],[(330,480),(240,480),40],[(120,520),(500,420),40]]),
 casimir=dict(lift=(330,480),head=(335,130,84),sway=[[(200,330,0),(130,560,.6),(80,850,1),90],[(290,420,0),(200,650,.6),(150,880,1),70],[(440,280,0),(470,360,.8),40],[(330,90,.1),(300,130,.5),26],[(450,170,.8),24],[(500,290,.9),34],[(465,530,.8),40],[(435,640,1),50],[(65,300,.8),24],[(85,420,.9),30],[(200,790,.9),30]],stiff=[[(340,150),54],[(330,300),(330,400),60],[(170,110),(170,260),44],[(330,520),(320,900),48]]),
 aurel=dict(lift=(330,480),head=(250,190,80),sway=[[(210,235,0),(130,310,.6),(110,380,1),50],[(255,90,.15),(400,110,.5),(550,230,.8),(400,310,.4),56],[(190,520,.1),(60,460,.7),(70,400,.8),50],[(330,460,0),(350,580,1),34],[(200,440,.1),(170,500,.6),34]],stiff=[[(262,190),54],[(130,130),(110,240),40],[(480,340),56],[(230,620),(245,900),50],[(420,560),(340,720),50]]),
 vesna=dict(lift=(420,580),head=(320,185,74),sway=[[(370,230,.1),(395,300,.6),(385,380,.8),30],[(180,170,.2),(70,160,.9),56],[(180,160,.2),(290,110,.9),46],[(130,340,.2),(40,280,.7),(40,230,.7),30],[(460,130,.5),30],[(200,480,0),(160,620,.6),(150,690,1),70],[(420,480,0),(430,620,.6),(430,690,1),50],[(385,490,.1),(385,550,.8),26],[(255,480,.1),(255,560,.7),24]],stiff=[[(320,190),50],[(470,190),(490,290),46],[(440,350),44],[(330,300),(330,520),60],[(240,440),30],[(240,700),(220,920),44],[(340,700),(360,920),44]]),
 tali=dict(lift=(330,450),head=(300,170,80),sway=[[(215,190,.1),(160,250,.8),40],[(420,300,.1),(430,350,.6),30],[(230,330,.1),(230,370,.5),30],[(340,110,.1),(500,140,.7),(520,220,.7),34],[(200,320,.1),(110,350,.6),(120,390,.4),34],[(290,480,0),(180,560,.6),(100,570,1),60],[(280,560,0),(180,700,.6),(120,840,1),80],[(370,520,0),(440,660,.6),(500,740,1),70],[(380,640,0),(410,840,1),60],[(400,430,.1),(530,480,.6),(400,540,.4),36]],stiff=[[(310,180),50],[(145,410),40],[(470,170),36],[(320,300),50],[(280,650),(290,900),44]]))
def weights():
    w,h=90,150; g=np.mgrid[0:h,0:w].astype(np.float32); Y=(g[0]+.5)*1000/h; X=(g[1]+.5)*600/w; M=[]; smooth=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    def stroke(P,r):   # nearest place on the line, its weight, and how close it is
        best=np.full_like(X,1e9); W0=np.zeros_like(X)
        for a,b in zip(P,P[1:] or P): dx,dy=b[0]-a[0],b[1]-a[1]; t=np.clip(((X-a[0])*dx+(Y-a[1])*dy)/max(1,dx*dx+dy*dy),0,1); d=np.hypot(X-a[0]-t*dx,Y-a[1]-t*dy); n=d<best; best=np.where(n,d,best); W0=np.where(n,(a[2]+(b[2]-a[2])*t) if len(a)>2 else 1,W0)
        return W0*smooth(1.75-best/r)
    for n in FIGS:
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
    WHAT=sys.argv[1:] or ['live','weights','moves']; DONE={'eye' if q=='live' else q for q in WHAT}
    for q in WHAT: globals()[q]()
    was=json.load(open(J)) if os.path.exists(J) else {}   # two runs side by side do not undo each other
    for n in FIGS:
        o=was.get(n,{}); o.update({k:v for k,v in DATA.get(n,{}).items() if k in DONE}); o.pop('f',None); o.pop('k',None); was[n]=o
    if 'moves' in DONE: was['moves']=DATA['moves']
    DATA=was; json.dump(DATA,open(J,'w')); M=DATA.get('moves',{}); js=lambda o:json.dumps(o,separators=(',',':'))
    open(f'{here}/../prototype/portraitdata.js','w').write('// Written by art-source/anim.py: where the pictures of the living portraits (LIVE) and of the drawn movement (MOVES) lie on their sheets.\n// eye: [x,y,w,h on the 600 x 1000 figure, w,h in pixels]. MOVES: [box, point that stands on the ground or is the middle of the body]\nconst LIVE={\n'+',\n'.join(f' "{n}":{js(DATA[n])}' for n in FIGS if n in DATA)+' };\nconst MOVES={\n'+',\n'.join(f' {n}:{js(M[n])}' for n in IDS if n in M)+' };\n')
