# again.py [name...] [+n]: buys the later rounds of effects. Second round: files <name>.b0.mp3 and up, round 13: <name>.n0.mp3 and up. +n: n more takes.
import os,sys; from concurrent.futures import ThreadPoolExecutor as P; from fal import ask,spent,T,FX; from orders import AGAIN,NEW,STYLE
RAW=os.environ.get('RAW',T+'audio-raw'); names=[a for a in sys.argv[1:] if a[0]!='+']; more=sum(int(a) for a in sys.argv[1:] if a[0]=='+')
J=[(f'{n}.{m}{i}',FX,dict(text=q+', game sound effect'+('' if n in STYLE else ', no music'),duration_seconds=s,prompt_influence=.45),f'{RAW}/fx/{n}.{m}{i}.mp3') for m,D in(('b',AGAIN),('n',NEW)) for n,(q,s,k) in D.items() if not names or n in names for i in range(k+more)]
def go(j):
    if os.path.exists(j[3]): return
    try: ask(*j)
    except BaseException as e: print('failed',j[0],e)
with P(6) as p: [*p.map(go,J)]
print('spent $%.3f'%spent())
