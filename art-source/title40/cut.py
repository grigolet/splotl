"""cut.py <folder> [film whose sound is taken over] : takes the best parts of the films and writes prototype/title/dawn.mp4 and .webp"""
import sys,subprocess as X
from pathlib import Path
import imageio_ffmpeg
from PIL import Image
F=imageio_ffmpeg.get_ffmpeg_exe(); D=Path(sys.argv[1]); O=Path(__file__).resolve().parents[2]/'prototype/title'
KL='eq=saturation=1.18:contrast=1.04,'   # Kling is a little paler than Seedance
# (film, from, to, speed) in seconds
CUT=[('a-std',0,2.55,1.25),                     # Tali runs over the sea
('a-kling-hd',1.62,2.86,1),('a-kling-hd',2.88,4.1,1.15),('a-kling-hd',4.12,5.46,1),('a-kling-hd',5.5,6.42,1),   # wave, ice, fire, beam
('rise',0,.2,.6),('rise',.2,2.13,1),('a-std',8.9,10.95,1.3),('throw',.92,1.89,1),  # the shield holds and throws the beam back
('b-std',.25,1.84,1.25),('b-std',1.9,4.19,1),('b-std',4.23,5.0,1),('b-std',5.0,6.06,1),('b-std',6.12,6.82,1.25),   # Sia rises, the sword, the fall
('b-std',6.85,7.45,1),('b-std',7.97,9.6,1.1),('b-std',9.72,10.95,1.05),('b-flash',10.3,11.45,.85),   # the end of the Monolith
('b-std',12.95,15.1,1.15),('end',0,6,1.1)]      # Sia comes down, the team
def run(*a): X.run([F,'-loglevel','error','-y',*map(str,a)],check=True)
N=sorted({c[0] for c in CUT}); I=[x for n in N for x in ('-i',D/f'{n}.mp4')]
g=';'.join(f"[{N.index(n)}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{v},fps=24,{KL if 'kling' in n else ''}scale=1280:548:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:548,setsar=1,format=yuv420p[p{i}]" for i,(n,a,b,v) in enumerate(CUT))+';'+''.join(f'[p{i}]' for i in range(len(CUT)))+f'concat=n={len(CUT)}:v=1:a=0'
o=O/'dawn.mp4'; run(*I,'-filter_complex',g,'-an','-c:v','libx264','-preset','slow','-crf','29','-maxrate','1750k','-bufsize','3500k','-pix_fmt','yuv420p','-movflags','+faststart',o)
# The sound of the film before stays as it is: the lengths have not changed
if len(sys.argv)>2: t=D/'cut.mp4'; run('-i',o,'-i',sys.argv[2],'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',t); o.write_bytes(t.read_bytes())
p=D/'dawn.png'; run('-i',o,'-frames:v','1',p); Image.open(p).save(O/'dawn.webp',quality=72,method=6); print(round(sum((b-a)/v for _,a,b,v in CUT),1),'s',round(o.stat().st_size/1e6,2),'MB')
