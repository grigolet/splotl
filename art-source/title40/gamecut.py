"""gamecut.py <folder> : the other version, music out of the game's own tracks fight and rage (172 beats a minute, both begin on a "one"). Writes gamecut.wav"""
import sys,numpy as np,soundfile as sf; from pathlib import Path; from math import gcd; from scipy.signal import resample_poly,butter,sosfiltfilt
D=Path(sys.argv[1]); A=Path(__file__).resolve().parents[2]/'prototype/audio'; Q=48000; N=int(29.42*Q); B=60/172
def load(f):
    d,r=sf.read(f,dtype='float32'); k=gcd(Q,r); d=d if d.ndim>1 else np.stack([d,d],1); return resample_poly(d,Q//k,r//k,axis=0) if r!=Q else d
def fade(x,a,b): a,b=int(a*Q),int(b*Q); x=x.copy(); x[:a]*=np.linspace(0,1,a)[:,None]; x[-b:]*=np.linspace(1,0,b)[:,None]; return x
fight,rage=load(A/'fight.mp3'),load(A/'rage.mp3'); y=np.zeros((N+4*Q,2))
def put(x,t,g=1.): i=int(t*Q); y[i:i+len(x)]+=x*g
piece=lambda x,beat,n:x[int((.25+beat*B)*Q):int((.25+(beat+n)*B)*Q)]
DROP=14.5; REST=8; stop=DROP-REST*B; n=int(stop/B); start=stop-n*B; F=23*4   # the wings of the sword open at 14.5 s; before that two bars of rest; the loudest bars of fight lead there
put(fade(piece(fight,F-start/B,n+start/B),.004,.03),0)
put(fade(sosfiltfilt(butter(2,300,'lp',fs=Q,output='sos'),piece(fight,F+n,REST),axis=0),.05,.03),stop,.3)
put(fade(piece(rage,28,38),.002,.02),DROP); put(fade(load(D/'last.0.mp3')[:int(1.66*Q)],.002,.8),DROP+38*B,1.3)
sf.write(D/'gamecut.wav',y[:N],Q)
