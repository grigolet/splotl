# music.py [name...]: cuts a loop out of each bought track. The tempo of these tracks is exact, so everything is counted in bars: find the beat, find the "one", then take a whole
# number of bars whose end sounds like the place before its beginning. Writes <raw>/loops/<name>.npy (stereo, 44.1 kHz, starts on a "one") and a report line.
import sys,os,numpy as np,soundfile as sf; from scipy.signal import butter,sosfilt,sosfiltfilt
from fal import T; RAW=os.environ.get('RAW',T+'audio-raw'); Q=44100
# take, beats per minute, bars in the loop, (correction of the "one" in beats, when the snare is not on two and four). fight and rage must have the same speed: the change happens on the bar
CUT={ 'fight':('fight.n0',172,64), 'rage':('rage.n0',172,32), 'menu':('menu.n1',105,32), 'stage':('stage.n1',145,48,-1),
 # Round 14. The generator does not always keep the tempo it is asked for: these are the speeds found in the takes. foundry is played slower afterwards (SLOW), which also makes it deeper.
 'causeway':('causeway.n2',150,48), 'foundry':('foundry.n1',172.03,48), 'ramparts':('ramparts.n1',162,48), 'prologue':('prologue.n1',120,32), 'gate':('gate.n1',140,40),
 # Round 16, the 60-second stages
 'blitz':('blitz.n1',180,48), 'blitz2':('blitz2.n1',160,40) }
SLOW={'foundry':166/172.03}; INTRO={'prologue':12} # INTRO: everything before the loop is kept and played once; the loop begins at this bar at the latest
def spec(m,h,N=1024): # mean of 6 bands per step
    F=np.lib.stride_tricks.sliding_window_view(m,N)[::h]; w=np.hanning(N).astype('f'); L=[]
    for i in range(0,len(F),3000): X=np.log1p(20*abs(np.fft.rfft(F[i:i+3000]*w))); L.append(np.stack([X[:,a:b].mean(1) for a,b in((0,4),(4,10),(10,30),(30,90),(90,250),(250,513))],1))
    return np.concatenate(L)
def grid(m,bpm): # -> samples per beat, first "one"
    h=64; X=spec(m,h); on=np.maximum(0,np.diff(X,axis=0,prepend=X[:1])); f=Q/h; best=(0,)
    for b in np.arange(bpm-.12,bpm+.121,.01): # the exact speed
        p=60/b*f; k=np.arange(int(len(on)/p)-1)
        ph=np.arange(0,p,2); v=[on[(k*p+a).astype(int)].sum(1).mean() for a in ph]; j=int(np.argmax(v)); best=max(best,(v[j],b,ph[j]))
    _,b,a=best; p=60/b*f; k=np.arange(int(len(on)/p)-2); at=(k*p+a).astype(int); W=int(p*.12); E=np.stack([on[np.maximum(0,at-W//2)+i] for i in range(W)]).max(0) # how strongly each beat starts, per band
    B=np.stack([X[i:i+int(p)].mean(0) for i in at]); jump=np.array([abs(B[max(0,i-4):i].mean(0)-B[i:i+4].mean(0)).sum() if i>3 else 0 for i in range(len(B))]) # new parts begin on a "one"
    z=lambda v:(v-v.mean())/(v.std()+1e-9); low,high=z(E[:,0]+E[:,1]),z(E[:,3]+E[:,4]); s=[(low[i::4].mean()-high[i::4].mean()*.5+z(jump)[i::4].mean()+.5*np.sort(z(jump)[i::4])[-6:].mean(),i) for i in range(4)]; one=max(s)[1]
    return 60/b*Q,(at[one])*h+512,b,[round(float(q[0]),2) for q in s]
def cut(name):
    take,bpm,bars,*fix=CUT[name]; d,_=sf.read(f'{RAW}/music/{take}.mp3',dtype='float32'); m=d.mean(1); beat,one,b,vote=grid(m,bpm); one+=(fix or[0])[0]*beat; bar=beat*4; n=int(round(bars*bar)); X=spec(m,512); f=Q/512; best=[]
    lev=lambda a,z:10*np.log10((m[int(a):int(z)]**2).mean()+1e-9); mid=lev(20*Q,len(m)-20*Q)
    ks=range(1,int((len(m)-one-3*Q)/bar)-bars-1)
    if name in INTRO: quiet=next(k for k in ks if lev(one+k*bar,one+(k+1)*bar)>mid-3); ks=range(quiet,min(INTRO[name],ks.stop-1)+1) # not before the drums are in
    for k in ks: # the bars round the end against the bars round the beginning
        s=one+k*bar; A=X[int((s-2*bar)/Q*Q/512):][:int(4*bar/512)] if s>2*bar else None
        if A is None: continue
        C=X[int((s+n-2*bar)/512):][:len(A)]
        if len(C)<len(A): continue
        q=min(lev(s+i*bar,s+(i+2)*bar) for i in range(bars-1))-mid; best.append((abs(A-C).mean()/X.std()+max(0,-3-q)*.08,k))
    c,k=min(best); s=int(round(one+k*bar)); A=m[s-int(.5*bar):s+int(.5*bar)]
    r=float(np.corrcoef(A,m[s-int(.5*bar)+n:][:len(A)])[0,1]); s-=int(.004*Q); x=int(.03*Q) if r<.5 else int(beat*.5); y=d[s:s+n].copy(); u=np.linspace(0,1,x)[:,None].astype('f'); g0,g1=(np.cos(u*np.pi/2),np.sin(u*np.pi/2)) if r<.5 else (1-u,u); y[-x:]=y[-x:]*g0+d[s-x:s]*g1 # blended just before the "one"
    if name in INTRO: a=int(max(0,one-.004*Q)); first=d[a:s].copy(); first[:200]*=np.linspace(0,1,200)[:,None]; np.save(f'{RAW}/loops/{name}.intro.npy',first)
    os.makedirs(RAW+'/loops',exist_ok=True); np.save(f'{RAW}/loops/{name}.npy',y)
    print(f'{name}: {b:.2f} beats per minute, votes for the "one" {vote}, from {s/Q:.2f} s, {n/Q:.2f} s = {bars} bars, wave match {r:.2f}, difference {c:.2f}, level every 5 s:',*[int(round(20*np.log10(np.sqrt((y[i:i+5*Q]**2).mean())))) for i in range(0,len(y)-Q,5*Q)],flush=True)
def harder(y,beats): # The last 20 seconds must be clearly fiercer than the fight, but every take the generator made was about as dense. So: drums in double time on top, more edge on the guitars, more treble.
    rng=np.random.default_rng(7); n=len(y); st=n/beats/4; lay=np.zeros((n,2)); hp=lambda x,f,o=2:sosfilt(butter(o,f,'hp',fs=Q,output='sos'),x)
    def put(x,at,g,pan=0): i=(int(round(at*st))+np.arange(len(x)))%n; lay[i,0]+=x*g*(1-pan); lay[i,1]+=x*g*(1+pan) # round the seam as well
    t=np.arange(int(.09*Q))/Q; kick=np.sin(2*np.pi*(62*t+150*(1-np.exp(-t/.012))*.012*2))*np.exp(-t/.035)+.55*hp(rng.normal(size=len(t)),2200)*np.exp(-t/.004)
    hats=[hp(rng.normal(size=int(.05*Q)),7000)*np.exp(-np.arange(int(.05*Q))/Q/.013) for _ in range(6)]; t=np.arange(int(1.6*Q))/Q; crash=hp(rng.normal(size=len(t)),3800)*np.exp(-t/.42)*(1-np.exp(-t/.002)); t=np.arange(int(.12*Q))/Q; snare=hp(rng.normal(size=len(t)),1400)*np.exp(-t/.035)*.6+np.sin(2*np.pi*205*t)*np.exp(-t/.03)
    for k in range(beats*4):
        put(hats[k%6],k,(.16,.07,.12,.08)[k%4],.25*(-1)**k)
        if k%2==0 and k%8!=4: put(kick,k,.34 if k%4==0 else .26)
        if k%64==0: put(crash,k,.2,.1)
        if k%32==16: put(crash,k,.12,-.2)
        if k%64>=56: put(snare,k,.08+.03*(k%8),0) # a roll into every fourth bar
    def edge(y): e=np.sqrt((y**2).mean()); mid=sosfiltfilt(butter(2,[700,4500],'bp',fs=Q,output='sos'),y,axis=0); y=y+.55*np.tanh(mid/e*2.2)*e*.7; return y+.6*sosfiltfilt(butter(1,5000,'hp',fs=Q,output='sos'),y,axis=0)
    y=ring(y,edge); return y/np.sqrt((y**2).mean())*.2+lay*.75
def forge(y,beats): # the takes for the foundry had neither anvils nor a choir, so both are laid over it: monks on the key note (D and A, take n4 sings exactly that), swelling every four bars, and anvils between the drums
    n=len(y); e=np.sqrt((y**2).mean()); st=n/beats/4; lay=np.zeros((n,2)); get=lambda f:sf.read(f'{RAW}/fx/{f}.mp3')[0]; one=lambda x:x.mean(1) if x.ndim>1 else x
    hits=[]
    for f,k in(('anvil.n1',1),('anvil.n0',.84),('anvil.n1',.75)): x=one(get(f)); x=np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)[:int(.55*Q)]; x=sosfilt(butter(2,500,'hp',fs=Q,output='sos'),x); hits.append(x/abs(x).max()*np.linspace(1,0,len(x))**.5)
    def put(x,at,g,pan): i=(int(round(at*st))+np.arange(len(x)))%n; lay[i,0]+=x*g*(1-pan); lay[i,1]+=x*g*(1+pan)
    for b in range(beats//4): # one bar = 16 steps
        for at,h,g,p in((6,0,.5,.25),(14,1,.42,-.25))+(((0,2,.6,0),) if b%2==0 else ((10,1,.3,-.3),(11,0,.36,.3)) if b%4==3 else ()): put(hits[h],b*16+at,g*e*5,p)
    c=one(get('monks.n4'))[int(1.6*Q):int(4.8*Q)]; x=int(.6*Q); L=len(c)-x; u=np.sin(np.linspace(0,np.pi/2,x))[:,None][:,0]; long=np.zeros(n+len(c))
    for i in range(0,n,L): z=c.copy(); z[:x]*=u; z[-x:]*=u[::-1]; long[i:i+len(c)]+=z
    long[:len(c)]+=long[n:]; long=long[:n]; long=sosfiltfilt(butter(1,[180,2600],'bp',fs=Q,output='sos'),long); long/=np.sqrt((long**2).mean()); p=np.arange(n)/(st*64)%1; swell=.25+.75*np.sin(np.pi*p)**2
    d=int(.017*Q); lay+=np.stack([long,np.roll(long,d)],1)*(swell*e*.62)[:,None]; return y+lay
def ring(y,f,p=Q): return f(np.concatenate([y[-p:],y,y[:p]]))[p:-p] # filters must not notice the seam
def phone(y,lows): # lows: what is left under 160 Hz; and a little more of 1.5 to 6 kHz
    return ring(y,lambda y:y-(1-lows)*sosfiltfilt(butter(1,160,'lp',fs=Q,output='sos'),y,axis=0)+.3*sosfiltfilt(butter(1,[1500,6000],'bp',fs=Q,output='sos'),y,axis=0))
if __name__=='__main__':
    for n in sys.argv[1:] or CUT: cut(n)
