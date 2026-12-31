"""Cuts the turret out of a.png: prototype/img/turret.webp. The foot is the bottom edge, the muzzle the left edge."""
from pathlib import Path; from PIL import Image; import numpy as np
D=Path(__file__).parent; T=D.parents[1]; a=np.asarray(Image.open(D/'a.png').convert('RGB')).astype(float)
k=np.clip((a[...,1]-np.maximum(a[...,0],a[...,2]))/200,0,1); k[k<.12]=0; al=1-k; c=np.clip((a-k[...,None]*np.array([0,255,0]))/np.maximum(al,.05)[...,None],0,255); c[...,1]=np.where(al<1,np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])),c[...,1]); im=Image.fromarray(np.dstack([c,al*255]).astype('uint8'))
b=im.getchannel('A').point(lambda v:255*(v>40)).getbbox(); im=im.crop(b); s=420/im.width; im=im.resize((420,round(im.height*s)),Image.LANCZOS); im.save(T/'prototype/img/turret.webp',quality=90,method=6); print(b,im.size)
