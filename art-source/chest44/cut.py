"""Cuts the chest (closed, open) and the padlock out of a.png into one strip, prototype/img/chest.webp."""
from pathlib import Path; from PIL import Image; import numpy as np
D=Path(__file__).parent; T=D.parents[1]; a=np.asarray(Image.open(D/'a.png').convert('RGB')).astype(float); H,W=a.shape[:2]
k=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1])/200,0,1); k[k<.12]=0; al=1-k; c=a-k[...,None]*np.array([255,0,255]); c=np.clip(c/np.maximum(al,.05)[...,None],0,255); im=Image.fromarray(np.dstack([c,al*255]).astype('uint8'))
def box(x0,y0,x1,y1):
    q=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))); return q.crop(q.getchannel('A').point(lambda v:255*(v>40)).getbbox())
p=[box(0,0,.5,.54),box(.5,0,1,.54),box(.35,.54,.65,1)]; s=640/p[0].width; p=[q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS) for q in p]
w=sum(q.width+8 for q in p); o=Image.new('RGBA',(w,max(q.height for q in p))); x=0; L=[]
for q in p: o.paste(q,(x,0)); L.append([x,0,*q.size]); x+=q.width+8
o.save(T/'prototype/img/chest.webp',quality=88,method=6); print(o.size,L)
