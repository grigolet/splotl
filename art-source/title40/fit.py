"""fit.py <folder> : dnb.0 (music2.py) fitted to the film: less silence, so that the beat drops in at 14.5 s, and one bar twice, so that the last hit falls on the whole team. Writes fit.wav"""
import sys,numpy as np,soundfile as sf; from pathlib import Path; from scipy.signal import butter,sosfilt
D=Path(sys.argv[1]); x,Q=sf.read(D/'dnb.0.mp3'); m=x.mean(1); DROP=15.352; F=14.5
on=np.maximum(0,np.diff(np.log(1e-4+np.convolve(sosfilt(butter(2,1500,'hp',fs=Q,output='sos'),m)**2,np.ones(480)/480,'same')[::240]),prepend=0)); f=Q/240   # beats: how the hits repeat
seg=on[int(15.4*f):int(25.5*f)]; best=max((sum(np.dot(seg[:-int(k*60/b*f)],seg[int(k*60/b*f):])/len(seg) for k in(4,8,12)),b) for b in np.arange(160,185,.1)); bpm=best[1]; bar=240/bpm; print('beats a minute %.1f'%bpm)
n=int(bar*Q); w=int(.12*Q); c=[]   # the place where the sound one bar later is most alike
for t in np.arange(17,25-bar,.005): i=int(t*Q); a,b=m[i:i+w],m[i+n:i+n+w]; c.append((np.corrcoef(a,b)[0,1],t))
r,t=max(c); print('one bar twice from %.2f s, likeness %.2f'%(t,r)); i=int(t*Q); k=int(.03*Q); u=np.linspace(0,1,k)[:,None]
y=np.concatenate([x[:i+n],x[i+n:i+n+k]*(1-u)+x[i:i+k]*u,x[i+k:]])
q=int((DROP-F)*Q); a=int(13.0*Q); y=np.concatenate([y[:a],y[a+q:]])
e=np.sqrt(np.convolve((y**2).mean(1),np.ones(Q//2)/(Q//2),'same')); ref=np.sqrt((y[:10*Q]**2).mean()); y=y*np.minimum(1,1.12*ref/np.maximum(e,1e-6))[:,None]   # no part much louder than the beginning
sf.write(D/'fit.wav',y,Q); L=lambda a,b:' '.join(f'{t:.2f}:{10*np.log10((y[int(t*Q):int((t+.04)*Q)]**2).mean()+1e-9):.0f}' for t in np.arange(a,b,.04)); print(L(13.7,14.8)); print(L(26.6,27.6))
