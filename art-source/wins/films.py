import json,numpy as np
from PIL import Image
BG=dict(rhea=(0,208,74),oren=(0,208,74),ilvara=(0,208,74),nyra=(0,208,74),tali=(255,0,255),lumi=(255,0,255))
P=dict(
rhea="She drops into a quick crouch, leaps straight up with a fast half twist in the air so that her golden cape whips round her, lands facing the viewer with both boots wide apart, knees giving way for a moment, then punches one fist to the sky with a proud open grin and puts the other fist on her hip.",
oren="He bends his knees, hops up with a half turn in the air towards the viewer, his apron ends flying, lands heavily with both boots wide apart so that his whole body bounces, throws his head back for a short laugh, then plants one fist on his hip and thrusts a thumbs-up towards the viewer.",
tali="She springs up lightly and whirls once round her own axis in the air like a dancer, robe and hair ribbon flying in a circle, lands softly on one foot facing the viewer and throws both arms up and open with a radiant laugh, the other foot kicked up behind her.",
ilvara="She turns on her heel in one sharp elegant full spin with a small hop, the red coat tails and the long black hair sweeping round in a big circle, stops dead facing the viewer, one boot forward, puts one hand on her hip and opens the other hand out to the side, chin high.",
nyra="She rises weightlessly a little off the ground, turns once slowly and gracefully round her own axis in the air, robe, wide sleeves and long white braid flowing in a circle round her, comes down on her toes facing the viewer, lays one hand on her heart and lifts the other open palm to the sky.",
lumi="She hops up and pirouettes once in the air, holding on to her big hat with one hand, skirt and violet curls flying, lands on crossed ankles facing the viewer with a little bounce, makes a V sign beside her cheek and winks.")
for h,t in P.items():
    q=Image.open(h+'.png').convert('RGBA'); b=Image.new('RGBA',q.size,BG[h]+(255,)); a=np.array(q)
    al=np.array(q.getchannel('A')); print(h,'alpha' if al.min()<250 else 'solid')
    if al.min()<250: b.alpha_composite(q); q=b
    q=q.convert('RGB'); q.crop((0,0,1024,1024)).save(h+'-S.png'); q.crop((1024,0,2048,1024)).save(h+'-E.png')
    json.dump(dict(prompt="Hand-drawn 2D cartoon game character animation, thick dark outline, flat cel colours, snappy full animation with anticipation, stretch, follow-through in hair and cloth and a soft settle at the end. "+t+" The final pose is reached after two seconds and then held, only hair and cloth still sway a little and the chest breathes. The camera is completely locked, no zoom. The whole figure from head to feet always stays inside the picture. The face, the size, the clothes and the colours stay exactly the same. The background stays one single flat colour the whole time, no ground, no shadow, no effects, no speed lines.",start_image_url=h+'-S.png',end_image_url=h+'-E.png',duration='4',generate_audio=False,cfg_scale=.6,negative_prompt='blur, morphing face, extra fingers, extra arms, text, cuts, photo, 3d render, camera movement, zoom, shadow on the ground, weapon, particles',_cost=.56),open('v-'+h+'.json','w'))
