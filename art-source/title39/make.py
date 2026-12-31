"""make.py <folder> <model: fast|std|kling> <film> ... : one film of 15 s per name. Needs FAL_KEY_FILE."""
import sys,os,json,time,base64,io,urllib.request as R
from pathlib import Path
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from prompts import *
K=open(os.environ['FAL_KEY_FILE']).read().strip(); T=Path(__file__).resolve().parents[2]; D,M,*W=sys.argv[1:]; D=Path(D); HD={'Authorization':'Key '+K,'Content-Type':'application/json'}
def call(u,d=None): r=R.urlopen(R.Request(u,json.dumps(d).encode() if d is not None else None,HD),timeout=120); return json.loads(r.read()),r.headers
def uri(p,w):
    i=Image.open(p).convert('RGB'); i.thumbnail((w,w*2)); b=io.BytesIO(); i.save(b,'JPEG',quality=92); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def one(f):
    still,hs,place,shots=FILMS[f]; pics=[T/'prototype/img/boss-monolith.webp']+[T/f'art-source/anime/full-{h}.webp' for h in hs]+[T/f'art-source/title38/stills/{still}.webp']; U=[uri(p,1000) for p in pics]; o=D/f'{f}-{M}.mp4'
    if M=='kling':
        ep='fal-ai/kling-video/o3/pro/reference-to-video'; names=[('Monolith',)]+[WHO[h] for h in hs]; t=place+' '+' '.join(shots)
        a=dict(prompt=("@Image1 is the Monolith, "+', '.join(f'@Image{i} is {WHO[h][0]}' for i,h in enumerate(hs[:6],2))+'. '+'2D anime battle, black ink lines, flat colours, extremely fast hard cuts, every attack visibly hits the giant, whole figures, same clothes as in the images, no text. '+t)[:2490],image_urls=U[:7],duration='15',aspect_ratio='16:9',shot_type='intelligent',generate_audio=False)
    else: ep='bytedance/seedance-2.0/'+('fast/' if M=='fast' else '')+'reference-to-video'; a=dict(prompt=prompt(f),image_urls=U,resolution='720p',duration='15',aspect_ratio='21:9',generate_audio=False)
    try:
        q,_=call('https://queue.fal.run/'+ep,a); t=time.time(); print(f,M,q['request_id'],flush=True)
        while call(q['status_url'])[0]['status']!='COMPLETED':
            if time.time()-t>1500: raise Exception('timeout')
            time.sleep(4)
        r,h=call(q['response_url']); u=h.get('x-fal-billable-units'); o.write_bytes(R.urlopen(r['video']['url'],timeout=200).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'{o.name} {ep} {dict(fast=3.63,std=4.55,kling=1.68)[M]}\n'); print(o.name,u,round(time.time()-t),'s',flush=True)
    except Exception as e: print('FAIL',f,M,str(e)[:200],getattr(e,'read',lambda:b'')()[:500],flush=True)
with ThreadPoolExecutor(4) as X: list(X.map(one,W))
