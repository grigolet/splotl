# One paid request to fal. The key is read at run time from $FAL_KEY_FILE and never stored. Every request adds "name model cost" to the cost log.
import json,os,sys,time,urllib.request as R,urllib.error,threading
T=os.path.expanduser('~/.local/share/splotl-tools/'); LOG=T+'cost.log'; TAG='sound:'; LIMIT=9.00; lock=threading.Lock(); held=[0.]
KEYFILE=os.environ.get('FAL_KEY_FILE','') # where the key lies on this machine; not written down here on purpose
FX='fal-ai/elevenlabs/sound-effects/v2'; TTS='fal-ai/elevenlabs/tts/eleven-v3'; MUSIC='fal-ai/lyria3/pro'
def price(ep,a): return .002*a['duration_seconds'] if ep==FX else len(a['text'])/1e4 if ep==TTS else .08
def spent(): return sum(float(l.split()[-1]) for l in open(LOG) if l.startswith(TAG))
def ask(name,ep,a,out):
    c=price(ep,a)
    with lock:
        if spent()+sum(held)+c>LIMIT: raise SystemExit(f'over the limit: {spent():.3f} spent, {name} costs {c:.3f}')
        held.append(c)
    H={'Authorization':'Key '+open(KEYFILE).read().strip(),'Content-Type':'application/json'}
    def call(u,d=None):
        for n in range(4):
            try: r=R.urlopen(R.Request(u,json.dumps(d).encode() if d is not None else None,H),timeout=90); return json.loads(r.read()),r.headers
            except urllib.error.HTTPError as e:
                if d is None and e.code>=500 and n<3: time.sleep(3); continue
                raise RuntimeError(f'{name}: {e.code} {e.read()[:300]}')
    try:
        q,_=call('https://queue.fal.run/'+ep,a); t=time.time()
        while call(q['status_url'])[0]['status']!='COMPLETED':
            if time.time()-t>900: raise RuntimeError(name+': timeout '+q['request_id'])
            time.sleep(2)
        r,h=call(q['response_url']); u=r['audio']; open(out,'wb').write(R.urlopen(u if isinstance(u,str) else u['url'],timeout=120).read())
        with lock: open(LOG,'a').write(f'{TAG}{name} {ep} {c:.4f}\n')
        return h.get('x-fal-billable-units')
    finally:
        with lock: held.remove(c)
