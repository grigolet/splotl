# get.py fx|voice|line|music [name...] [+n]: buys every take that is not there yet. +n: n more takes of the given names.
import sys,os; from concurrent.futures import ThreadPoolExecutor as P; from fal import *; from orders import *
MODEL='fal-ai/lyria3/pro'
RAW=os.environ.get('RAW',T+'audio-raw'); kind=sys.argv[1]; more=sum(int(a) for a in sys.argv[2:] if a[0]=='+'); names=[a for a in sys.argv[2:] if a[0]!='+']; jobs=[]; os.makedirs(f'{RAW}/{kind}',exist_ok=True)
def add(n,ep,a,takes,mark=''):
    for i in range(takes):
        f=f'{RAW}/{kind}/{n}.{mark}{i}.mp3'
        if not os.path.exists(f): jobs.append((f'{n}.{mark}{i}',ep,a,f))
ok=lambda n:not names or n in names
if kind=='fx':
    for n,(_,s,k) in FX.items():
        if ok(n): add(n,'fal-ai/elevenlabs/sound-effects/v2',dict(text=prompt(n),duration_seconds=s,prompt_influence=.5,loop=n=='beam'),k+more)
if kind=='fx':
    for h,t in CRY.items():
        if ok('rage_'+h) or ok('cry'): add('rage_'+h,'fal-ai/elevenlabs/sound-effects/v2',dict(text=CRYTEXT.format(t),duration_seconds=1.6,prompt_influence=.6),5+more,'b')
if kind=='voice':
    for h,(v,st,W) in VOICE.items():
        for w,L in W.items():
            for j,t in enumerate(L):
                n=f'{h}.{w}{j}'
                if ok(n) or ok(w): add(n,TTS,dict(text=t,voice=v,stability=STAB.get(w,st)),(2 if w in ROUND13 else 1)+more,'n' if w in ROUND13 else '')
    for h,L in PICK.items():
        for j,t in enumerate(L):
            if ok(f'{h}.pick{j}') or ok('pick'): add(f'{h}.pick{j}',TTS,dict(text=t,voice=VOICE[h][0],stability=0.),4+more,'n')
    for h,L in CALM.items():
        for j,t in enumerate(L):
            if ok(f'{h}.calm{j}') or ok('calm'): add(f'{h}.calm{j}',TTS,dict(text=t,voice=VOICE[h][0],stability=.5),3+more,'n')
    for h,L in NAMES.items():
        for j,t in enumerate(L):
            if ok(f'{h}.name{j}') or ok('name'): add(f'{h}.name{j}',TTS,dict(text=t,voice=VOICE[h][0],stability=[0.,.5,.5][j]),4+more,'n')
    for w,t in CALL.items():
        if ok('call.'+w) or ok('call'): add('call.'+w,TTS,dict(text=t,voice=CALLER,stability=0.),3+more,'n')
if kind=='line':
    for n,(h,st,t) in LINES.items():
        if ok(n): add(n,TTS,dict(text=t,voice=VOICE[h][0],stability=st),4+more,'n')
if kind=='music':
    for n,t in MUSIC.items():
        if ok(n): add(n,MODEL,dict(prompt=t),2+more,'n')
cost=sum(price(j[1],j[2]) for j in jobs); print(len(jobs),'requests, $%.3f'%cost,'spent so far $%.3f'%spent())
if os.environ.get('DRY'): sys.exit()
def go(j):
    try: u=ask(*j); os.environ.get('UNITS') and print(j[0],'units',u)
    except BaseException as e: print('failed',j[0],e)
with P(6) as p: [*p.map(go,jobs)]
print('spent $%.3f'%spent())
