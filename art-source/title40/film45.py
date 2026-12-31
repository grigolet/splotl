"""Round 45: the two shots with Oren's glass again, between pictures of fix44.py. film45.py <folder> rise|throw[:tag] ... Needs FAL_KEY_FILE."""
import sys; from concurrent.futures import ThreadPoolExecutor
A=sys.argv[2:]; sys.argv=sys.argv[:2]
from film import *
L="Hand-drawn 2D anime battle, climax of a big-budget action anime: strong black ink lines, flat cel colours, hard-edged shadows. One continuous shot, no cut, no text. The perspective never changes: core of the Monolith, beam, glass and Oren's palms stay on ONE straight line, the glass stays one flat pane upright across the causeway. "
SH=dict(rise=('before.png','side.png',L+"Extremely fast start: within the first third of a second the beam races along its line towards Oren and the stained glass gate shoots up out of the glowing line in the stones, golden frame first, and slams into place with a violet flash; the beam crashes into the outer face exactly opposite his palms and bursts back in a huge turquoise spray. From then on it holds under enormous pressure: the spray whips and flickers violently all the time, the impact star behind his palms pulses, Oren is pushed back a hand's width, boots scrape and stones crack, coats, dress and hair behind him flap hard in the pressure wave, waves crash against the causeway, stones fly, the camera shakes slightly and pushes in slowly. Nothing passes the glass."),
throw=('side.png','back.png',L+"Within the first half second Oren roars and thrusts both arms forward: the whole glass flares up white-violet and the beam is turned round. A thick violet and golden beam shoots from the glass straight back along the same line and explodes in the core of the Monolith, which is hurled backwards, spinning stones and golden sparks everywhere. The shock wave whips coats, dress and hair, a ring of spray races over the sea, the camera shakes."))
def go(a):
    n=a.split(':')[0]; s,e,p=SH[n]; o=D/(a.replace(':','-')+'.mp4')
    try:
        q=call('https://queue.fal.run/bytedance/seedance-2.6/image-to-video',dict(prompt=p,image_url=uri(D/s,1470),end_image_url=uri(D/e,1470),resolution='720p',duration='4',generate_audio=False,bitrate_mode='high')); t0=time.time(); print(a,q['request_id'],flush=True)
        while call(q['status_url'])['status']!='COMPLETED':
            if time.time()-t0>1500: raise Exception('timeout')
            time.sleep(4)
        o.write_bytes(R.urlopen(call(q['response_url'])['video']['url'],timeout=200).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'{o.name} seedance-2.6/image-to-video 2.03\n'); print(o.name,round(time.time()-t0),'s',flush=True)
    except Exception as x: print('FAIL',a,str(x)[:200],getattr(x,'read',lambda:b'')()[:400],flush=True)
with ThreadPoolExecutor(4) as X: list(X.map(go,A))
