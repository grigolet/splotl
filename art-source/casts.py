# The drawn key poses of the ultimates (anime/cast-*.webp) -> one sheet, prototype/img/anime-casts.webp. Prints the boxes for POSES in cutout.js.
# u: puppet units per pixel of the drawing, so that heads and bodies fit the cut-out figure. at: a point in the drawing (and where it goes, in cutout.js). h: height a little less than drawn. hole: also cut white areas enclosed by the figure.
import numpy as np, os
from PIL import Image
from scipy import ndimage as N
from build import here, ink, save
P=6 # sheet pixels per unit
POSES=dict(ilvara=dict(u=.108,at=(650,985)),nyra=dict(u=.086,at=(740,520)),lumi=dict(u=.084,at=(740,700)),oren=dict(u=.077,at=(770,999)),tali=dict(u=.077,at=(800,970)),casimir=dict(u=.076,at=(760,1016)),aurel=dict(u=.081,at=(800,650)),vesna=dict(u=.082,at=(800,1012)),rhea=dict(u=.08,at=(760,1010)))
def cut(n,q):
    a=np.array(Image.open(f'{here}/anime/cast-{n}.webp').convert('RGBA')).astype(np.float32)
    alpha=a[...,3].copy() if a[...,3].min()<250 else None; w=(a[...,:3].min(-1)>243)&(a[...,3]>200); l,k=N.label(w); out=set() if alpha is not None else set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}
    if q.get('hole'): z=np.bincount(l.ravel()); new={i for i in range(1,k+1) if i not in out and z[i]>600 and a[l==i][:,:3].mean()>252.5}; print(n,'holes',[int(z[i]) for i in new]); out|=new
    al=1-np.isin(l,list(out)).astype(np.float32); al=np.clip(N.gaussian_filter(al,1)*2-1,0,1)
    if alpha is not None: al=np.minimum(al,np.clip((alpha/255-.7)/.25,0,1))
    a[...,3]=al*255; r=np.pad(a,((20,20),(20,20),(0,0))); r=ink(r.astype(np.uint8),.45/q['u']) # the puppet's line is thicker
    k=q['u']*P; v=k*q.get('h',1); h,w=r.shape[:2]; f=np.stack([np.array(Image.fromarray(r[...,i]).resize((round(w*k),round(h*v)),Image.LANCZOS)) for i in range(4)],-1); ys,xs=np.where(f[...,3]>20); y,x=ys.min(),xs.min(); return f[y:ys.max()+1,x:xs.max()+1],((q['at'][0]+20)*k-x,(q['at'][1]+20)*v-y)
x=y=4; row=0; out=[]
for n,q in POSES.items():
    f,(ax,ay)=cut(n,q); h,w=f.shape[:2]
    if x+w>2010: x=4; y+=row+8; row=0
    out.append((n,f,x,y)); print(f"{n}: [[{x},{y},{x+w},{y+h}],{x+ax:.0f},{y+ay:.0f}]"); x+=w+8; row=max(row,h)
S=np.zeros((y+row+4,2012,4),np.float32)
for n,f,x,y in out: S[y:y+f.shape[0],x:x+f.shape[1]]=f
save(S,1,f'{here}/../prototype/img/anime-casts.webp'); print(S.shape)
