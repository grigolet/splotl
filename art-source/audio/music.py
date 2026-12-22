# music.py [name...]: cuts a loop out of each bought track. The end repeats the beginning: both sides of the seam are the same place of the bar and are blended
# just before a strong beat. Writes <raw>/loops/<name>.npy (stereo, 44.1 kHz) and a report line.
import sys,os,json,numpy as np,soundfile as sf; from scipy.signal import resample_poly
from fal import T; RAW=os.environ.get('RAW',T+'audio-raw'); Q=44100
# take, beats per minute (measured), beats per phrase, wanted seconds, search window for the start, new speed (also moves the pitch)
CUT={ 'fight':('fight.0',126.7,16,53,(18,24),134.23/126.7), 'rage':('rage.0',124.87,32,61,(12,150),134.23/124.87), 'menu':('menu.0',82.55,16,81,(18,72),1), 'stage':('stage.0',114.05,24,76,(4,46),1) }
def frames(m,h,N=2048):
    F=np.lib.stride_tricks.sliding_window_view(m,N)[::h]; w=np.hanning(N).astype('f'); return np.concatenate([abs(np.fft.rfft(F[i:i+3000]*w)) for i in range(0,len(F),3000)])
def onset(m,h): X=np.log1p(20*frames(m,h,1024)); X=np.stack([X[:,a:b].mean(1) for a,b in((0,4),(4,10),(10,30),(30,90),(90,250),(250,513))],1); return np.maximum(0,np.diff(X,axis=0,prepend=X[:1])).sum(1)
def cut(name):
    take,bpm,phrase,want,(lo,hi),speed=CUT[name]; d,_=sf.read(f'{RAW}/music/{take}.mp3',dtype='float32'); m=d.mean(1)
    h=2205; X=frames(m,h); fr=np.fft.rfftfreq(2048,1/Q); B=np.geomspace(60,12000,31); E=np.stack([np.log1p(10*X[:,(fr>=a)&(fr<b+22)].mean(1)) for a,b in zip(B,B[1:])],1); E=(E-E.mean(0))/(E.std(0)+1e-6)
    c=np.concatenate([[0],np.cumsum(m.astype(float)**2)]); ii=np.arange(0,len(m),h); a_=np.maximum(0,ii-Q*3//2); b_=np.minimum(len(m),ii+Q*3//2); lev=10*np.log10((c[b_]-c[a_])/(b_-a_)+1e-9)
    unit=phrase*60/bpm; best=[]
    for k in range(max(1,int((want-12)/unit)),int((want+8)/unit)+1):
        L=k*unit
        for j in(-2,-1,0,1,2):
            n=int(round(L*Q/h))+j; D=((E[:-n]-E[n:])**2).mean(1); C=np.convolve(D,np.ones(120)/120,'same') # 6 s round the seam
            for i in range(int(lo*20),min(int(hi*20),len(C)-60)):
                if (i+n+40)>=len(lev): break
                quiet=max(0,np.median(lev[i:i+n])-lev[i:i+n].min()-4); quiet>9 and name!='menu' or best.append((C[i]+.05*quiet+.004*abs(L-want),i*h/Q,n*h/Q))
    best.sort(); pick=[]
    for c,t,L in best:
        if all(abs(t-p[1])>1 or abs(L-p[2])>1 for p in pick): pick.append((c,t,L))
        if len(pick)==4: break
    on=onset(m,128); f=Q/128; out=None
    for c,t,L in pick:
        a=int(t*f); s=a+int(np.argmax(on[a:a+int(60/bpm*2.2*f)])) # a strong beat close by
        A=on[s-int(1.5*f):s+int(2.5*f)]; best2=max(range(-10,11),key=lambda j:float(np.corrcoef(A,on[s-int(1.5*f)+int(L*f)+j:][:len(A)])[0,1])) ; r=float(np.corrcoef(A,on[s-int(1.5*f)+int(L*f)+best2:][:len(A)])[0,1])
        s0=s*128+512-900; n=(int(L*f)+best2)*128; w=m[s0-3000:s0+9000]; j=max(range(-200,201),key=lambda j:float(np.dot(w,m[s0-3000+n+j:][:len(w)]))) ; n+=j
        if out is None or r-c*.3>out[0]: out=(r-c*.3,s0,n,r,c)
    _,s0,n,r,c=out; x=int(60/bpm*Q*.5); y=d[s0:s0+n].copy(); u=np.linspace(0,1,x)[:,None].astype('f'); g0,g1=(np.cos(u*np.pi/2),np.sin(u*np.pi/2)) if r<.5 else (1-u,u) # equal power where the two sides differ
    y[-x:]=y[-x:]*g0+d[s0-x:s0]*g1
    if speed!=1: # play a whole number of rounds so the ends stay continuous
        k=int(round(len(y)/speed)); pad=4096; z=np.concatenate([y[-pad:],y,y[:pad]]); p=np.arange(-pad,len(y)+pad); q=np.arange(k)*(len(y)/k)
        Z=np.fft.rfft(y,axis=0); K=np.zeros((k//2+1,2),complex); e=min(len(Z),len(K)); K[:e]=Z[:e]; y=(np.fft.irfft(K,k,axis=0)*k/len(z[pad:-pad])).astype('f')
    os.makedirs(RAW+'/loops',exist_ok=True); np.save(f'{RAW}/loops/{name}.npy',y); beat=60/bpm/speed
    print(f'{name}: from {s0/Q:.2f} s, {len(y)/Q:.2f} s = {len(y)/Q/beat:.2f} beats of {60/beat:.1f} per minute, seam match {r:.2f}, difference {c:.2f}, level every 5 s:',*[int(round(20*np.log10(np.sqrt((y[i:i+5*Q]**2).mean())))) for i in range(0,len(y)-Q,5*Q)]); return dict(len=len(y)/Q,beats=round(len(y)/Q/beat),bpm=60/beat)
if __name__=='__main__':
    for n in sys.argv[1:] or CUT: cut(n)
