"""Round 42: music for the film in the style of the game: drums, rolls, a little electric guitar, no choir. music2.py <folder>; ref-fight.mp3 there is 29 s of the game's own fight track, the style example."""
import sys; sys.argv=sys.argv[:2]
from sound import *
import base64
NO=['choir','vocals','singing','orchestra','strings','brass','epic trailer music','cinematic']
def plan(ref,strength):
    c=lambda s,ms,st:dict(text=f'[{s}]',duration_ms=ms,positive_styles=st,negative_styles=NO,context_adherence='high')
    L=[c('Attack',6600,['instrumental drum and bass rock for an arcade action game','172 bpm','fast aggressive live drums in front','snare rolls and tom fills','punchy bass','short palm-muted electric guitar riffs','starts at full power on the first beat','dry, raw, energetic']),
     c('Shield',4900,['drums switch to heavy rolling toms','bass pulse','guitar feedback rising','tension']),
     c('Drum roll',3000,['almost everything stops','only a snare roll that starts very quiet and grows louder and louder']),
     c('Drop',7600,['full drum and bass beat drops in','double-time drums, crash cymbals','distorted electric guitar riff','the hardest part']),
     c('Finish',7300,['the same beat, triumphant catchy guitar riff','big drum fill','ends with one hard final hit of drums and guitar that rings out'])]
    if ref: L[0]['audio_reference']=dict(audio_url='data:audio/mpeg;base64,'+base64.b64encode((D/ref).read_bytes()).decode(),start_ms=0,end_ms=28000,strength=strength)
    return dict(composition_plan=dict(chunks=L),output_format='mp3_48000_192')
def two(a):
    n,arg,ep,c=a; o=D/(n+'.mp3')
    if o.exists(): return
    try:
        q=call('https://queue.fal.run/'+ep,arg); t=time.time()
        while call(q['status_url'])['status']!='COMPLETED':
            if time.time()-t>100: raise Exception('timeout')
            time.sleep(2)
        o.write_bytes(R.urlopen(call(q['response_url'])['audio']['url'],timeout=100).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'film:{o.name} {ep} {c:.4f}\n'); print(o.name,round(time.time()-t),flush=True)
    except Exception as e: print('FAIL',n,str(e)[:200],getattr(e,'read',lambda:b'')()[:400],flush=True)
E='elevenlabs/music/v2.5'; roll=lambda k:(f'roll.{k}',dict(text='Snare drum roll on a real rock drum kit, starts quiet and gets louder and louder to a peak. Dry, clean, no music.',duration_seconds=2.4,prompt_influence=.6),'elevenlabs/sound-effects/v3',.005)
with ThreadPoolExecutor(6) as X: list(X.map(two,[('dnb.0',plan('ref-fight.mp3','high'),E,.6),('dnb.1',plan('ref-fight.mp3','medium'),E,.6),('dnb.2',plan('ref-stage.mp3','high'),E,.6),('dnb.3',plan(None,''),E,.6),roll(0),roll(1),roll(2),('last.0',dict(text='One hard final hit of drums, crash cymbal and distorted electric guitar chord that rings out, end of a rock song',duration_seconds=3,prompt_influence=.6),'elevenlabs/sound-effects/v3',.006),('last.1',dict(text='Rock band ending: one big power chord with crash cymbal, ringing out',duration_seconds=3,prompt_influence=.6),'elevenlabs/sound-effects/v3',.006)]))
