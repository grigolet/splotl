"""Round 37. Cuts the painted frames (ui1.png), the boards of the harbour (signs1.png) and the logo (logo1.png) out of their magenta ground, and puts the toned arms and legs (rhea1.png) into the part sheet of Rhea. Run: python art-source/ui37/cut.py [rhea], then build.py anime/rhea"""
import sys,numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as N
H=Path(__file__).resolve().parent; OUT=H.parents[1]/'prototype/img'
def key(p):
    a=np.array(Image.open(p).convert('RGB')).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g   # how magenta
    al=np.clip(1-(m-60)/150,0,1); bg=al<.02; al[N.binary_erosion(bg,iterations=1)]=0
    k=np.clip(np.minimum(r,b)-g,0,None)*(al<.999)*.0; edge=(al>0)&(al<1); f=a.copy(); f[edge]=np.clip((a[edge]-(1-al[edge][:,None])*np.array([255,0,255]))/np.maximum(al[edge][:,None],.05),0,255)
    # what is left of the violet glow at the rim goes to ink
    near=N.binary_dilation(bg,iterations=3)&(al>0); v=np.minimum(f[...,0],f[...,2])-f[...,1]; bad=near&(v>25); f[bad]=f[bad]*.0+np.array([18,14,26]); return np.dstack([f,al*255]).clip(0,255).astype(np.uint8)
def boxes(q,least=9000):
    l,n=N.label(N.binary_dilation(q[...,3]>40,iterations=9)); return [s for s in N.find_objects(l) if (q[s][...,3]>40).sum()>least]
def tight(c): y,x=np.where(c[...,3]>40); return c[y.min():y.max()+1,x.min():x.max()+1]
def small(c,s):
    f=c.astype(np.float32); f[...,:3]*=f[...,3:]/255; h,w=round(c.shape[0]*s),round(c.shape[1]*s); o=np.dstack([np.array(Image.fromarray(f[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]); o[...,:3]/=np.maximum(o[...,3:]/255,.004); o=o.clip(0,255).astype(np.uint8); return o
if __name__=='__main__':
    q=key(H/'ui1.png'); B=sorted(boxes(q),key=lambda s:(round((s[0].start+s[0].stop)/2/384-.5),s[1].start)); names='main plain on panel item locked square round label paper bar tab'.split(); assert len(B)==12,len(B)
    for n,s in zip(names,B):
        c=tight(q[s]); c=small(c,.32); Image.fromarray(c).save(OUT/f'ui-{n}.png',optimize=True); print(n,c.shape)
    c=np.array(Image.open(OUT/'ui-main.png')); red=(c[...,0]>c[...,1].astype(int)*2.2); d=c.copy(); d[...,0]=np.where(red,c[...,0]*.17,c[...,0]); d[...,1]=np.where(red,c[...,0]*.62,c[...,1]); d[...,2]=np.where(red,c[...,0]*.36,c[...,2]); Image.fromarray(d).save(OUT/'ui-buy.png',optimize=True)   # the green one, for buying
    q=key(H/'signs1.png'); B=sorted(boxes(q,30000),key=lambda s:(s[0].start//384,s[1].start)); names='expedition challenge story heroes shop versus training'.split(); assert len(B)==7,len(B)
    for n,s in zip(names,B): c=small(tight(q[s]),.5); Image.fromarray(c).save(OUT/f'sign-{n}.webp',quality=90,method=6); print(n,c.shape)
    q=key(H/'logo1.png'); y,x=np.where(q[...,3]>40); c=q[y.min():y.max()+1,x.min():x.max()+1]; c=small(c,.6); Image.fromarray(c).save(OUT/'logo.webp',quality=92,method=6); print('logo',c.shape)
    if 'rhea' not in sys.argv: sys.exit()
    # Rhea: only the bare limbs come from the new sheet
    old=np.array(Image.open(H.parent/'anime/rhea.webp').convert('RGBA')); new=np.array(Image.open(H/'rhea1.png').convert('RGB').resize((2560,1440),Image.LANCZOS)); w=new.min(-1)>236; l,n=N.label(w); out=np.isin(l,[i for i,s in enumerate(N.find_objects(l),1) if (l[s]==i).sum()>60000]); al=(~out)
    dark=new.max(-1); soft=N.uniform_filter(al.astype(np.float32),3)
    for x0,x1,y0,y1 in ((1080,1520,100,720),(1536,2010,100,720),(60,460,780,1420),(560,960,780,1420)):
        a=al[y0:y1,x0:x1]; L,k=N.label(a); sz=N.sum(a,L,range(1,k+1)); a=L==1+int(np.argmax(sz)); f=N.uniform_filter(a.astype(np.float32),3); c=new[y0:y1,x0:x1].copy(); rim=(f<1)&(f>0); c[rim]=np.minimum(c[rim],40); old[y0:y1,x0:x1]=np.dstack([c,(f*255).astype(np.uint8)])
    Image.fromarray(old).save(H.parent/'anime/rhea.webp',lossless=True,method=4)
