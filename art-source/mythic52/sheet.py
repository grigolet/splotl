"""Packs the Mythic pictures into prototype/img/anime-mythic.webp and prints the lines for cutout.js. Every weapon gets the size at which grip and muzzle are as far apart as those of its Legendary form, so shots start at the same place."""
from PIL import Image
from pathlib import Path
import numpy as np
D=Path(__file__).parent; K=.6
# box of the picture, then rear grip, front handle and muzzle in the picture; L: grip to muzzle of the Legendary one, in units of .05
q=lambda b,s,ox,oy,*p:[[(x-ox)/s+b[0],(y-oy)/s+b[1]] for x,y in p]
P=dict(
 day=((42,118,1517,736),.407,10,5,(88,172),(252,212),(567,128),999),
 world=((22,51,1518,785),.395,630,5,(728,215),(938,235),(1215,160),971*1.06),
 tide=((48,14,1508,875),.3368,1250,5,(1325,212),(1487,215),(1738,157),971*1.06),
 lantern=((24,108,1504,756),.4054,10,305,(115,505),(311,520),(605,443),982*1.06),
 prism=((27,15,1516,774),.382,630,305,(745,500),(925,515),(1196,446),979*1.06),
 cinder=((55,16,1475,932),.5013,27.6,8,(115,335),(380,365),(690,235),861),
 gale=((64,40,1483,882),.3444,10,605,(75,810),(221,845),(415,748),894),
 facet=((56,31,1477,949),.3159,630,605,(718,790),(860,790),(1075,740),987),
 reed=((50,7,1486,1007),.5013,805,3.5,(945,335),(1163,360),(1515,205),959),
 loom=((31,17,1522,887),.333,10,905,(70,1105),(266,1110),(500,1059),1092),
 smoke=((83,14,1467,961),.3062,630,905,(690,1110),(803,1140),(1050,1040),973))
out=[]; x=y=row=0; W=1640; lines=[]
for n,(b,s,ox,oy,*p,L) in P.items():
    g,f,m=q(b,s,ox,oy,*p); z=L*K/(m[0]-g[0]); B=[b[0]-6,b[1]-6,b[2]+6,b[3]+6]; i=Image.open(D/(n+'.png')).convert('RGBA'); c=Image.new('RGBA',(B[2]-B[0],B[3]-B[1])); c.paste(i,(-B[0],-B[1]))
    a=np.array(c).astype(float); a[...,:3]*=a[...,3:]/255; r=Image.fromarray(a.astype('uint8'),'RGBA').resize((round(c.width*z),round(c.height*z)),Image.LANCZOS); a=np.array(r).astype(float); al=np.maximum(a[...,3:],1); a[...,:3]=np.clip(a[...,:3]*255/al,0,255); r=Image.fromarray(a.astype('uint8'),'RGBA')
    if x+r.width>W: x=0; y+=row+8; row=0
    out.append((r,x,y)); t=lambda v:f'{round((x+(v[0]-B[0])*z)/K)},{round((y+(v[1]-B[1])*z)/K)}'
    lines.append(f"'{n}*':{{sheet:'mythic',s:.05,art:[[{round(x/K)},{round(y/K)},{round((x+r.width)/K)},{round((y+r.height)/K)}],{t(g)},{t(f)},{t(m)}]}}"); x+=r.width+8; row=max(row,r.height)
S=Image.new('RGBA',(W,y+row)); [S.paste(r,(a,b)) for r,a,b in out]; S.save(D.parents[1]/'prototype/img/anime-mythic.webp',quality=80,method=6,alpha_quality=85); print(S.size); print(',\n  '.join(lines))
