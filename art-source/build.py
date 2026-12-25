# Turns the drawn sheets into game images: isolates each part, thickens the outer ink line, shrinks, saves as WebP. Needs pillow, numpy, scipy.
# Hero sheets are 5 columns x 2 rows; column c is moved right by 60*c so neighbours never touch (cutout.js adds the same shift).
import numpy as np, os, sys
from PIL import Image
from scipy import ndimage as N
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(here,'..','prototype','img'); INK=(28,20,32)
def parts(a,least):
    l,_=N.label(N.binary_dilation(a[...,3]>40,iterations=3)); z=np.bincount(l.ravel()); return l,[(i+1,s) for i,s in enumerate(N.find_objects(l)) if z[i+1]>least]
def ink(a,r):   # extra outline of r sheet pixels around every silhouette
    al=a[...,3].astype(np.float32)/255; g=np.clip(r+.5-N.distance_transform_edt(al<.5),0,1); g=np.maximum(g,al)
    o=np.zeros(a.shape,np.float32); o[...,:3]=a[...,:3]*al[...,None]+np.array(INK)*(g-al)[...,None]; o[...,3]=g*255; return o   # premultiplied
def save(f,k,p):
    h,w=f.shape[:2]; im=np.stack([np.array(Image.fromarray(f[...,i]).resize((round(w*k),round(h*k)),Image.LANCZOS)) for i in range(4)],-1); al=np.clip(im[...,3:],0,255)
    im[...,:3]=np.clip(im[...,:3]*255/np.maximum(al,1),0,255); im[...,3:]=al; Image.fromarray(im.astype(np.uint8)).save(p,quality=90,method=5)
# Hands and boots are cut from the forearm and the shin, so that they turn by themselves (round 20). The line runs from left to right in sheet pixels; what lies below it (boot) or behind its end (hand) becomes a part of its own in a third row.
# over: the hand is drawn over the sleeve, so the sleeve goes on a little below it. Otherwise the hand goes on under the sleeve
BOOT=dict(ilvara=[(540,1228),(625,1234),(675,1264),(700,1252),(752,1222),(790,1228),(980,1228)],nyra=[(540,1194),(622,1196),(682,1234),(735,1190),(770,1188),(805,1200),(980,1200)],lumi=[(540,1200),(640,1205),(700,1215),(790,1225),(980,1235)],
 rhea=[(540,1240),(980,1236)],oren=[(540,1210),(980,1210)],tali=[(540,1226),(980,1226)])
HAND=dict(ilvara=[(1660,700),(1712,592),(1725,555),(1755,515),(1800,490),(1850,476),(2010,420)],nyra=[(1745,700),(1778,570),(1768,530),(1785,490),(1830,452),(1870,452),(1880,478),(2010,420)],lumi=[(1690,720),(1697,600),(1700,545),(1725,510),(1775,497),(1845,512),(2010,440)],
 rhea=[(1640,700),(1700,585),(1745,520),(1790,497),(1842,490),(2010,420)],oren=[(1600,700),(1678,547),(1735,480),(1790,464),(2010,400)],tali=[(1705,720),(1697,572),(1672,522),(1722,488),(1790,466),(1845,490),(2010,420)])
OVER=('ilvara','nyra','oren'); ROW3=dict(boot=360,hand=1080)
def split(b,name):   # b: the sheet with its shifted columns
    from PIL import ImageDraw
    o=np.zeros((1840,b.shape[1],4),np.uint8); o[:1440]=b
    grow=lambda m,n:N.binary_dilation(m,iterations=n)
    cell=np.zeros((1440,b.shape[1]),bool); cell[760:,600:1040]=1; m=Image.new('L',(b.shape[1],1440)); l=[(x+60,y) for x,y in BOOT[name]]; ImageDraw.Draw(m).polygon(l+[(l[-1][0],1439),(l[0][0],1439)],fill=255); m=(np.array(m)>0)&cell
    big=grow(m,34)&cell; d=ROW3['boot']; ys,xs=np.where(big&(b[...,3]>0)); o[ys+d,xs]=b[ys,xs]; o[:1440][m]=0
    cell[:]=0; cell[:760,1730:2230]=1; m=Image.new('L',(b.shape[1],1440)); l=[(x+180,y) for x,y in HAND[name]]; ImageDraw.Draw(m).polygon(l+[(l[-1][0],759),(l[0][0],759)],fill=255); m=(np.array(m)>0)&cell
    big=grow(m,4 if name in OVER else 34)&cell; d=ROW3['hand']; ys,xs=np.where(big&(b[...,3]>0)); o[ys+d,xs]=b[ys,xs]; o[:1440][m&~grow(~m&cell,18) if name in OVER else m]=0
    return o
def run(style,name):
    a=np.array(Image.open(f'{here}/{style}/{name}.webp').convert('RGBA')); p=f'{out}/{style}-{name}.webp'
    if name.startswith('bg-'):   # background layers. The further away, the more haze: (haze colour, strength, how far it is moved up in sheet pixels)
        col,k,up=dict(sky=((0,0,0),0,0),far=((214,226,244),.12,0),mid=((186,212,236),.42,64),near=((142,172,206),.42,84))[name[3:]]
        f=a.astype(np.float32); f[...,:3]=f[...,:3]*(1-k)+np.array(col)*k; al=f[...,3:]/255; al=np.clip((al-.2)/.6,0,1); f[...,3:]=al*255
        if up: f=np.concatenate([f[up:],np.repeat(f[-1:],up,0)],0)
        f[...,:3]*=f[...,3:]/255; h,w=f.shape[:2]; return save(f,2145/w,p)
    if name.startswith('icons'): return save(ink(a,5),.375,p)
    if name=='backdrop': return Image.fromarray(a[...,:3]).resize((1760,640),Image.LANCZOS).save(p,quality=88,method=5)
    if name=='portrait-ilvara': return Image.fromarray(a[8:-8,12:-12,:3]).resize((428,992),Image.LANCZOS).save(f'{out}/{name}.webp',quality=84,method=5)
    if name in('full-rhea','full-oren','full-tali'): c=a[...,:3].astype(np.float32); m=c.mean(-1,keepdims=True); k=np.clip((m-40)/40,0,1); a[...,:3]=np.clip(m+(c-m)*(1+.3*k),0,255).astype(np.uint8)   # the dark background keeps its grey
    if name.startswith('full-'): return Image.fromarray(a[...,:3]).resize((840,1400),Image.LANCZOS).save(f'{out}/{name}.webp',quality=86,method=5)   # whole-body banner
    if name=='boss-monolith': a=np.pad(a,((90,90),(90,90),(0,0)),mode='edge')   # it fills its picture; the menu crops the edges
    if name.startswith('boss-'): return Image.fromarray(a[...,:3]).resize((720,720),Image.LANCZOS).save(f'{out}/{name}.webp',quality=86,method=5)
    if name.startswith('banner'):   # four portraits side by side, thin black gutters between them
        w=a.shape[1]//4
        for i,h in enumerate(('saya','vesper','cassia','lumi') if name=='banner2' else ('','auren','','rowan')):
            if not h: continue
            Image.fromarray(a[8:-8,i*w+12:(i+1)*w-12,:3]).resize((428,992),Image.LANCZOS).save(f'{out}/portrait-{h}.webp',quality=84,method=5)
        return
    if name in('rhea','oren','tali'):   # plain cloth needs a little more colour to stand out from the cool scenery
        c=a[...,:3].astype(np.float32); m=c.mean(-1,keepdims=True); a[...,:3]=np.clip(m+(c-m)*1.3,0,255).astype(np.uint8)
    hero=name not in('weapons','royal','arms','world','bold','bold2','crab','stage','gulp','monolith','bell','mobs','mobs2','fx','skillfx','arsenal','arsenal2'); l,items=parts(a,1500 if hero else 300); b=np.zeros((a.shape[0],2860 if hero else a.shape[1],4),np.uint8)
    if hero:
        cols=set()
        for i,q in items:   # a part belongs to the cell its middle is in, so a part may consist of several pieces
            c=(q[1].start+q[1].stop)//2//512; cols.add((c,q[0].start+q[0].stop>1440)); m=l[q]==i; t=b[q[0],q[1].start+60*c:q[1].stop+60*c]; t[m]=a[q][m]
        assert len(cols)==10,(style,name,cols)
    else:
        for i,s in items: m=l[s]==i; b[s][m]=a[s][m]
    if hero and name in BOOT: b=split(b,name)
    save(ink(b,11 if hero else 9 if name in('weapons','royal','arms','world','bold','bold2','arsenal','arsenal2') else 3 if name in('fx','skillfx') else 2 if name=='mobs' else 3 if name=='mobs2' else 0),(.3 if hero or name=='weapons' else .4 if name in('royal','arms','world','bold','bold2','arsenal','arsenal2') else .45 if name=='mobs' else .6 if name=='mobs2' else .6 if name in('crab','gulp','monolith','bell') else .75 if name=='skillfx' else .5),p)
if __name__=='__main__':
    for q in sys.argv[1:] or ['anime/'+n for n in 'ilvara nyra lumi rhea oren tali arsenal arsenal2 icons2 full-rhea full-oren full-tali crab gulp monolith bell mobs mobs2 skillfx stage icons bg-sky bg-far bg-mid bg-near full-ilvara full-nyra full-lumi boss-crab boss-gulp boss-monolith boss-bell'.split()]: run(*q.split('/'))
