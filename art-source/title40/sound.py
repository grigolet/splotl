"""Round 41, sound of the film: buys music (ElevenLabs music v2.5, a plan with exact lengths) and single effects (sound effects v3). sound.py <folder> [names]; every name two takes. Needs FAL_KEY_FILE."""
import sys,os,json,time,urllib.request as R
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
K=open(os.environ['FAL_KEY_FILE']).read().strip(); D=Path(sys.argv[1]); HD={'Authorization':'Key '+K,'Content-Type':'application/json'}
def call(u,d=None): return json.loads(R.urlopen(R.Request(u,json.dumps(d).encode() if d is not None else None,HD),timeout=120).read())
ch=lambda s,ms,st,neg=('vocals','singing','spoken words'):dict(text=f'[{s}]',duration_ms=ms,positive_styles=st,negative_styles=list(neg),context_adherence='high')
MUSIC=[ch('Attack',6600,['epic anime battle opening theme','instrumental','starts at full power on the very first beat','172 bpm driving rock drums','distorted electric guitars','fast staccato strings','heroic brass stabs','D minor','polished modern production']),
 ch('Shield',4800,['tension holds','drums drop to pounding toms','sustained dissonant strings and low brass','rising pressure towards a release']),
 ch('Ascension',5900,['majestic grand rise','full choir singing ahh without words','soaring french horns','huge cinematic build with snare roll to a climax']),
 ch('Destruction',6450,['biggest climax','massive orchestra hits with full drums and guitars','choir at full power','then a sudden breath']),
 ch('Victory',5450,['triumphant heroic victory theme in D major','proud brass melody with guitars','ends on one long final chord that rings out'])]
FX=dict(run=(2.2,'Very fast running footsteps splashing across water with rushing sea spray, energetic, close'),
splash=(1.2,'Huge stone block crashing into the sea, one heavy water splash'),
wave=(1.4,'Magic water blade: fast swirling water whoosh, then a hard wave crash impact on stone'),
ice=(1.3,'Magic ice freezing something very fast, sharp crystalline crackle with a frosty burst'),
fire=(1.4,'Burning sword swing: roaring flame whoosh'),
shatter=(1.4,'Giant block of ice and stone smashed in two, one loud explosive shatter, falling ice shards'),
charge=(1.0,'Energy weapon charging up fast, rising bright hum'),
beam=(4.0,'Powerful continuous energy laser beam hitting a glass shield, loud sizzling and roaring, steady'),
glass=(1.2,'Huge magic stained glass wall slams up out of the ground, resonant crystal impact, one hit'),
crack=(1.2,'Thick glass cracking under pressure, several creaking cracks getting faster'),
boom=(1.8,'Punchy energy explosion on stone, one hit, debris'),
fly=(1.5,'Superhero launching into the sky, strong air whoosh rising'),
rings=(2.0,'Magical golden power gathering, shimmering rising sparkle swell'),
sword=(2.0,'Legendary giant sword appears: bright metallic sword ring with a deep majestic impact'),
swing=(.8,'Fast powerful arm swing whoosh'),
fall=(1.8,'Gigantic burning sword falling from the sky, roaring descending whoosh getting louder'),
pierce=(2.2,'Colossal sword strikes a stone giant, one enormous metallic impact with rock breaking and crystal shattering'),
crumble=(2.6,'Stone giant cracking and breaking apart, big rocks tearing off and falling into water, rumble'),
blast=(3.5,'Enormous epic explosion, one huge blast with shockwave, long rumbling tail and falling debris'),
descend=(1.9,'Air rushing past while flying down fast through the sky, whoosh coming closer'),
land=(1.4,'Soft powerful magic shockwave ring, landing in the air, golden shimmer'),
water=(1.0,'Quick swirling water whoosh'),
falcon=(1.2,'One proud falcon cry in the open sky with wing flaps'),
glass2=(1.2,'Large pane of glass struck hard, ringing crystal glass impact'),
sword2=(1.8,'Sword drawn from its sheath, long bright metallic ring'),
fly2=(1.4,'Fast rocket whoosh passing by'),
land2=(1.5,'Magic spell cast, sparkling chime with a soft boom'))
def one(a):
    n,k=a; o=D/f'{n}.{k}.mp3'
    if o.exists(): return
    ep,arg,c=('elevenlabs/music/v2.5',dict(composition_plan=dict(chunks=MUSIC),output_format='mp3_48000_192'),.6) if n=='music' else ('elevenlabs/sound-effects/v3',dict(text=FX[n][1]+'. Loud, punchy, clean, no music, no voice.',duration_seconds=FX[n][0],prompt_influence=.5),.002*FX[n][0])
    try:
        q=call('https://queue.fal.run/'+ep,arg); t=time.time()
        while call(q['status_url'])['status']!='COMPLETED':
            if time.time()-t>400: raise Exception('timeout')
            time.sleep(2)
        r=call(q['response_url'])['audio']; o.write_bytes(R.urlopen(r['url'],timeout=100).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'film:{o.name} {ep} {c:.4f}\n'); print(o.name,round(time.time()-t),flush=True)
    except Exception as e: print('FAIL',a,str(e)[:200],getattr(e,'read',lambda:b'')()[:500],flush=True)
if __name__=='__main__':
    N=sys.argv[2:] or ['music',*FX]
    with ThreadPoolExecutor(6) as X: list(X.map(one,[(n,k) for k in range(2) for n in N]))
