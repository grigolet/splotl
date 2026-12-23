# Turns the painted sheets of the places (art-source/places/<place>-<sky|far|mid|near|stage|props>.webp) into game images, a small menu picture,
# the colours of each place and the list of its moving parts. Writes the colours and the parts straight into prototype/places.js.
# Usage: places.py [place ...]   Needs pillow, numpy, scipy.
import numpy as np, os, sys, re, json
from PIL import Image
from scipy import ndimage as N
here=os.path.dirname(os.path.abspath(__file__)); src=here+'/places/'; out=os.path.join(here,'..','prototype','img')+'/'; JS=os.path.join(here,'..','prototype','places.js'); K=2145/2816
# night: how much light is left at the top and at the bottom (red, green, blue). Warm lights keep theirs.
# haze per layer: colour, strength, how far the layer is moved up in sheet pixels. The nearest layer stands right behind the fighters: never too dark, never too rich.
P=dict(
 causeway=dict(night=None, haze=dict(sky=None,far=((250,222,208),.10,190),mid=((246,208,190),.42,0),near=((214,160,152),.46,84),props=((214,160,152),.46,0))),
 foundry=dict(night=None, haze=dict(sky=((226,150,136),.16,0),far=((226,146,132),.22,0),mid=((212,132,122),.60,64),near=((206,136,128),.58,84),props=((186,114,112),.52,0))),
 ramparts=dict(night=((.56,.58,.72),(.80,.84,.92)), haze=dict(sky=None,far=((150,172,216),.10,0),mid=((148,172,218),.44,64),near=((146,170,216),.52,84),props=((112,134,182),.40,0))),
 gate=dict(night=((.84,.80,.86),(.94,.92,.96)), haze=dict(sky=None,far=None,mid=((190,172,224),.42,64),near=((172,156,212),.54,84),props=((146,130,188),.48,0))))
LAMPS=[(745,586,800,628),(917,611,974,657),(654,626,707,668),(2554,632,2608,675),(217,636,269,677),(566,653,619,695),(1024,656,1081,701),(304,659,353,697),(481,667,533,708),(393,669,445,710),(2452,671,2501,710),(1995,689,2048,732),(1134,692,1190,737),(2338,698,2388,737),(1792,705,1848,750),(2098,708,2151,750),(2222,710,2271,748),(1243,719,1300,765),(1672,732,1729,777),(1354,738,1410,782),(1461,744,1516,789),(1562,744,1618,788)]
RUNES=dict(mid=[(113,283,187,445),(333,535,392,652),(2624,593,2668,740),(2004,610,2058,725)],near=[(185,785,231,897),(2074,794,2122,903),(2628,851,2668,920)],props=[(803,416,1008,507),(258,452,326,549),(257,585,338,648),(254,683,346,762)])
PLAT=[(128,144,2432,472),(128,608,2432,936),(85,1127,2474,1370)] # where the pieces lie on the quay's own sheet: the same cuts must fit every place
def load(n): return np.array(Image.open(src+n+'.webp').convert('RGBA')).astype(np.float32)
def grade(f,night):
    if not night: return
    h=f.shape[0]; k=np.linspace(0,1,h)[:,None,None]; m=np.array(night[0])*(1-k)+np.array(night[1])*k; r,g,b=f[...,0],f[...,1],f[...,2]; warm=np.clip((r-b-50)/60,0,1)*np.clip((r-190)/40,0,1); warm=np.maximum(warm,.7*np.clip((f[...,:3].min(-1)-205)/25,0,1)); f[...,:3]*=m+(1-m)*warm[...,None]
def haze(f,q):
    if q: f[...,:3]=f[...,:3]*(1-q[1])+np.array(q[0])*q[1]
def shrink(f,k):  # colours are weighed with their alpha, so no dark or light fringe appears
    h,w=f.shape[:2]; p=f.copy(); p[...,:3]*=p[...,3:]/255; im=np.stack([np.array(Image.fromarray(p[...,i]).resize((round(w*k),round(h*k)),Image.LANCZOS)) for i in range(4)],-1); al=np.clip(im[...,3:],0,255); im[...,:3]=np.clip(im[...,:3]*255/np.maximum(al,1),0,255); im[...,3:]=al; return Image.fromarray(im.astype(np.uint8))
def cols(im,k):
    a=im.convert('RGBA'); a.thumbnail((500,500)); q=np.array(a).reshape(-1,4); q=q[q[:,3]>200][:,:3]; b=Image.fromarray(q[None]); r=b.quantize(k,Image.Quantize.MAXCOVERAGE); p=r.getpalette()[:k*3]; return [tuple(p[i:i+3]) for i in range(0,len(p),3)]
def merge(L,gap):
    o=[]
    for c in L:
        if all(sum((x-y)**2 for x,y in zip(c,d))>gap*gap for d in o): o.append(c)
    return o
hexa=lambda L:' '.join('%02x%02x%02x'%c for c in L)
def thumb(n,ims):  # the layers on top of each other, seen from as far as in a fight; x: which part shows best
    o=Image.new('RGBA',ims[0].size)
    for i in ims: o.alpha_composite(i.convert('RGBA').resize(o.size))
    x=dict(quay=330,causeway=60,foundry=250,ramparts=930,gate=1000)[n]; o.crop((x,75,x+1120,75+625)).convert('RGB').resize((448,250),Image.LANCZOS).save(f'{out}place-{n}.webp',quality=80,method=4)
def runes(f,l,layer,up,bits):  # the light of the runes, drawn over the stone in time with a slow breath
    r,g,b=f[...,0],f[...,1],f[...,2]; far,least=dict(mid=(150,420),near=(105,420),props=(118,60))[l]
    for x0,y0,x1,y1 in RUNES[l]:
        e=16; w=np.s_[y0-e:y1+e,x0-e:x1+e]; m=(g[w]-r[w]>18)&(b[w]>105)&(g[w]>far)&(b[w]>g[w]*.8); lab,_=N.label(N.binary_dilation(m,iterations=8)); z=np.bincount(lab.ravel()); m&=z[lab]>least; d=N.distance_transform_edt(~m); s=np.zeros(m.shape+(4,),np.float32); s[...,:3]=np.where((d<1.5)[...,None],(190,255,240),(70,226,214)); s[...,3]=np.where(d<1.5,255,np.where(d<7,120,np.where(d<13,60,0))); bits.append((layer,(x0+x1)/2,y0-e-up,s))
def flat(im,k=44):  # skies: a few flat colours instead of paper grain, or the fixed palette of the game shows specks
    a=np.array(im.convert('RGB')); a=np.stack([N.median_filter(a[...,i],5) for i in range(3)],-1); q=Image.fromarray(a).quantize(k,Image.Quantize.MEDIANCUT,kmeans=2,dither=Image.Dither.NONE); i=np.array(q); p=np.array(q.getpalette()[:k*3]).reshape(-1,3).astype(int); n=np.bincount(i.ravel(),minlength=len(p)); to=np.arange(len(p)); kept=[]
    for c in np.argsort(-n):  # nearly equal colours next to each other would show as blotches: the more frequent one wins
        near=[d for d in kept if ((p[c]-p[d])**2).sum()<15**2]
        if near: to[c]=min(near,key=lambda d:((p[c]-p[d])**2).sum())
        else: kept.append(c)
    return Image.fromarray(p[to[i]].astype(np.uint8))
def run(n):
    p=P[n]; ims={}; bits=[]; cut=[]
    for l in('sky','far','mid','near'):
        f=load(f'{n}-{l}'); q=p['haze'][l]; up=q[2] if q else 0
        if l=='sky': f[...,3]=255
        else: f[...,3]=np.clip((f[...,3]/255-.2)/.6,0,1)*255
        if l=='far':  # nothing may shine through below the horizon
            y=int(f.shape[0]*(.80 if n!='causeway' else .76)); a=f[y:,:,3:]/255; c=np.median(f[y:][f[y:,:,3]>250][:,:3],0); f[y:,:,:3]=f[y:,:,:3]*a+c*(1-a); f[y:,:,3]=255
        grade(f,p['night'])
        if n=='causeway' and l=='near':  # every lantern becomes a sprite of its own, so it can sway below its string
            for x0,y0,x1,y1 in LAMPS:
                X0,Y0,X1,Y1=x0-7,y0-11,x1+7,y1+17; s=f[Y0:Y1,X0:X1].copy(); s[...,:3]=s[...,:3]*.86+np.array((255,214,150))*.14; bits.append((3,(X0+X1)/2,Y0-up,s)); f[Y0+3:Y1,X0:X1,3]=0
        if n=='gate' and l in RUNES: runes(f,l,2 if l=='mid' else 3,up,bits)
        if up: f=np.concatenate([f[up:],np.repeat(f[-1:],up,0)],0)
        f=np.array(shrink(f,K)).astype(np.float32); haze(f,q); ims[l]=Image.fromarray(f.astype(np.uint8)); ims[l]=flat(ims[l]) if l=='sky' else ims[l]
        ims[l].convert('RGB' if l=='sky' else 'RGBA').save(f'{out}anime-{n}-{l}.webp',quality=88,method=4)
    s=load(n+'-stage'); a=s[...,3]>60; L,_=N.label(N.binary_dilation(a,iterations=4)); z=np.bincount(L.ravel()); sheet=Image.new('RGBA',(2560,1440)); boxes=sorted([tuple((q[1].start+4,q[0].start+4,q[1].stop-4,q[0].stop-4)) for i,q in enumerate(N.find_objects(L)) if z[i+1]>4000],key=lambda b:b[1])
    assert len(boxes)==3,boxes; whole=Image.fromarray(s.astype(np.uint8))
    for b,t in zip(boxes,PLAT):  # the ground keeps its own depth, it is cut off below the world anyway
        h=t[3]-t[1]; sheet.paste(whole.crop(b).resize((t[2]-t[0],h),Image.LANCZOS),t[:2])
    ims['stage']=shrink(np.array(sheet).astype(np.float32),.5); ims['stage'].save(f'{out}anime-{n}-stage.webp',quality=90,method=4)
    f=load(n+'-props'); n=='gate' and runes(f,'props',9,0,bits); grade(f,p['night']); haze(f,p['haze']['props']); ims['props']=shrink(f,.5); ims['props'].save(f'{out}anime-{n}-props.webp',quality=88,method=4)
    if bits:
        x=0; H=max(b[3].shape[0] for b in bits); W=sum(b[3].shape[1]+6 for b in bits); o=np.zeros((H,W,4),np.float32)
        for l,cx,y,s in bits: h,w=s.shape[:2]; o[:h,x:x+w]=s; cut.append([l,*(round(v*K,1) for v in(cx,y,x,w,h))]); x+=w+6
        shrink(o,K).save(f'{out}anime-{n}-bits.webp',quality=90,method=4)
    thumb(n,[ims[l] for l in('sky','far','mid','near')])
    sky=cols(ims['sky'],24); pal=merge(sky+cols(ims['far'],26)+cols(ims['mid'],52)+cols(ims['near'],34)+cols(ims['stage'],34)+cols(ims['props'],30),8)
    t=open(JS).read(); t=re.sub(r"(/\*%s:pal\*/)'[^']*'"%n,lambda m:m[1]+"'"+hexa(pal)+"'",t); t=re.sub(r"(/\*%s:skies\*/)'[^']*'"%n,lambda m:m[1]+"'"+hexa(merge(sky,14))+"'",t); t=re.sub(r"(/\*%s:bits\*/)\[.*?\](?=,/\*end)"%n,lambda m:m[1]+json.dumps(cut,separators=(',',':')),t); open(JS,'w').write(t)
    print(n,len(pal),'colours',sum(os.path.getsize(out+q) for q in os.listdir(out) if q.startswith('anime-'+n))//1024,'KB')
if __name__=='__main__':
    for n in sys.argv[1:] or [*P,'quay']: thumb(n,[Image.open(f'{out}anime-bg-{l}.webp') for l in('sky','far','mid','near')]) if n=='quay' else run(n)
