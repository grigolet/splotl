# Collects the colours of the game images into the two pixel palettes. Prints them; paste into cutout.js (day = the fight, ui = banners and icons).
from PIL import Image
import os
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','prototype','img')
def cols(n,k):
    a=Image.open(f'{I}/{n}.webp').convert('RGBA'); a.thumbnail((500,500)); q=[p[:3] for p in a.getdata() if p[3]>200]; b=Image.new('RGB',(len(q),1)); b.putdata(q); r=b.quantize(k,Image.Quantize.MAXCOVERAGE); p=r.getpalette()[:k*3]; return [tuple(p[i:i+3]) for i in range(0,len(p),3)]
def merge(L,gap):
    o=[]
    for c in L:
        if all(sum((x-y)**2 for x,y in zip(c,d))>gap*gap for d in o): o.append(c)
    return ' '.join('%02x%02x%02x'%c for c in o)
if __name__=='__main__':
    print('DAY',merge(sum([cols(n,k) for n,k in(('anime-bg-sky',18),('anime-bg-far',18),('anime-bg-mid',44),('anime-bg-near',24),('anime-stage',26))],[]),9))
    print('UI',merge(sum([cols(n,k) for n,k in(('full-ilvara',34),('full-nyra',34),('full-lumi',38),('boss-crab',26),('boss-gulp',26),('boss-monolith',26),('anime-icons',40),('anime-arsenal',36))],[]),9))
