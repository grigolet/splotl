"""Cuts the three frames out of b.png into one strip (damage, support, empty), prototype/img/coreframe.webp. All in the same scale, each in the middle of its square."""
from pathlib import Path; from PIL import Image; import numpy as np
D=Path(__file__).parent; T=D.parents[1]; a=np.asarray(Image.open(D/'b.png').convert('RGB')).astype(float); H,W=a.shape[:2]
k=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1])/200,0,1); k[k<.12]=0; al=1-k; c=np.clip((a-k[...,None]*np.array([255,0,255]))/np.maximum(al,.05)[...,None],0,255); im=Image.fromarray(np.dstack([c,al*255]).astype('uint8'))
P=[im.crop((W*i//3,0,W*(i+1)//3,H)) for i in range(3)]; P=[q.crop(q.getchannel('A').point(lambda v:255*(v>40)).getbbox()) for q in P]; m=max(max(q.size) for q in P); o=Image.new('RGBA',(3*192,192))
for i,q in enumerate(P): s=188/m; q=q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS); o.paste(q,(i*192+(192-q.width)//2,(192-q.height)//2))
o.save(T/'prototype/img/coreframe.webp',quality=90,method=6); print(o.size,m,[q.size for q in P])
