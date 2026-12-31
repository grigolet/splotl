"""Round 40: the film Sea in two halves, made from the key pictures of stills.py. film.py <folder> <half>:<model>[:tag] ... with half a|b and model flash|std|kling. Needs FAL_KEY_FILE."""
import sys,os,time
from concurrent.futures import ThreadPoolExecutor
import urllib.request as R, json
sys.argv,ARG=[sys.argv[0],sys.argv[1]],sys.argv[2:]
from stills import *
def call(u,d=None): r=R.urlopen(R.Request(u,json.dumps(d).encode() if d is not None else None,HD),timeout=120); return json.loads(r.read())
LOOK="Hand-drawn 2D anime battle, the climax of a big-budget action anime: strong black ink lines, flat cel colours, hard-edged shadows, impact frames, speed lines, smears. Same light, sea and sky in every shot: golden sunrise, blue sky with orange clouds, broken stone causeway and arches in the open sea. Hard cuts on motion. Faces, hair and clothes stay exactly as in the character images, each hero appears only once in a shot. No text, no logo, no talking, no split screen, the plain dark backgrounds of the character images never appear. The left third of the picture stays calmer than the rest. A storyboard picture shows only ONE moment of its shot: before and after it everything keeps moving with full force, and the camera always travels (racing, circling, diving or pushing in). No shot ever freezes into a still picture.\n"
HALF=dict(
a=(12,[('mono',MONO),('tali',H('tali')),('vesna',H('vesna')),('cas',H('casimir')),('oren',H('oren')),('shield',D/'shield.png'),('shield2',D/'shield2.png')],
"{mono} is the enemy, the Monolith: a towering floating giant of black stone with golden bands, a turquoise crystal core and two huge separate stone fists. {tali} is Tali, the water dancer. {vesna} is Vesna, the huntress in white fur with her ice falcon. {cas} is Casimir, black and crimson long coat, blade of fire. {oren} is Oren, the smith in the leather apron. {shield} and {shield2} are storyboard pictures: the shots that name them look like them.\n"+LOOK+"Very fast action: every hero is already moving at full speed in the first frame of the shot, every attack visibly hits the giant.",[
(1.6,"Low over the water at top speed, seen from the side: Tali sprints with long powerful strides, body leaning far forward, over the surface of the sea towards the Monolith, a high wake of spray behind her, stone blocks crash into the water left and right, camera flies beside her."),
(1.2,"She whirls once and a huge jade wave shaped like a blade smashes into the giant's chest; it is thrown back, stones break off."),
(1.3,"Vesna slides across the sea on ice that freezes in front of her boots, throws her arm forward, the falcon shoots ahead and one stone fist freezes to blue ice."),
(1.4,"Casimir leaps over her, spins, and his blade of fire cuts the frozen fist in two; ice and fire burst."),
(1.0,"Close on the Monolith: its turquoise core flares up blinding bright, energy is sucked in, then it fires one thick beam."),
(2.4,"Storyboard {shield}: side view. Oren slams both hands forward and the enormous stained glass wall shoots up out of the stone exactly in front of the beam. The beam hits the MIDDLE of the glass head-on and stops there; it splashes up, down and back like water against a rock. Nothing passes the glass. The spray of light whips and flickers violently all the time, stones fly off the causeway, Oren is pushed back a step, boots scraping, coats and dress of the others flap in the pressure wave, camera races round towards Oren's back. Tali and Casimir are safe behind him."),
(1.9,"Storyboard {shield2}: from behind Oren's back, his hands against the inside of the glass, the beam bursts apart on the outside right in front of his palms, thin golden cracks run through the glass, it holds. He roars and pushes forward."),
(1.2,"The whole glass wall flares up violet and throws the beam straight back into the Monolith's core; the giant staggers backwards, the core cracks.")]),
b=(17,[('mono',MONO),('sia',H('ilvara')),('sword',D/'sword.png'),('rise',D/'rise.png'),('fall',D/'fall.png'),('hit',D/'hit.png'),('team',D/'team-b.png'),('oren',H('oren')),('tali',H('tali')),('cas',H('casimir')),('vesna',H('vesna'))],
"{mono} is the enemy, the Monolith: a towering floating giant of black stone with golden bands, a turquoise crystal core and two huge separate stone fists. {sia} is Sia, the empress with very long wavy red hair, golden crown and crimson coat. {sword} is the design of her giant royal sword, it always looks exactly so. {rise}, {fall}, {hit} and {team} are storyboard pictures: the shots that name them look like them. {oren} is Oren, {tali} is Tali, {cas} is Casimir, {vesna} is Vesna: they appear only in the last shot.\n"+LOOK+"Majestic and huge, with powerful movement in every shot; the enemy is destroyed in several stages, not at once.",[
(1.3,"Sia flies up like an arrow, body stretched, one fist ahead, coat and red hair streaming far behind her, in a spiral of golden light round the towering Monolith and up through the clouds; the camera races up behind her."),
(2.6,"Storyboard {rise}: she throws one arm up to the sky, eyes flash gold; golden rings spin up around her faster and faster, golden and ruby fragments rush in from all sides and join piece by piece to the gigantic winged sword above her; its wings snap open with a shock wave that blows the clouds away in a circle; the camera circles upwards round her."),
(0.8,"Close on her face, eyes glowing gold, fierce smirk, red hair whipping; she swings her arm down across the picture."),
(1.5,"Storyboard {fall}: the sword as tall as a mountain crashes down at tremendous speed in golden and ruby fire, the camera dives down beside the blade towards the Monolith, the sea is pressed down into a huge hollow, the giant raises both fists in vain."),
(0.9,"The point strikes the turquoise core: white and gold impact frame, the crystal bursts, the blade drives through the whole body in one blow, a shock ring races over the sea."),
(1.4,"Low angle close to the giant: glowing golden cracks race up through the black stone, golden bands snap one after another and whip away, the head block splits, a stone fist breaks off and crashes into the sea right in front of the camera."),
(2.0,"Storyboard {hit}: wide, the camera circles the pierced giant, light breaks out of hundreds of cracks, the second fist crumbles, whole blocks are torn off and swirl round the sword, a round wall of water rises."),
(1.6,"It explodes from the inside: a dome of golden and ruby light grows over the sea, black blocks fly past the camera, all clouds are swept away."),
(1.1,"From high above in the bright sky Sia drops down through the golden light towards the camera, coat spread like wings, calm and proud, golden sparks trail behind her."),
(3.8,"Storyboard {team}: she sweeps down from the TOP of the picture into its middle and stops hovering in the air; Casimir, Oren, Tali and Vesna leap in from the sides behind her, and the five hover together as in this picture, coats and hair whipping in the wind all the time, water ribbon, burning blade and falcon wings moving, fierce looks straight at the viewer, last black stones fall past, camera slowly pushes in to the end.")]))
def one(a):
    h,m,*tag=a.split(':'); sec,refs,intro,shots=HALF[h]; o=D/('-'.join([h,m,*tag])+'.mp4'); N={k:f'@Image{i}' for i,(k,_) in enumerate(refs,1)}
    t=0; L=[]
    for i,(s,x) in enumerate(shots,1): L.append(f'Shot {i} ({t:.1f}-{t+s:.1f} s): {x.format(**N)}'); t+=s
    p=intro.format(**N)+'\n'+'\n'.join(L); U=[uri(f,1280) for _,f in refs]
    ep,arg,cost={'flash':('bytedance/seedance-2.6/flash/reference-to-video',dict(resolution='720p',duration=str(sec),generate_audio=False,bitrate_mode='high'),.204),'std':('bytedance/seedance-2.6/reference-to-video',dict(resolution='720p',duration=str(sec),generate_audio=False,bitrate_mode='high'),.508),'kling':('kling/v4.5-preview/reference-to-video',dict(resolution='480p',duration=sec),.066)}[m]
    try:
        q=call('https://queue.fal.run/'+ep,dict(prompt=p,image_urls=U,aspect_ratio='21:9',**arg)); t0=time.time(); print(a,q['request_id'],flush=True)
        while call(q['status_url'])['status']!='COMPLETED':
            if time.time()-t0>1700: raise Exception('timeout')
            time.sleep(4)
        r=call(q['response_url']); (D/(o.stem+'.json')).write_text(json.dumps({k:v for k,v in r.items() if k!='prompt'})); o.write_bytes(R.urlopen(r['video']['url'],timeout=200).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'{o.name} {ep} {cost*sec:.2f}\n'); print(o.name,round(time.time()-t0),'s',flush=True)
    except Exception as e: print('FAIL',a,str(e)[:200],getattr(e,'read',lambda:b'')()[:500],flush=True)
if __name__=='__main__':
    with ThreadPoolExecutor(4) as X: list(X.map(one,ARG))
