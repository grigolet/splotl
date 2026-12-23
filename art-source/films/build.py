# build.py <folder with k-<id>.mp4>: cuts the entrance films, writes prototype/film/<id>.webm (VP9) and .mp4 (H.264, for browsers without VP9), 600 x 1000.
# Made with fal-ai/kling-video/v3/pro/image-to-video ($0.70 a film) from a first picture (start-<id>.webp) and the painting of the hero page as the last one, so the breathing figure takes over without a jump. Prompts: prompts.py
import sys,subprocess,os,imageio_ffmpeg; F=imageio_ffmpeg.get_ffmpeg_exe(); H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/../../prototype/film/'; SRC=sys.argv[1]; only=sys.argv[2:]
CUT={'rhea':(0,4.1,1.0),'oren':(.2,4.6,1.1),'tali':(.5,4.7,1.1),'ilvara':(.7,4.6,1.1),'nyra':(.6,4.5,1.1),'lumi':(.45,4.75,1.0)} # from, to, how much faster
HIDE={'lumi':(1.0,1.82,'0xd9a8ff')} # a place where the figure warps is left out, behind a flash of this colour
for h,(a,b,k) in CUT.items():
    if only and h not in only: continue
    e=','.join([f'setpts=PTS/{k}','scale=600:1000:flags=lanczos']); vf=['-vf',e]
    if h in HIDE: x,y,c=HIDE[h]; vf=['-filter_complex',f'[0:v]split[p][q];[p]trim=0:{x-a},setpts=PTS-STARTPTS,fade=out:st={x-a-.1}:d=0.1:color={c}[m];[q]trim={y-a},setpts=PTS-STARTPTS,fade=in:st=0:d=0.18:color={c}[n];[m][n]concat=n=2:v=1,{e}']
    base=[F,'-v','error','-y','-ss',str(a),'-to',str(b),'-i',f'{SRC}/k-{h}.mp4','-an',*vf,'-r',str(round(24*k,2))]
    subprocess.run(base+['-c:v','libvpx-vp9','-crf','36','-b:v','0','-row-mt','1','-cpu-used','3','-g','240','-pix_fmt','yuv420p',OUT+h+'.webm'],check=True)
    subprocess.run(base+['-c:v','libx264','-crf','25','-preset','slow','-movflags','+faststart','-pix_fmt','yuv420p',OUT+h+'.mp4'],check=True)
    print(h,f'{(b-a-(HIDE[h][1]-HIDE[h][0] if h in HIDE else 0))/k:.2f} s',*[f'{os.path.getsize(OUT+h+e)//1024} KB' for e in('.webm','.mp4')],flush=True)
