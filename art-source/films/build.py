# build.py <folder with k-<id>.mp4: films16 for the films of round 16> [id...]: cuts the entrance films, writes prototype/film/<id>.webm (VP9) and .mp4 (H.264, for browsers without VP9), 600 x 1000.
# Made with fal-ai/kling-video/v3/pro/image-to-video ($0.70 a film) from a first picture (start-<id>.webp) and the painting of the hero page as the last one, so the breathing figure takes over without a jump. Prompts: prompts.py
# The model films everything like slow motion. So every film gets a new clock (round 17): where little moves it runs up to 3 times as fast, at a blow less, and it settles at the end. A new frame is the mean of the old ones it covers, which is the blur of a real fast camera.
import sys,subprocess,os,numpy as np,imageio_ffmpeg; F=imageio_ffmpeg.get_ffmpeg_exe(); H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/../../prototype/film/'; SRC=sys.argv[1]; only=sys.argv[2:]
CUT={'rhea':(.35,4.3),'oren':(1.0,4.5),'tali':(.4,4.6),'ilvara':(.45,4.6),'ilvara-emerald':(.45,4.6),'nyra':(.5,4.6),'lumi':(.5,4.5),'casimir':(.4,4.5),'aurel':(.3,4.6),'vesna':(.3,4.5)} # from, to, in the bought film
HIDE={'aurel':(2.4,3.62,(0x8f,0xd2,0xff))} # a place where the figure warps is left out, behind a flash of this colour
SLOW,FAST,LEN,FPS,W,HH=1.45,3.0,2.15,30,600,1000 # speeds, length in seconds, pictures per second
for h,(a,b) in CUT.items():
    if only and h not in only: continue
    raw=subprocess.run([F,'-v','error','-ss',str(a),'-to',str(b),'-i',f'{SRC}/k-{h}.mp4','-an','-vf',f'scale={W}:{HH}:flags=lanczos','-r','24','-pix_fmt','rgb24','-f','rawvideo','-'],check=True,capture_output=True).stdout
    v=np.frombuffer(raw,'u1').reshape(-1,HH,W,3); t=a+np.arange(len(v))/24; cut=None
    if h in HIDE: x,y,c=HIDE[h]; keep=(t<x)|(t>=y); cut=int((t<x).sum()); v=v[keep]
    n=len(v); s=v[:,::8,::8].astype('f4').mean(3); m=np.concatenate([[0],abs(np.diff(s,axis=0)).mean((1,2))]); m[0]=m[1]
    if cut: m[cut]=m[cut-1]
    m=np.convolve(np.pad(m,3,mode='edge'),np.ones(7)/7,'valid'); sp=np.clip(np.median(m)/np.maximum(m,1e-3)*2.1,SLOW,FAST); sp=np.convolve(np.pad(sp,4,mode='edge'),np.ones(9)/9,'valid')
    end=np.clip((n-1-np.arange(n))/9,0,1); sp=sp*end+1.15*(1-end) # settles into the painting
    k=1.
    for _ in range(30): d=1/24/np.maximum(1,sp*k); k*=(d.sum()/LEN)**.8
    T=np.concatenate([[0],np.cumsum(1/24/np.maximum(1,sp*k))]); N=int(T[-1]*FPS); out=[]
    for i in range(N):
        p,q=np.interp([i/FPS,(i+.62)/FPS],T,np.arange(n+1)); q=max(q,p+.02); ks=np.arange(int(p),min(n,int(np.ceil(q)))); w=np.array([min(q,j+1)-max(p,j) for j in ks]); f=np.tensordot(w/w.sum(),v[ks].astype('f4'),1) if len(ks)>1 else v[min(n-1,int(p))].astype('f4')
        if cut: d=i/FPS-T[cut]; f=f+(np.array(c,'f4')-f)*(np.clip(1+d/.07,0,1) if d<0 else np.clip(1-d/.16,0,1))
        out.append(np.clip(f,0,255).astype('u1').tobytes())
    out=b''.join(out+[v[-1].tobytes()]*6) # it stands still while it melts into the painting
    base=[F,'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-']
    for e,o in(('.webm',['-c:v','libvpx-vp9','-crf','34','-b:v','0','-row-mt','1','-cpu-used','3','-g','240','-pix_fmt','yuv420p']),('.mp4',['-c:v','libx264','-crf','24','-preset','slow','-movflags','+faststart','-pix_fmt','yuv420p'])): subprocess.run(base+o+[OUT+h+e],input=out,check=True)
    print(h,f'{(N+6)/FPS:.2f} s of {n/24:.2f}, speed {(sp*k).min():.1f} to {(sp*k).max():.1f}',*[f'{os.path.getsize(OUT+h+e)//1024} KB' for e in('.webm','.mp4')],flush=True)
