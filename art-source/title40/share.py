"""share.py <folder> [draw] : the preview picture for shared links, prototype/img/share.jpg, 1200 x 630. draw: buys the picture anew (needs FAL_KEY_FILE and team-b.png in the folder)"""
import sys; A=sys.argv; sys.argv=A[:2]
from pathlib import Path; from PIL import Image,ImageDraw
D=Path(A[1]); T=Path(__file__).resolve().parents[2]
if 'draw' in A:
    from stills import *
    P['share']=([D/'team-b.png',H('ilvara'),H('oren'),H('tali'),H('casimir'),H('vesna')],(1536,816),"Redraw the first reference picture, the same five heroes in the same poses, same faces, hair and clothes, same light, as a less wide picture. The whole group is smaller and sits in the UPPER RIGHT two thirds, every figure complete from head to boots, nobody cut off, Casimir with the burning blade fully visible left of Sia. The LOWER LEFT area, about half the width and a third of the height, is calm dark blue sea and dusk sky without any figure. Golden sunrise behind Sia. Exactly five people and one white falcon.")
    one('share')
i=Image.open(D/'share.png').convert('RGB'); w,h=i.size; H2=round(w*630/1200); i=i.crop((0,(h-H2)//2,w,(h-H2)//2+H2)).resize((1200,630),Image.LANCZOS)
g=Image.new('L',(1200,630),0); d=ImageDraw.Draw(g)
for y in range(630): d.line((0,y,1200,y),fill=int(150*max(0,(y-330)/300)))
m=Image.new('L',(1200,1)); m.putdata([int(255*max(0,1-x/760)) for x in range(1200)]); from PIL import ImageChops
i.paste((16,13,30),(0,0),ImageChops.multiply(g,m.resize((1200,630))))
l=Image.open(T/'prototype/img/logo.webp').convert('RGBA'); l=l.crop(l.getbbox()); W=500; l=l.resize((W,round(l.height*W/l.width)),Image.LANCZOS); i.paste(l,(30,630-l.height-24),l); i.save(T/'prototype/img/share.jpg',quality=84,optimize=True,progressive=True); print((T/'prototype/img/share.jpg').stat().st_size//1000,'KB')
