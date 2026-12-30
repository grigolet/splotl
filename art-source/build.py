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
BOOT=dict(ilvara=[(540,1216),(980,1216)],nyra=[(540,1225),(980,1225)],vesna=[(540,1215),(980,1215)],lumi=[(540,1180),(980,1180)],casimir=[(540,1215),(980,1215)],aurel=[(540,1225),(980,1225)],
 rhea=[(540,1225),(980,1225)],oren=[(540,1195),(980,1195)],tali=[(540,1190),(980,1190)])
# The bent arm of the sheet is a whole arm, from the shoulder to the fist (round 23). SMOOTH: the seam of a doll's joint under its round top is painted over, down to this line.
# CAP: what lies over the shoulder (plates, a puffed sleeve) is cut from the piece next to it
SMOOTH=dict(casimir=288)
CAP=dict(vesna=[(1095,110),(1445,110),(1445,352),(1095,352)],rhea=[(1095,120),(1445,120),(1445,330),(1350,300),(1290,325),(1230,385),(1200,335),(1095,365)],tali=[(1080,95),(1415,95),(1415,292),(1330,322),(1110,370),(1080,370)],casimir=[(1095,100),(1445,100),(1445,304),(1095,304)])
SKIN=dict(ilvara=[(120,870,400,985),(660,850,880,972)],casimir=[(112,796,388,922),(648,799,890,925)],aurel=[(121,820,395,966),(655,820,912,950)],oren=[(111,811,393,956),(632,811,910,948)],
 vesna=[(116,814,402,958),(630,814,915,955)],rhea=[(113,816,403,950),(654,816,904,950)],tali=[(120,810,390,942),(644,813,903,945)],nyra=[(118,818,400,965),(660,818,901,955)])   # bare legs: the line of the doll's joint is painted over with skin (boxes in shifted sheet pixels)
# The front of a skirt, cut from the piece that hangs behind the legs, is drawn over the thighs (third row as well)
FRONT=dict(ilvara=[(1150,880),(1375,880),(1400,1010),(1436,1130),(1335,1182),(1255,1196),(1205,1190),(1195,1160),(1110,1170),(1056,1130),(1110,1010)],
 vesna=[(1300,872),(1412,872),(1470,1110),(1440,1130),(1330,1150),(1245,1130)],rhea=[(1190,925),(1400,925),(1440,1190),(1400,1180),(1370,1300),(1330,1290),(1280,1190),(1235,1230),(1200,1180),(1130,1190),(1160,1040)],
 tali=[(1190,935),(1395,925),(1445,1080),(1430,1120),(1455,1240),(1405,1250),(1300,1180),(1245,1230),(1200,1130),(1090,1180),(1100,1040)],nyra=[(1260,905),(1400,905),(1490,1095),(1440,1160),(1355,1255),(1230,1150),(1100,1125),(1160,970)])
ROW3=dict(boot=360,cap=1320,front=580)
def split(b,name):   # b: the sheet with its shifted columns
    from PIL import ImageDraw
    o=np.zeros((1960,b.shape[1],4),np.uint8); o[:1440]=b
    grow=lambda m,n:N.binary_dilation(m,iterations=n)
    cell=np.zeros((1440,b.shape[1]),bool); cell[760:,600:1040]=1; m=Image.new('L',(b.shape[1],1440)); l=[(x+60,y) for x,y in BOOT[name]]; ImageDraw.Draw(m).polygon(l+[(l[-1][0],1439),(l[0][0],1439)],fill=255); m=(np.array(m)>0)&cell
    big=grow(m,34)&cell; d=ROW3['boot']; ys,xs=np.where(big&(b[...,3]>0)); o[ys+d,xs]=b[ys,xs]; o[:1440][m]=0
    for x0,y0,x1,y1 in SKIN.get(name,[]):
        q=o[y0:y1,x0:x1]; deep=N.distance_transform_edt(o[y0-60:y1+60,x0-60:x1+60,3]>128)[60:-60,60:-60]>17; m=np.median(q[deep][:,:3],0); w=deep&(np.abs(q[...,:3].astype(int)-m).sum(-1)>30); w=N.binary_dilation(w,iterations=3)&deep; q[w,:3]=m
    if name in SMOOTH:
        y1=SMOOTH[name]; q=o[60:y1,1730:2230]; deep=N.distance_transform_edt(o[:1000,1730:2230,3]>128)[60:y1]>15; lum=q[...,:3].astype(int).sum(-1); m=np.median(q[deep][:,:3],0); w=deep&(np.abs(q[...,:3].astype(int)-m).sum(-1)>24); w=N.binary_dilation(w,iterations=3)&deep; q[w,:3]=m
    if name in CAP:
        cell[:]=0; cell[:760,1140:1640]=1; m=Image.new('L',(b.shape[1],1440)); ImageDraw.Draw(m).polygon([(x+120,y) for x,y in CAP[name]],fill=255); ys,xs=np.where((np.array(m)>0)&cell&(b[...,3]>0)); o[ys+ROW3['cap'],xs]=b[ys,xs]
    if name in FRONT:
        m=Image.new('L',(b.shape[1],1440)); ImageDraw.Draw(m).polygon([(x+120,y) for x,y in FRONT[name]],fill=255); ys,xs=np.where((np.array(m)>0)&(b[...,3]>0)); o[ys+ROW3['front'],xs+(520 if name in CAP else 0)]=b[ys,xs]
    return o
# A shoulder stock pokes through the hero who holds the weapon at the hip (round 21). The starters lose theirs, the great weapons keep half of its length.
# [left end, join, line along the back of the grip (stays), how much is left]
STOCK=dict(arsenal=[(0,245,[(262,455),(180,665)],.5,110,670),(1275,1500,[(1535,460),(1455,665)],.5,110,670),(0,235,[(262,1180),(180,1390)],.5,850,1400),(1270,1520,[(1572,1075),(1480,1290)],.5,770,1290)],
 arsenal2=[(0,0,o,0,200,700) for o in (0,1281)]+[(0,0,0,0,930,1400)])
# The front handles of the great weapons come closer, within reach of an arm: [box, moved by]
HANDLE=dict(arsenal=[(744,474,850,664,-105),(2030,476,2144,664,-120),(758,1200,874,1390,-110),(2036,1078,2150,1290,-125)],arsenal2=[])
def stocks(b,name):
    from PIL import ImageDraw
    for i,(x0,j,line,k,y0,y1) in enumerate(STOCK[name]):
        m=Image.new('L',(b.shape[1],b.shape[0]))
        if k==0: d=678*(i==2); o=line; ImageDraw.Draw(m).polygon([(x+o,y+d) for x,y in [(0,205),(352,205),(352,325),(361,345),(363,380),(338,414),(336,446),(318,462),(298,505),(262,605),(248,662),(0,690)]],fill=255); b[np.array(m)>0]=0; continue
        (ax,ay),(bx,by)=line; ImageDraw.Draw(m).polygon([(x0,y0),(j,y0),(j,ay),(ax,ay),(bx,by),(bx,y1),(x0,y1)] if ax<=j else [(x0,y0),(j,y0),(j,ay+(by-ay)*(ax-j)/(ax-bx)),(bx,by),(bx,y1),(x0,y1)],fill=255); m=np.array(m)>0
        t=np.where(m[...,None],b,0).astype(np.float32); t[...,:3]*=t[...,3:]/255; b[m]=0; w=j-x0; n=round(w*k); q=t[y0:y1,x0:j]; q=np.stack([np.array(Image.fromarray(q[...,c]).resize((n,y1-y0),Image.LANCZOS)) for c in range(4)],-1); al=np.clip(q[...,3:],0,255); q[...,:3]=np.clip(q[...,:3]*255/np.maximum(al,1),0,255); q[...,3:]=al
        z=b[y0:y1,j-n:j]; v=q[...,3]>z[...,3]; z[v]=q[v].astype(np.uint8)
    for x0,y0,x1,y1,d in HANDLE[name]:
        t=b[y0:y1,x0:x1].copy(); b[y0:y1,x0:x1]=0; z=b[y0:y1,x0+d:x1+d]; v=t[...,3]>128; z[v]=t[v]
    return b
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
    if name in(): c=a[...,:3].astype(np.float32); m=c.mean(-1,keepdims=True); k=np.clip((m-40)/40,0,1); a[...,:3]=np.clip(m+(c-m)*(1+.3*k),0,255).astype(np.uint8)   # the dark background keeps its grey
    if name.startswith('full-'): return Image.fromarray(a[...,:3]).resize((840,1400),Image.LANCZOS).save(f'{out}/{name}.webp',quality=86,method=5)   # whole-body banner
    if name=='boss-monolith': a=np.pad(a,((90,90),(90,90),(0,0)),mode='edge')   # it fills its picture; the menu crops the edges
    if name.startswith('boss-'): return Image.fromarray(a[...,:3]).resize((720,720),Image.LANCZOS).save(f'{out}/{name}.webp',quality=86,method=5)
    if name.startswith('banner'):   # four portraits side by side, thin black gutters between them
        w=a.shape[1]//4
        for i,h in enumerate(('saya','vesper','cassia','lumi') if name=='banner2' else ('','auren','','rowan')):
            if not h: continue
            Image.fromarray(a[8:-8,i*w+12:(i+1)*w-12,:3]).resize((428,992),Image.LANCZOS).save(f'{out}/portrait-{h}.webp',quality=84,method=5)
        return
    if name in():   # plain cloth needs a little more colour to stand out from the cool scenery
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
    if name in STOCK: b=stocks(b,name)
    save(ink(b,11 if hero else 9 if name in('weapons','royal','arms','world','bold','bold2','arsenal','arsenal2') else 3 if name in('fx','skillfx') else 2 if name=='mobs' else 3 if name=='mobs2' else 0),(.3 if hero or name=='weapons' else .4 if name in('royal','arms','world','bold','bold2','arsenal','arsenal2') else .45 if name=='mobs' else .6 if name=='mobs2' else .6 if name in('crab','gulp','monolith','bell') else .75 if name=='skillfx' else .5),p)
if __name__=='__main__':
    for q in sys.argv[1:] or ['anime/'+n for n in 'ilvara nyra lumi rhea oren tali casimir aurel vesna arsenal arsenal2 icons2 full-rhea full-oren full-tali full-casimir full-aurel full-vesna full-lumi full-ilvara full-nyra crab gulp monolith bell mobs mobs2 skillfx stage icons bg-sky bg-far bg-mid bg-near full-ilvara full-nyra full-lumi full-casimir full-aurel full-vesna boss-crab boss-gulp boss-monolith boss-bell'.split()]: run(*q.split('/'))
