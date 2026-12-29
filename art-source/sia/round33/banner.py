# the approved big pictures on the smooth dark ground of the hero page, with the light line round the figure
import numpy as np,os
from PIL import Image
from scipy import ndimage as N
S=os.environ['S']; R='/home/grigolet/.t3/projects/game-ideas/art-source/anime/'
for src,out in(('c1-crimson','full-ilvara'),('c2-emerald','full-ilvara-emerald')):
    a=np.array(Image.open(f'{S}/sia/{src}.png').convert('RGB')).astype(np.float32); bg=np.median(np.r_[a[:20].reshape(-1,3),a[:,:12].reshape(-1,3)],0); print(src,bg)
    d=np.abs(a-bg).max(-1); s=a.max(-1)-a.min(-1); m=(N.gaussian_filter(d,1)<13)&(s<14); l,k=N.label(m); z=np.bincount(l.ravel()); edge=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}
    var=N.generic_filter if 0 else None; hole=[i for i in range(1,k+1) if i not in edge and z[i]>260 and not(N.center_of_mass(l==i)[0]>1350 and 560<N.center_of_mass(l==i)[1]<780)]; print('holes',[(int(z[i]),[int(v) for v in N.center_of_mass(l==i)][::-1]) for i in hole])
    g=np.isin(l,[i for i in edge if z[i]>500]+hole); g=N.binary_dilation(g,iterations=2)&(d<40); fig=~g; l2,k2=N.label(fig); z2=np.bincount(l2.ravel()); fig=np.isin(l2,[i for i in range(1,k2+1) if z2[i]>1500])
    al=np.clip(N.gaussian_filter(fig.astype(np.float32),1)*2-.6,0,1); f=np.dstack([a*al[...,None],al*255]); w,h=1130,round(1920*1130/1280); f=np.stack([np.array(Image.fromarray(f[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)],-1)
    F=np.zeros((1920,1152,4),np.float32); y0=1920-h-70; F[y0:y0+h,11:11+w]=f; A=np.clip(F[...,3:]/255,0,1); dist=N.distance_transform_edt(A[...,0]<.5); line=np.clip(3.2-dist,0,1)[...,None]
    yy,xx=np.mgrid[0:1920,0:1152]; v=np.exp(-(((xx-576)/520)**2+((yy-760)/900)**2)); G=np.stack([31+20*v,33+20*v,40+21*v],-1)
    o=G*(1-line)+np.array([228,205,186])*line; o=o*(1-A)+F[...,:3]; im=Image.fromarray(np.clip(o,0,255).astype(np.uint8)); im.save(R+out+'.webp',quality=93,method=5); im.save(out+'.png')
