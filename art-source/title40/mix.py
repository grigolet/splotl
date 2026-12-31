"""mix.py <folder with the sounds, among them four of the game: skill_oren2.n1, veil.b1, pane_break.n1, pane.n1 from art-source/audio/raw/fx> : lays music and effects under the film and writes the sound into prototype/title/dawn.mp4 (the picture stays as it is)"""
import sys,subprocess as X,numpy as np,soundfile as sf,imageio_ffmpeg; from pathlib import Path; from math import gcd; from scipy.signal import resample_poly,butter,sosfiltfilt
D=Path(sys.argv[1]); MUSIC=(sys.argv[2:3] or ['fit.wav'])[0]; V=Path(__file__).resolve().parents[2]/'prototype/title/dawn.mp4'; Q=48000; LEN=29.42; N=int(LEN*Q)
def load(f):
    d,r=sf.read(D/(f if f[-4:] in('.mp3','.wav') else f+'.mp3'),dtype='float32'); d=d if d.ndim>1 else np.stack([d,d],1); k=gcd(Q,r); return resample_poly(d,Q//k,r//k,axis=0) if r!=Q else d
def fade(x,a,b): a,b=int(a*Q),int(b*Q); x=x.copy(); a and x.__setitem__(slice(0,a),x[:a]*np.linspace(0,1,a)[:,None]); b and x.__setitem__(slice(-b,None),x[-b:]*np.linspace(1,0,b)[:,None]); return x
m=load(MUSIC); m=fade(m,.002,.01); m*=10**(-14/20)/np.sqrt((m[:10*Q]**2).mean()); m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N]
r=load('roll.2')[:int(2.4*Q)]; r=r*10**(np.linspace(-20,0,len(r))/20)[:,None]; r*=10**(-12/20)/np.sqrt((r[-Q//4:]**2).mean()); i=int(14.5*Q)-len(r); m[i:i+len(r)]+=fade(r,.05,.01)   # a drum roll grows until the wings of the sword open (14.5 s)
# (sound, moment in the film, which second of the sound falls on it, loudness dB, from, to in the sound, side -1..1)
CUE=[('run.0',.0,.0,-24,0,2.0,-.3),('splash.0',.5,.1,-23,0,1.2,.1),('splash.0',1.12,.1,-20,0,1.2,.5),
('wave.0',2.73,.34,-13,0,1.4,.2),('ice.1',4.04,.33,-17,0,1.3,.3),('fire.0',4.75,.30,-17,0,1.1,0),('shatter.0',5.14,.03,-14,0,1.4,.2),('boom.1',5.16,.05,-17,0,1.0,.2),
('charge.1',6.3,.95,-17,0,1.0,0),('beam.0',6.31,.06,-18,0,3.2,.2),('skill_oren2.n1',6.98,.0,-14,0,1.4,0),('veil.b1',6.98,.0,-14,0,1.2,0),('beam.1',9.0,.4,-20,0,1.95,.2),('crack.0',10.05,.55,-20,0,1.2,0),('pane_break.n1',10.58,.0,-15,0,1.1,-.2),('veil.b1',10.58,.0,-15,0,1.2,0),('boom.0',10.86,.03,-14,0,1.8,.5),
('fly2.0',11.7,.3,-18,0,1.4,0),('rings.0',12.95,.25,-20,0,2.0,0),('rings.1',13.75,.3,-20,0,1.6,0),('sword2.0',14.46,.1,-14,0,1.8,0),('boom.1',14.5,.05,-19,0,1.5,0),
('swing.0',15.58,.16,-14,0,.8,0),('fall.0',16.4,.3,-15,0,1.8,-.2),('pierce.1',17.67,.07,-10,0,2.2,0),('blast.1',17.67,.2,-17,0,1.2,0),('crumble.0',18.15,.07,-18,0,2.4,0),('splash.0',19.32,.05,-13,0,1.2,0),('crumble.1',19.65,.3,-15,0,1.7,.1),
('blast.0',21.0,.04,-9,0,3.4,0),('descend.0',23.2,.72,-17,0,1.9,0),('land2.0',24.1,.05,-17,0,1.5,0),('fire.1',25.0,.22,-19,0,1.1,-.5),('pane.n1',25.75,.0,-21,0,1.0,.4),('water.0',26.25,.22,-19,0,.9,.5),('swing.1',27.0,.06,-19,0,.8,.6),('falcon.0',27.7,.3,-19,0,1.2,.6)]
fx=np.zeros((N+6*Q,2)); duck=np.zeros(N+6*Q)
for n,t,at,db,a,b,p in CUE:
    y=load(n)
    y=fade(y[int(a*Q):int(b*Q)],.004,.12); w=int(.2*Q); pw=np.convolve((y**2).mean(1),np.ones(w)/w).max(); y=y*10**(db/20)/np.sqrt(pw)*[1-max(0,p)*.6,1+min(0,p)*.6]
    i=int((t-at)*Q); y=y[-i:] if i<0 else y; i=max(0,i); fx[i:i+len(y)]+=y
    if db>=-15: j=int(t*Q); r=np.arange(int(.7*Q))/Q; duck[j:j+len(r)]=np.maximum(duck[j:j+len(r)],(1-np.exp(-r/.006))*np.exp(-r/.28)*(.5 if db>-12 else .35))
fx=fx[:N]; hp=butter(2,55,'hp',fs=Q,output='sos'); y=m*10**(-4/20)*(1-duck[:N,None])+fx; y=sosfiltfilt(hp,y,axis=0)
y=fade(y,.003,.45); y*=1.25; k=.6; y=np.where(abs(y)>k,np.sign(y)*(k+(1-k)*.93*np.tanh((abs(y)-k)/(1-k))),y)
sf.write(D/'mix.wav',y,Q); lev=lambda s:[int(round(10*np.log10((s[i:i+Q//2]**2).mean()+1e-9))) for i in range(0,N-Q//4,Q//2)]
print('all  ',*lev(y)); print('music',*lev(m)); print('fx   ',*lev(fx)); print('peak',abs(y).max(),'over .6: %.2f%%'%(100*(abs(y)>.6).mean()))
F=imageio_ffmpeg.get_ffmpeg_exe(); o=D/'dawn.mp4'; X.run([F,'-loglevel','error','-y','-i',str(V),'-i',str(D/'mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','112k','-movflags','+faststart',str(o)],check=True); T=Path(sys.argv[3]) if len(sys.argv)>3 else V; T.write_bytes(o.read_bytes()); print(T.stat().st_size/1e6,'MB')
