import json,sys
from PIL import Image
A='/home/grigolet/.t3/projects/game-ideas/art-source/anim/'
G='pure flat green (#00d04a)'; M='pure flat magenta (#ff00ff)'
P=dict(
rhea=(G,'feet planted wide apart, one gloved fist thrown straight up to the sky, the other fist on her hip, big proud open grin, looking right at us, the golden half-cape swinging out to one side'),
oren=(G,'standing broad and solid, feet wide apart, one fist on his hip, the other arm stretched towards us with a big thumbs-up, warm wide laugh, looking right at us, the ends of his burgundy apron swinging to one side'),
tali=(M,'balancing on one leg, the other foot kicked up behind her, both arms flung up and open, bandaged hands open, eyes happily closed with a radiant laughing smile, the ends of her green robe and her white hair ribbon swinging'),
ilvara=(G,'standing tall and regal, one boot forward, one hand on her hip, the other arm stretched out to the side with the palm turned up, chin high, a cool triumphant half smile, looking down at us, long black hair and the red coat tails sweeping out to one side'),
nyra=(G,'standing gracefully with one knee slightly bent, one hand on her heart, the other arm raised high with the open palm to the sky, calm warm smile, looking right at us, the wide blue sleeves, the robe and the long white braid flowing out to one side'),
lumi=(M,'standing with crossed ankles and a cocked hip, one white-gloved hand holding the brim of her big hat, the other hand making a V sign beside her cheek, one eye winking, cheeky smile, looking right at us, violet curls and skirt swinging'))
T='''Two pictures of the same small stocky game character side by side, for the first and the last frame of an animation. Exactly the character of the reference picture, about four heads tall: same head size, same face, hair, clothes, boots and colours, same thick dark outline, same flat cel colours with one hard shadow. The body is drawn as one natural piece, no joint circles at elbows and knees. Clothes complete, closed and modest exactly as in the reference. Empty hands, no weapon.
LEFT HALF: side view facing right, standing ready with bent knees, both fists loosely at the waist.
RIGHT HALF: full FRONT view, body and face turned straight towards us, victory pose: %s.
Both figures have the same scale and stand on the same invisible ground line. Each figure is about 55 percent of the picture height and stands in the middle of its half, the feet at 88 percent of the height, plenty of empty space above and at the sides, nothing cut off, nothing crosses the middle. The background is one single %s everywhere, no ground, no shadow, no gradient, no effects, no line between the halves, no text.'''
for h,(bg,t) in P.items():
    q=Image.open(A+f'puppet-{h}.webp').convert('RGBA'); c=(0,208,74) if bg==G else (255,0,255); b=Image.new('RGBA',q.size,c+(255,)); a=q.getchannel('A'); b.paste(q,(0,0),a.point(lambda v:255 if v>120 else 0)); b.convert('RGB').save(f'ref-{h}.png')
    json.dump(dict(prompt=T%(t,bg),images=[f'ref-{h}.png'],image_size=dict(width=2048,height=1024),quality='medium',num_images=1),open(f'{h}.json','w'))
