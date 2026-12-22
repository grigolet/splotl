# Buys the second round. Files are called <name>.b0.mp3 and so on.
import os; from concurrent.futures import ThreadPoolExecutor as P; from fal import ask,spent,T; from orders import AGAIN,S,STYLE
RAW=os.environ.get('RAW',T+'audio-raw'); J=[(f'{n}.b{i}','fal-ai/elevenlabs/sound-effects/v2',dict(text=q+', game sound effect'+('' if n in STYLE else ', no music'),duration_seconds=s,prompt_influence=.45),f'{RAW}/fx/{n}.b{i}.mp3') for n,(q,s,k) in AGAIN.items() for i in range(k)]
def go(j):
    if os.path.exists(j[3]): return
    try: ask(*j)
    except BaseException as e: print('failed',j[0],e)
with P(6) as p: [*p.map(go,J)]
print('spent $%.3f'%spent())
