# Measures every sound of the game, because nobody who builds it may be able to hear it. Needs numpy, scipy, soundfile. audio.py [-v] prints every line.
import json,os,re,sys,numpy as np,soundfile as sf; from scipy.signal import lfilter
H=os.path.dirname(os.path.abspath(__file__)); D=H+'/../prototype/audio/'; V='-v' in sys.argv; Q=44100; bad=[]; ix=json.load(open(D+'index.json'))
def fail(*a): bad.append(' '.join(map(str,a)))
def kf(x): return lfilter([1,-2,1],[1,-1.98916967,.98919160],lfilter([1.53084123,-2.65097999,1.16907559],[1,-1.66363794,.71259543],x))
def loud(x,win=.2): # loudest 200 ms, K weighted (LUFS-like)
    w=int(win*Q); y=np.concatenate([kf(x)**2,np.zeros(w)]); c=np.concatenate([[0],np.cumsum(y)]); return -.691+10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
def look(x):
    P=abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/Q); w=88; n=len(x)//w; e=10*np.log10((x[:n*w].reshape(n,w)**2).mean(1)+1e-12); return dict(len=len(x)/Q,peak=abs(x).max(),loud=loud(x),lead=np.argmax(e>e.max()-24)*w/Q*1000,cen=(P*f).sum()/P.sum(),phone=10*np.log10(P[f>250].sum()/P.sum()+1e-9),clip=int((abs(x)>=.999).sum()),end=e[-3:].max()-e.max())
def show(n,r): 
    if V: print(f"   {n:20}{r['len']:6.2f} s  peak {r['peak']:.2f}  loud {r['loud']:6.1f}  starts after {r['lead']:4.0f} ms  centre {r['cen']:6.0f} Hz  over 250 Hz {r['phone']:5.1f} dB")
def sheet(k):
    x,q=sf.read(D+k+'.mp3'); assert q==Q; i=int(np.argmax(abs(x[:int(.28*Q)])>.25)); return x,i/Q-ix['mark']
FAST='pistol mob_orb world tide lantern day big_day count gohit facet reed hit hit_tide weak clink jump land dash shard click mob_shot'.split()
QUIET={'tide':-27,'hit':-29,'hit_tide':-29,'reed':-24,'beam':-26,'land':-28,'jump':-27,'click':-26,'haunt':-25,'pistol':-22,'mob_gallop':-23} # played all the time: never louder than this
x,s=sheet('fx'); count=0
if abs(s)>.12: fail('fx.mp3: no click at the start')
for n,L in ix['fx'].items():
    for i,(a,l) in enumerate(L):
        c=x[int((a+s)*Q):int((a+s+l)*Q)]; r=look(c); show(f'{n}.{i}',r); count+=1
        if r['loud']<-36: fail(n,i,'nearly silent',round(r['loud'],1))
        if r['loud']>QUIET.get(n,-11.5): fail(n,i,'too loud',round(r['loud'],1))
        if r['clip'] or r['peak']>.98: fail(n,i,'clipped',round(r['peak'],2))
        if r['len']>5: fail(n,i,'too long',r['len'])
        if n in FAST and r['lead']>45: fail(n,i,'speaks late',round(r['lead']),'ms')
        if r['phone']<-11: fail(n,i,'a phone speaker cannot play it: only',round(r['phone'],1),'dB over 250 Hz')
        if n!='beam' and r['end']>-22: fail(n,i,'ends suddenly',round(r['end']),'dB')
names=set(ix['fx']); src=open(H+'/../prototype/sound.js').read()
b,l=ix['beam']; a=ix['fx']['beam'][0][0]+s+b; c=x[int(a*Q):][:int((l+.1)*Q)]; seam=abs(c[int(l*Q):int((l+.05)*Q)]-c[:int(.05*Q)]).max()/abs(c).max()
if seam>.25: fail('beam: jump at the seam',round(seam,2))
w=Q//10; e=[20*np.log10(np.sqrt((c[i:i+w]**2).mean())) for i in range(0,int(l*Q)-w,w)]; print(f'beam loop {l:.2f} s, difference at the seam {seam:.3f}, level moves {max(e)-min(e):.1f} dB')
if max(e)-min(e)>7: fail('beam pulses',round(max(e)-min(e),1),'dB')
for n in 'mob_lid mob_burn mob_dive mob_banner mob_mortar mob_shell mob_gallop mob_lance mob_song mob_orb pistol pickup learn toll chain_snap'.split():
    if n not in ix['fx']: fail('no effect',n)
if len(ix['fx']['pistol'])<2: fail('pistol needs variations')
if ix['fx']['toll'][0][1]<3: fail('toll is no huge bell: too short')
l=ix['loops']['mob_gallop']; a,d=ix['fx']['mob_gallop'][0]; c=x[int((a+s)*Q):][:int(d*Q)]; n=int(l*Q); two=np.zeros(3*n+Q); [two.__setitem__(slice(i*n,i*n+len(c)),two[i*n:i*n+len(c)]+c) for i in range(3)] # started three times in a row, as the game does it
e=lambda y:np.sqrt((y[:len(y)//2205*2205].reshape(-1,2205)**2).mean(1)); m=e(two[n//2:n//2+2*n]); print(f'gallop: a stride of {l:.2f} s, quietest 50 ms {20*np.log10(m.min()/m.max()):.1f} dB, at the join {20*np.log10(e(two[n-3300:n+3300]).max()/m.max()):.1f} dB')
if not .5<l<2 or not l<d<l+.1: fail('gallop: stride',l,d)
if e(two[n-3300:n+3300]).max()<m.max()*.15: fail('gallop: a hole at the join')
x,s=sheet('voice'); sys.path.insert(0,H+'/../art-source/audio'); from orders import VOICE,CALL,LINES,CALM; vc=0; VOICE={h:(a,b,{**W,'ult':W['ult'][3:]}) for h,(a,b,W) in VOICE.items()}; # of the ultimate only the sentence is used, the cries are apart (DROP, CRIES in build.py)
LONG={'enter':.85,'skill':1.45,'ult':2.05,'fall':1.35,'hurt':.55}; level={}
for h,(_,_,W) in VOICE.items():
    for w,T in W.items():
        for i,t in enumerate(T):
            a,l=ix['voice'][f'{h}.{w}'][i]; r=look(x[int((a+s)*Q):int((a+s+l)*Q)]); show(f'{h}.{w}.{i}',r); vc+=1; n=len(re.sub(r'\[.*?\]','',t).strip()); lo,hi=min(.2,.02*n),LONG.get(w,.5+.16*n); level.setdefault(w,[]).append(r['loud'])
            if not lo<l<hi: fail(h,w,i,f'{l:.2f} s for {n} letters')
            if not -22<r['loud']<-10.5: fail(h,w,i,'loudness',round(r['loud'],1))
            if r['peak']>.98: fail(h,w,i,'clipped')
            if r['lead']>90: fail(h,w,i,'silence in front',round(r['lead']),'ms')
for h in CALM: # the cries of rage
    if len(ix['voice'].get(h+'.cry',[]))!=2: fail('cries of',h); continue
    for i,(a,l) in enumerate(ix['voice'][h+'.cry']):
        r=look(x[int((a+s)*Q):int((a+s+l)*Q)]); show(f'{h}.cry.{i}',r); vc+=1; level.setdefault('cry',[]).append(r['loud'])
        if not .9<l<1.5 or not -13<r['loud']<-10 or r['peak']>.98 or r['lead']>90: fail(h,'cry',i,f'{l:.2f} s',round(r['loud'],1),round(r['peak'],2),round(r['lead']),'ms')
for h,L in CALM.items(): # the hero page: calm, never above the music of the menus (its loudest moments are -21 at the usual sliders)
    if len(ix['voice'].get(h+'.pick',[]))!=len(L): fail('hero page: lines of',h); continue
    for i,(a,l) in enumerate(ix['voice'][h+'.pick']):
        r=look(x[int((a+s)*Q):int((a+s+l)*Q)]); show(f'{h}.pick.{i}',r); vc+=1; level.setdefault('pick',[]).append(r['loud'])
        if not .9<l<5 or not -23.5<r['loud']<-20.5 or r['peak']>.98 or r['lead']>700: fail(h,'pick',i,f'{l:.2f} s',round(r['loud'],1),round(r['peak'],2),round(r['lead']),'ms')
for w in CALL: # the announcer
    if 'call.'+w not in ix['voice']: fail('announcer: no',w); continue
    for i,(a,l) in enumerate(ix['voice']['call.'+w]):
        r=look(x[int((a+s)*Q):int((a+s+l)*Q)]); show(f'call.{w}.{i}',r); vc+=1; level.setdefault('call',[]).append(r['loud'])
        if not .2<l<(1.2 if w in('three','two','one','go') else 2.4) or not -15<r['loud']<-10 or r['peak']>.98 or r['lead']>90: fail('announcer',w,i,f"{l:.2f} s",round(r['loud'],1),round(r['peak'],2),round(r['lead']),'ms')
if missing:=[f'{h}.{w}' for h,(_,_,W) in VOICE.items() for w,T in W.items() if len(ix['voice'][f'{h}.{w}'])!=len(T)]: fail('not as many takes as lines',missing)
x,s=sheet('lines') # the prologue: spoken, so slower and a little softer than the shouts of the fight
if set(LINES)!=set(ix['lines']): fail('prologue: lines and orders differ',set(LINES)^set(ix['lines']))
for w,(a,l) in ix['lines'].items():
    r=look(x[int((a+s)*Q):int((a+s+l)*Q)]); show('line '+w,r); n=len(re.sub(r'\[.*?\]','',LINES[w][2]).strip()); level.setdefault('line',[]).append(r['loud'])
    if not .045*n<l<.13*n+.5 or not -17<r['loud']<-12.5 or r['peak']>.98 or r['lead']>90 or r['phone']<-6: fail('line',w,f'{l:.2f} s for {n} letters',round(r['loud'],1),round(r['peak'],2),round(r['lead']),'ms',round(r['phone'],1))
m={w:float(np.median(v)) for w,v in level.items()}; print('voices, usual loudness:',*[f'{w} {v:.1f}' for w,v in m.items()])
if not (m['ult']>m['skill']>m['enter'] and m['fall']>m['enter'] and m['call']>m['skill']): fail('voices: ultimate, fall and announcer must stand out')
if ix['music']['fight']['beat']!=ix['music']['rage']['beat']: fail('fight and rage have different speeds')
for n,(a,z) in {'fight':(160,175),'rage':(160,175),'menu':(100,110),'stage':(140,150),'causeway':(147,153),'foundry':(160,172),'ramparts':(157,163),'prologue':(110,125),'gate':(135,145)}.items():
    if not a<=60/ix['music'][n]['beat']<=z: fail(n,'speed',60/ix['music'][n]['beat'])
edge={}
for n,M in ix['music'].items():
    x,q=sf.read(D+n+'.mp3'); L=int(round(M['len']*Q)); a=int((M['pre']+M.get('intro',0))*Q); m=x.mean(1); k=kf(m); w=int(.05*Q); lp=np.concatenate([m[a:a+L],m[a:a+L]]) # (wrap below: only under 4 kHz, an mp3 does not keep the exact wave of cymbals) what the ear gets round the seam
    F=np.array([abs(np.fft.rfft(lp[i:i+2048]*np.hanning(2048))) for i in range(0,len(lp)-2048,512)]); fl=np.maximum(0,np.diff(np.log1p(20*F),axis=0)).sum(1); j=L//512; near=fl[j-5:j+3].max(); rank=(np.lib.stride_tricks.sliding_window_view(fl[:j-8],8).max(1)<near).mean()
    step=abs(m[a+L-1]-m[a]); typical=np.percentile(abs(np.diff(m)),99.9); lo=lfilter(np.ones(9)/9,1,m); wrap=np.sqrt(((lo[a+L:a+L+w]-lo[a:a+w])**2).mean()/(lo[a:a+w]**2).mean()); rms=-.691+10*np.log10(2*(k[a:a+L]**2).mean()); lev=[20*np.log10(np.sqrt((m[i:i+3*Q]**2).mean())) for i in range(a,a+L-3*Q,3*Q)]; beats=M['len']/M['beat']
    print(f"music {n:6}{M['len']:6.2f} s  {60/M['beat']:.1f} beats per minute, {beats:.2f} beats  loud {rms:.1f}  peak {abs(x).max():.2f}  quietest 3 s {min(lev)-np.median(lev):.1f} dB  seam: step {step/typical:.2f} of a usual step, change stronger than {rank*100:.0f}% of the track, repeat differs {wrap:.3f}  {os.path.getsize(D+n+'.mp3')/1e6:.2f} MB")
    P=abs(np.fft.rfft(m[a:a+20*Q]))**2; f=np.fft.rfftfreq(20*Q,1/Q); edge[n]=(10*np.log10(P[f>1500].sum()/P.sum()),rms); phone=10*np.log10(P[f>250].sum()/P.sum())
    if M.get('intro') and not rms+20*np.log10(np.sqrt((m[int(M['pre']*Q):][:5*Q]**2).mean()/(m[a:a+L]**2).mean()))<rms-5: fail(n,'the beginning is not sparse')
    if phone<-9: fail(n,'too little for a phone speaker over 250 Hz',round(phone,1))
    if abs(beats/4-round(beats/4))>.01: fail(n,'not a whole number of bars',beats)
    if step>typical*1.5: fail(n,'click at the seam'); 
    if wrap>.3: fail(n,'the end does not continue as the start')
    if abs(x).max()>=1.02 or rms>-12 or rms<-24: fail(n,'level',round(rms,1),abs(x).max())
    if rank>.995: fail(n,'the seam is a sharper change than anything else in the track')
print('rage against fight: over 1500 Hz %+.1f dB, loudness %+.1f'%(edge['rage'][0]-edge['fight'][0],edge['rage'][1]-edge['fight'][1]))
if edge['rage'][0]<edge['fight'][0]+2 or edge['rage'][1]<edge['fight'][1]+1: fail('rage is not fiercer than fight')
size=sum(os.path.getsize(D+f) for f in os.listdir(D))/1e6; print(f'{count} effects of {len(names)} names, {vc} voice lines, {len(ix["music"])} tracks, {size:.2f} MB')
first=sum(os.path.getsize(D+f) for f in('index.json','fx.mp3','voice.mp3','menu.mp3'))/1e6; print(f'loaded at the start {first:.2f} MB; every other track and the prologue lines only when needed')
if first>5: fail('over 5 MB at the start')
if size>16: fail('over 16 MB')
for b in bad: print('FAIL',b)
if not bad: print('ok audio')
