"""make.py key|clip <folder> <film>-<n> ... : makes the missing stills or clips. Needs FAL_KEY_FILE. Appends what it costs to cost.log."""
import sys,os,json,time,base64,io,urllib.request as R
from pathlib import Path
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from prompts import *
K=open(os.environ['FAL_KEY_FILE']).read().strip(); T=Path(__file__).resolve().parents[2]; what,D,*W=sys.argv[1:]; D=Path(D); HD={'Authorization':'Key '+K,'Content-Type':'application/json'}
def call(u,d=None): r=R.urlopen(R.Request(u,json.dumps(d).encode() if d is not None else None,HD),timeout=90); return json.loads(r.read()),r.headers
def uri(p,w):
    i=Image.open(p).convert('RGB'); i.thumbnail((w,w*2)); b=io.BytesIO(); i.save(b,'JPEG',quality=93); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def run(out,ep,a,cost=None):
    q,_=call('https://queue.fal.run/'+ep,a); t=time.time()
    while call(q['status_url'])[0]['status']!='COMPLETED':
        if time.time()-t>900: raise Exception('timeout '+q['request_id'])
        time.sleep(3)
    r,h=call(q['response_url']); c=cost or h.get('x-fal-billable-units'); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'{out.name} {ep} {c}\n')
    out.write_bytes(R.urlopen(r['video']['url'] if 'video' in r else r['images'][0]['url'],timeout=120).read()); print(out.name,c,round(time.time()-t),'s',flush=True)
def one(w):
    f,n=w.rsplit('-',1); n=int(n); place,shots=FILMS[f]; hs,es,pic,mov=shots[n]
    try:
        if what=='key':
            o=D/f'{w}.png'
            if o.exists(): return
            refs=[T/f'art-source/anime/full-{h}.webp' for h in hs]+[T/f'prototype/img/boss-{e}.webp' for e in es if e!='mob']; who='Reference pictures: '+'; '.join(f'{i}. {fill("{"+k+"}")}' for i,k in enumerate(hs+[e for e in es if e!='mob'],1))+'. Take only the figures from them, never their dark background or white outline.'
            run(o,'openai/gpt-image-2.6/sunburst/edit',dict(prompt=STYLE.replace('{who}',who)+place+' '+fill(pic),image_urls=[uri(p,900) for p in refs],image_size=dict(width=1680,height=720),quality='medium',background='opaque',output_format='png'))
        else:
            o=D/f'{w}.mp4'
            if o.exists(): return
            run(o,'fal-ai/bytedance/seedance/v1.5/pro/image-to-video',dict(prompt=MOVE.replace('{n}',place[0].lower()+place[1:].rstrip('.'))+mov,image_url=uri(D.parent/f'key/{w}.png',1680),aspect_ratio='21:9',resolution='720p',duration='4',generate_audio=False),.108)
    except Exception as e: print('FAIL',w,str(e)[:200],getattr(e,'read',lambda:b'')()[:300],flush=True)
with ThreadPoolExecutor(8) as X: list(X.map(one,[f'{f}-{n}' for f in W for n in range(8)] if W and '-' not in W[0] else W))
