"""Cuts the sheets of make.py: figure, helper, face, the wide picture and 7 cards of each partner into prototype/img."""
from pathlib import Path; from PIL import Image, ImageFilter; import numpy as np
from scipy import ndimage as nd
D=Path(__file__).parent; O=D.parents[1]/'prototype/img'
IDS=dict(anselm='restless stepin warm signals lens farlight watch',odile='pledge stamp umbrella interest half toss auction',tobias='spring overtime oiled spare instep patience minute',wren='express sender heavy stamps letters tail round')
for n,ids in IDS.items():
    im=Image.open(D/f'{n}.webp').convert('RGBA'); a=np.asarray(im).copy(); lab,k=nd.label(nd.binary_dilation(a[...,3]>40,iterations=3)); big=sorted(range(1,k+1),key=lambda i:-(lab==i).sum())[:3]; B={}
    for i in big: ys,xs=np.where((lab==i)&(a[...,3]>40)); B[i]=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    fig=min(big,key=lambda i:B[i][0]); r=[i for i in big if i!=fig]; helper=min(r,key=lambda i:B[i][1]); face=[i for i in r if i!=helper][0]
    for i,name,w,h in((helper,'helper-'+n,300,300),(face,n+'-face',256,256)):
        q=a.copy(); q[...,3]=np.where(lab==i,np.where(a[...,3]>=250,255,a[...,3]),0); c=Image.fromarray(q).crop(B[i]); c.thumbnail((w,h),Image.LANCZOS); c.save(O/f'{name}.webp',quality=90,method=6); print(name,c.size)
    T=[]
    for k in(1,2):
        s=Image.open(D/f'{n}-c{k}.webp').convert('RGB')
        T+=[s.crop((x*768+6,y*512+4,x*768+762,y*512+508)) for y in(0,1) for x in(0,1)]
    T[7].save(O/f'{n}.webp',quality=86,method=6)
    for t,i in zip(T,ids.split()): t.resize((240,160),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,65,4)).quantize(colors=128,dither=Image.Dither.NONE).convert('RGB').save(O/f'card-{i}.webp',lossless=True,method=6)
