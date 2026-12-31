"""Round 38. Lighter toned arms and legs for eight heroes: only the four limb parts come from the new sheets (<hero>-new.webp), everything else of anime/<hero>.webp stays. Run once; then python art-source/build.py anime/<hero> ..."""
import sys,numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as N
H=Path(__file__).resolve().parent
for h in sys.argv[1:]:
    f=H.parent/f'anime/{h}.webp'; old=np.array(Image.open(f).convert('RGBA')); new=np.array(Image.open(H/f'{h}-new.webp').convert('RGB').resize((2560,1440),Image.LANCZOS))
    l,n=N.label(new.min(-1)>236); out=np.isin(l,[i for i,s in enumerate(N.find_objects(l),1) if (l[s]==i).sum()>60000]); al=~out
    lo,_=N.label(old[...,3]>40); ln,_=N.label(N.binary_opening(al,iterations=1)); box=lambda L,cx,row:max(((L[s]==i).sum(),i,s) for i,s in enumerate(N.find_objects(L),1) if s and (s[1].start+s[1].stop)//2//512==cx and ((s[0].start+s[0].stop)//2>720)==row)
    for cx,row in((2,False),(3,False),(0,True),(1,True)):
        _,i,s=box(lo,cx,row); _,j,t=box(ln,cx,row); old[s][lo[s]==i]=0; m=N.binary_dilation(ln==j,iterations=1)&al
        y0,y1,x0,x1=t[0].start-3,t[0].stop+3,t[1].start-3,t[1].stop+3; a=m[y0:y1,x0:x1]; e=N.uniform_filter(a.astype(np.float32),3); c=new[y0:y1,x0:x1].copy(); rim=(e<1)&(e>0); c[rim]=np.minimum(c[rim],40)
        d=old[y0:y1,x0:x1]; k=e>0; d[k]=np.dstack([c,(e*255).astype(np.uint8)])[k]; print(h,cx,row,'height',s[0].stop-s[0].start,'->',t[0].stop-t[0].start,'top',t[0].start-s[0].start,'width',s[1].stop-s[1].start,'->',t[1].stop-t[1].start)
    Image.fromarray(old).save(f,lossless=True,method=4)
