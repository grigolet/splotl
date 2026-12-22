# build.py [loops|fx]: turns the bought takes into prototype/audio (fx.mp3, voice.mp3, one file per music track, index.json). "loops" cuts the music loops again, "fx" leaves the music as it is.
import sys,os,json,subprocess,numpy as np,soundfile as sf,imageio_ffmpeg; from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly
from fal import T; from orders import VOICE; import music
RAW=os.environ.get('RAW',T+'audio-raw'); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../prototype/audio'); Q=44100; os.makedirs(OUT,exist_ok=True)
FF=imageio_ffmpeg.get_ffmpeg_exe()
# name: takes to use, loudness (loudest 200 ms, dB, K weighted), longest length in seconds, o: other settings
#   cut: how far under the peak the start is cut (dB): shots must speak at once. hp: lowest frequency
USE={
 'world':('b0 b1',-19,.8), 'big_world':('1 0',-16.5,1.5), 'boom':('b0 b1 b2',-17.5,1.3), 'boom_big':('b0 b1',-14,2.4),
 'tide':('1 4 5 b0',-30,.17), 'big_tide':('0',-20,1.1), 'hit_tide':('b0 b2',-33,.16),
 'lantern':('1 2 3',-25,.6), 'haunt':('1 2 b0',-28,.45), 'big_lantern':('b0 0',-18.5,1.6),
 'beam_on':('0',-24,.6), 'beam_off':('b0',-27,.45), 'big_prism':('0 b0',-21,1.0),
 'day':('b0 b1 b2',-24,.45), 'big_day':('b1',-17.5,1.2), 'facet':('0 1 2',-23,.5), 'reed':('b2 b1',-28,.3),
 'hit':('b2 b1 0',-32,.2), 'weak':('1 2',-27,.28), 'clink':('b1 0',-29,.22), 'pop':('0',-19,.8),
 'burst':('b2 b1',-16,1.2), 'burst2':('0',-13.5,2.0), 'chime':('b1',-22,.9),
 'skill_ilvara':('0',-18,1.4), 'skill_nyra':('b0',-19,1.6), 'skill_lumi':('0',-19,1.9), 'skill_rhea':('0',-18,1.2), 'skill_oren':('0',-19,1.2), 'skill_tali':('b0',-19,1.5),
 'ult_ilvara':('0',-15,2.2), 'decree':('0',-13,2.2), 'ult_nyra':('0',-15.5,3.0), 'ult_lumi':('0',-15.5,3.0), 'ult_rhea':('b0',-14,2.6), 'ult_oren':('0',-15.5,2.8), 'ult_tali':('b0',-15.5,2.8), 'veil':('b1 b0',-18,1.0),
 'swap':('1 0',-22,.5), 'dash':('0 1',-24,.35), 'dodge':('b0',-20,1.0), 'jump':('1 2',-30,.25), 'land':('1 b1 b0',-31,.22), 'hurt':('0 1',-18.5,.45), 'fall':('0',-16.5,1.7),
 'tele':('0 1',-23,.7), 'slam':('0 1',-16,1.1), 'rush':('b0',-19,1.3), 'spit':('0',-20,.6), 'lamp':('b0 b1',-25,.3), 'inhale':('0',-20,2.3), 'choke':('0',-18,1.2), 'rage':('0',-15,2.2),
 'fist':('b1&0 b2&1 b0&0',-15,1.2), 'prismbeam':('0',-19,2.3), 'stone':('0 1',-20,1.0), 'gather':('b0',-20,1.5), 'shard':('0 1 2',-25,.4), 'crumble':('0',-17,1.8),
 'toll_low':('0',-15,2.7), 'toll_high':('0',-16,2.0), 'toll_hammer':('0',-14.5,2.2), 'crack_open':('0',-17,1.6),
 'mob_warn':('0 1',-24,.6), 'mob_shot':('b0 b1',-25,.3), 'mob_slide':('0',-24,.7), 'mob_shove':('b0',-22,.6), 'mob_strike':('0',-20,.8), 'mob_die':('0 1',-22,.8), 'gate':('b0',-20,1.6), 'bell':('b1',-19,2.4),
 'click':('0',-29,.12), 'start':('b0',-18,1.1), 'win':('0',-15.5,3.8), 'lose':('0',-17,3.3), 'beam':('0',-29,9),
}
FAST='world tide lantern day facet reed hit hit_tide weak clink jump land dash shard click lamp mob_shot haunt'.split() # these speak at once
def kfilter(x): # K weighting (ITU BS.1770) for 44.1 kHz
    from scipy.signal import lfilter
    y=lfilter([1.53084123,-2.65097999,1.16907559],[1,-1.66363794,.71259543],x); return lfilter([1,-2,1],[1,-1.98916967,.98919160],y)
def loud(x,win=.2):
    y=kfilter(np.concatenate([np.zeros(200),x]))**2; w=int(win*Q); c=np.concatenate([[0],np.cumsum(np.concatenate([y,np.zeros(max(0,w-len(y)))]))]); return -.691+10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
def level(x): w=Q//200; e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same')); return 20*np.log10(e+1e-7)
def limit(x,top=.84): # soft limiter with 3 ms to look ahead
    g=np.minimum(1,top/np.maximum(abs(x),1e-9)); w=260; from scipy.ndimage import minimum_filter1d,uniform_filter1d
    return x*uniform_filter1d(minimum_filter1d(g,w*2),w)
def small(x): # a phone speaker plays nothing under about 200 Hz: turn the lows down until enough is left above, and cut what nobody hears
    x=sosfilt(butter(2,42,'hp',fs=Q,output='sos'),x); lows=sosfiltfilt(butter(2,170,'lp',fs=Q,output='sos'),x); rest=x-lows
    a,b=(lows**2).sum(),(rest**2).sum(); k=min(1,np.sqrt(1.6*b/(a+1e-12))); body=np.tanh(lows/(abs(lows).max()+1e-9)*2.4)*abs(lows).max()*.5; body=sosfiltfilt(butter(2,190,'hp',fs=Q,output='sos'),body) # overtones that let the ear hear the missing lows
    up=lambda y:(lambda P,f:10*np.log10(P[f>250].sum()/P.sum()+1e-9))(abs(np.fft.rfft(y))**2,np.fft.rfftfreq(len(y),1/Q)); lo,bo=max(k,.18),(1-k)
    y=rest+lows*lo+body*bo
    while up(y)<-8 and lo>.004: lo*=.75; bo*=1.12; y=rest+lows*lo+body*bo
    return y
def read(f): d,q=sf.read(f); d=d.mean(1) if d.ndim>1 else d; assert q==Q; return d
def shape(x,target,long,cut=-34,end=-46,pre=.002):
    db=level(x); pk=db.max(); a=int(np.argmax(db>pk+cut)); a=max(0,a-int(pre*Q)); b=len(x)-int(np.argmax((db>pk+end)[::-1])); b=min(b,a+int(long*Q)); y=x[a:b].copy(); i=min(len(y)//4,int(.0015*Q)); o=min(len(y)//2,int(max(.03,min(.35,len(y)/Q*.35))*Q)); y[:i]*=np.linspace(0,1,i); y[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    for _ in range(3): y=limit(y*10**((target-loud(y))/20))
    return y
def mp3(x,name,rate,ch):
    tmp=f'{RAW}/{name}.wav'; sf.write(tmp,x,Q,subtype='FLOAT'); subprocess.run([FF,'-v','error','-y','-i',tmp,'-ac',str(ch),'-c:a','libmp3lame','-b:a',f'{rate}k','-map_metadata','-1',f'{OUT}/{name}.mp3'],check=True); os.remove(tmp)
MARK=.1 # every sprite starts with a click at .1 s. Browsers shift mp3 files by different amounts; sound.js finds the click and corrects it
def sprite(clips,name,rate):
    c=np.zeros(int(.3*Q)); c[int(MARK*Q):int(MARK*Q)+44]=.8; L=[c]; at=.3; ix={}
    for k,x in clips: ix.setdefault(k,[]).append([round(at,4),round(len(x)/Q,4)]); n=int(np.ceil((len(x)/Q+.06)*100)/100*Q); L.append(np.concatenate([x,np.zeros(n-len(x))])); at+=n/Q
    mp3(np.concatenate(L),name,rate,1); print(name,'%.1f s'%at,len(clips),'clips'); return ix
def main():
    index={'mark':MARK,'fx':{},'voice':{},'music':{}}; clips=[]
    for n,(takes,target,long) in USE.items():
        for t in takes.split():
            t,*under=t.split('&'); x=read(f'{RAW}/fx/{n}.{t}.mp3') # 'b1&0': take 0 lies softly under take b1
            for u in under: y=read(f'{RAW}/fx/{n}.{u}.mp3'); k=min(len(x),len(y)); x=x/abs(x).max(); x[:k]+=.5*y[:k]/abs(y).max()
            x=small(x)
            if n=='beam': # a loop of 4 s with a bit of itself before and after, so any cut of that length fits
                s,l,f=int(.75*Q),int(3.6*Q),int(.7*Q); y=x[s:s+l].copy(); u=np.linspace(0,1,f); y[-f:]=y[-f:]*np.cos(u*np.pi/2)+x[s-f+0 if s>=f else 0:][:f]*np.sin(u*np.pi/2) if s>=f else y[-f:]
                if s<f: raise SystemExit('beam: start too early')
                e=np.sqrt(np.convolve(np.tile(y**2,3),np.ones(Q//4)/(Q//4),'same'))[l:2*l]; y*=np.clip(np.median(e)/e,.5,2); y*=10**((target-loud(y))/20); p=int(.15*Q); clips.append((n,np.concatenate([y[-p:],y,y[:p]]))); index['beam']=[.15,l/Q]; continue
            clips.append((n,shape(x,target,long,-16 if n in FAST else -34)))
    index['fx']=sprite(clips,'fx',96); v=[]
    for h,(_,_,W) in VOICE.items():
        for w,L in W.items():
            for j,line in enumerate(L):
                n=f'{h}.{w}{j}'; t=TAKE.get(n,0); x=read(f'{RAW}/voice/{n}.{t}.mp3'); x=sosfilt(butter(2,95,'hp',fs=Q,output='sos'),x); v.append((h+'.'+w,shape(x,{'ult':-15.5,'skill':-17,'hurt':-18.5}.get(w,-18),3.2,FRONT.get(n,-30),-38,.01)))
    index['voice']=sprite(v,'voice',72)
    for n in music.CUT:
        if 'fx' in sys.argv: index['music']=json.load(open(OUT+'/index.json'))['music']; break
        if 'loops' in sys.argv or not os.path.exists(f'{RAW}/loops/{n}.npy'): music.cut(n)
        y=np.load(f'{RAW}/loops/{n}.npy').astype(float); m=y.mean(1); rms=-.691+10*np.log10((kfilter(y[:,0])**2).mean()+(kfilter(y[:,1])**2).mean()); y*=10**((MUS[n]-rms)/20); y=np.stack([limit(y[:,0],.8),limit(y[:,1],.8)],1); p=int(.25*Q)
        mp3(np.concatenate([y[-p:],y,y[:p]]),n,112,2); index['music'][n]={'pre':.25,'len':len(y)/Q,'beat':60/BPM[n]}
    json.dump(index,open(OUT+'/index.json','w'),separators=(',',':')); print('total %.2f MB'%(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1e6))
TAKE={'rhea.hurt0':1}; FRONT={'rhea.ult0':-16}; MUS={'menu':-19,'fight':-16,'rage':-15,'stage':-17}; BPM={n:c[1]*c[5] for n,c in music.CUT.items()}
main()
