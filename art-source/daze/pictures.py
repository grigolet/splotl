import json
from PIL import Image
A='/home/grigolet/.t3/projects/game-ideas/art-source/anim/'
BG=dict(rhea=(0,208,74),oren=(0,208,74),ilvara=(0,208,74),nyra=(0,208,74),tali=(255,0,255),lumi=(255,0,255))
P=dict(
rhea='both gloved hands pressed to the sides of her head, one eye squeezed shut and the other wide and unfocused, teeth clenched, knees knocking together, the golden half-cape hanging crooked over one shoulder',
oren='swaying heavily with bent knees, one hand flat on top of his head, the other arm stretched out sideways searching for balance, cheeks puffed, both eyes unfocused looking in different directions, apron slipped to one side',
tali='wobbling on crossed feet, both arms stretched out to the sides like on a rope, bandaged hands limp, mouth a small round o, eyes wide and unfocused, one white hair ribbon fallen over her forehead',
ilvara='bent forward at the waist, one gloved hand holding her golden crown that has slipped over one eye, the other arm hanging limp, mouth open in outrage, the visible eye unfocused, long black hair fallen forward over one shoulder',
nyra='head tipped far to one side with half-closed heavy eyelids, both arms hanging long and loose in the wide blue sleeves, shoulders dropped, knees buckling inwards, the long white braid wrapped once round her arm',
lumi='the big pointed witch hat slipped down so that it covers both her eyes and only nose and open mouth are seen, both white-gloved hands groping in front of her in the air, knees knocking together, violet curls ruffled')
T='''One small stocky game character, full body, three-quarter front view turned slightly to the right. Exactly the character of the reference picture, about four heads tall: same head size, same face, hair, clothes, boots and colours, same thick dark outline, same flat cel colours with one hard shadow. The body is drawn as one natural piece, no joint circles at elbows and knees. Clothes complete, closed and modest exactly as in the reference. Empty hands, no weapon.
Pose: dazed and dizzy after a hard blow, funny and expressive: %s.
The figure is about 62 percent of the picture height, in the middle, both feet on the ground at 88 percent of the height, plenty of empty space above and at the sides, nothing cut off. The background is one single pure flat %s everywhere, no ground, no shadow, no gradient, no stars, no spirals, no effects, no text.'''
for h,t in P.items():
    q=Image.open(A+f'puppet-{h}.webp').convert('RGBA'); b=Image.new('RGBA',q.size,BG[h]+(255,)); a=q.getchannel('A'); b.paste(q,(0,0),a.point(lambda v:255 if v>120 else 0)); b.convert('RGB').save(f'ref-{h}.png')
    json.dump(dict(prompt=T%(t,'green (#00d04a)' if BG[h][0]==0 else 'magenta (#ff00ff)'),images=[f'ref-{h}.png'],image_size=dict(width=1024,height=1024),quality='medium',num_images=1),open(f'{h}.json','w'))
