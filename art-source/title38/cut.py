"""cut.py <folder with clip/> <film> ... : cuts the 4 s clips into one film of about 30 s without sound: prototype/title/<film>.mp4 (H.264) and .webp (first picture)"""
import sys,subprocess as X
from pathlib import Path
import imageio_ffmpeg
from PIL import Image
F=imageio_ffmpeg.get_ffmpeg_exe(); D=Path(sys.argv[1]); O=Path(__file__).resolve().parents[2]/'prototype/title'; O.mkdir(exist_ok=True); A=(0,4.42); V=1.18
# clip: [(from, to), ...], speed. Everything else: the whole clip, a little faster
CUT={'storm-0':([A],1.1),'storm-1':([A],1.1),'storm-2':([(0,2.8)],1),'storm-3':([A],1.1),'storm-4':([A],1.1),'storm-5':([(0,1.5),(2.65,4.4)],1),'storm-6':([(0,3.3)],1),'storm-7':([A],1.1),
 'ink-0':([A],1.15),'ink-1':([A],1.15),'ink-2':([A],1.1),'ink-3':([A],1.15),'ink-4':([(0,3)],.95),'ink-5':([(0,1.7),(2.9,4.4)],1),'ink-6':([A],1.1),'ink-7':([A],1.05)}
for f in sys.argv[2:]:
    i=[]; g=''; n=0
    for k in range(8):
        i+=['-i',str(D/f'clip/{f}-{k}.mp4')]; parts,v=CUT.get(f'{f}-{k}',([A],V))
        for a,b in parts: g+=f'[{k}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{v},fps=24,scale=1280:560:flags=lanczos,setsar=1[p{n}];'; n+=1
    g+=''.join(f'[p{j}]' for j in range(n))+f'concat=n={n}:v=1:a=0'; run=lambda *a:X.run([F,'-loglevel','error','-y',*a],check=True); m=D/f'out/{f}.mkv'; m.parent.mkdir(exist_ok=True)
    run(*i,'-filter_complex',g,'-an','-c:v','libx264','-preset','veryfast','-crf','12',str(m))
    run('-i',str(m),'-an','-c:v','libx264','-preset','slow','-crf','31','-maxrate','1150k','-bufsize','2300k','-pix_fmt','yuv420p','-movflags','+faststart',str(O/f'{f}.mp4'))
    p=D/f'out/{f}.png'; run('-i',str(m),'-frames:v','1',str(p)); Image.open(p).save(O/f'{f}.webp',quality=72,method=6); print(f,*(f'{q.suffix} {q.stat().st_size/1e6:.2f} MB' for q in sorted(O.glob(f+'.*'))),flush=True)
