"""cut.py <folder with the films> <film> ... : takes the best parts, faster where a shot lingers, and writes prototype/title/<film>.mp4 and .webp"""
import sys,subprocess as X
from pathlib import Path
import imageio_ffmpeg
from PIL import Image
F=imageio_ffmpeg.get_ffmpeg_exe(); D=Path(sys.argv[1]); O=Path(__file__).resolve().parents[2]/'prototype/title'
# (from, to, speed) in seconds of the film as it came from the model
CUT=dict(
relay=[(0,1.25,1.1),(1.25,2.75,1),(2.75,3.9,1.15),(3.9,5.05,1.2),(5.7,7.25,1.3),(7.25,8.45,1.25),(8.45,9.75,1.4),(9.8,10.65,1.35),(10.68,12.05,1.75),(12.08,14.12,1.25)],
# left out: 9.3 to 11.7 (Rhea has the hair of Tali)
sea=[(0,3.25,1.35),(3.5,4.45,1.2),(4.5,6.2,1.2),(6.25,8.2,1.35),(8.25,9.25,1.3),(11.72,13.5,1.35),(13.52,14.5,1)],
# left out: 5.1 to 6.5 (Vesna has the face of Nyra)
storm=[(0,1.15,1.1),(1.17,2.45,1.15),(2.5,5.05,1.25),(6.5,8.22,1.35),(8.3,8.9,1.6),(8.92,10.05,1.15),(10.1,11.7,1.35),(11.72,13.4,1.7),(13.42,15,1.3)],
# left out: 2.3 to 3.7 (Tali has the cape of Rhea) and the hard flashes from 8.4 to 9.5
ink=[(0,1.05,1.05),(1.1,2.3,1.1),(3.7,4.85,1.25),(4.92,5.4,1),(5.45,7.18,1.4),(7.25,8.38,1.25),(9.58,11.2,1.35),(11.27,12.8,1.7),(12.85,14.1,1.1)])
def run(*a): X.run([F,'-loglevel','error','-y',*map(str,a)],check=True)
for f in sys.argv[2:]:
    L=CUT[f]; g=';'.join(f'[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{v},fps=24[p{i}]' for i,(a,b,v) in enumerate(L))+';'+''.join(f'[p{i}]' for i in range(len(L)))+f'concat=n={len(L)}:v=1:a=0,scale=1280:-2:flags=lanczos,setsar=1'
    o=O/f'{f}.mp4'; run('-i',D/f'{f}-fast.mp4','-filter_complex',g,'-an','-c:v','libx264','-preset','slow','-crf','27','-maxrate','2200k','-bufsize','4400k','-pix_fmt','yuv420p','-movflags','+faststart',o)
    p=D/f'{f}.png'; run('-i',o,'-frames:v','1',p); Image.open(p).save(O/f'{f}.webp',quality=72,method=6); print(f,round(sum((b-a)/v for a,b,v in L),1),'s',round(o.stat().st_size/1e6,2),'MB',flush=True)
