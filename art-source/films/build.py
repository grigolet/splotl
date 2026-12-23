# build.py <folder with k-<id>.mp4>: cuts the entrance films, writes prototype/film/<id>.webm (VP9) and .mp4 (H.264, for browsers without VP9), 600 x 1000.
# Made with fal-ai/kling-video/v3/pro/image-to-video ($0.70 a film) from a first picture (start-<id>.webp) and the painting of the hero page as the last one, so the breathing figure takes over without a jump. Prompts: prompts.py
import sys,subprocess,os,imageio_ffmpeg; F=imageio_ffmpeg.get_ffmpeg_exe(); H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/../../prototype/film/'; SRC=sys.argv[1]; only=sys.argv[2:]
CUT={'rhea':(.15,4.75,1.12),'oren':(.2,4.55,1.1),'tali':(.7,4.75,1.0),'ilvara':(.85,4.75,1.0),'nyra':(.4,4.85,1.1),'lumi':(.2,4.7,1.12)} # from, to, how much faster
for h,(a,b,k) in CUT.items():
    if only and h not in only: continue
    base=[F,'-v','error','-y','-ss',str(a),'-to',str(b),'-i',f'{SRC}/k-{h}.mp4','-an','-vf',f'setpts=PTS/{k},scale=600:1000:flags=lanczos','-r',str(round(24*k,2))]
    subprocess.run(base+['-c:v','libvpx-vp9','-crf','36','-b:v','0','-row-mt','1','-cpu-used','3','-g','240','-pix_fmt','yuv420p',OUT+h+'.webm'],check=True)
    subprocess.run(base+['-c:v','libx264','-crf','25','-preset','slow','-movflags','+faststart','-pix_fmt','yuv420p',OUT+h+'.mp4'],check=True)
    print(h,f'{(b-a)/k:.2f} s',*[f'{os.path.getsize(OUT+h+e)//1024} KB' for e in('.webm','.mp4')],flush=True)
