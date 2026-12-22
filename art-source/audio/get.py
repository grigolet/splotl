# get.py fx|voice|music [name...] [+n]: buys every take that is not there yet. +n: n more takes of the given names.
import sys,os; from concurrent.futures import ThreadPoolExecutor as P; from fal import *; from orders import *
RAW=os.environ.get('RAW',T+'audio-raw'); kind=sys.argv[1]; more=sum(int(a) for a in sys.argv[2:] if a[0]=='+'); names=[a for a in sys.argv[2:] if a[0]!='+']; jobs=[]; os.makedirs(f'{RAW}/{kind}',exist_ok=True)
def add(n,ep,a,takes):
    for i in range(takes):
        f=f'{RAW}/{kind}/{n}.{i}.mp3'
        if not os.path.exists(f): jobs.append((f'{n}.{i}',ep,a,f))
ok=lambda n:not names or n in names
if kind=='fx':
    for n,(_,s,k) in FX.items():
        if ok(n): add(n,'fal-ai/elevenlabs/sound-effects/v2',dict(text=prompt(n),duration_seconds=s,prompt_influence=.5,loop=n=='beam'),k+more)
if kind=='voice':
    for h,(v,st,W) in VOICE.items():
        for w,L in W.items():
            for j,t in enumerate(L):
                n=f'{h}.{w}{j}'
                if ok(n): add(n,TTS,dict(text=t,voice=v,stability=st),1+more)
if kind=='music':
    for n,t in MUSIC.items():
        if ok(n): add(n,'fal-ai/minimax-music/v2.6',dict(prompt=t,is_instrumental=True),1+more)
cost=sum(price(j[1],j[2]) for j in jobs); print(len(jobs),'requests, $%.3f'%cost,'spent so far $%.3f'%spent())
if os.environ.get('DRY'): sys.exit()
def go(j):
    try: ask(*j)
    except BaseException as e: print('failed',j[0],e)
with P(6) as p: [*p.map(go,jobs)]
print('spent $%.3f'%spent())
