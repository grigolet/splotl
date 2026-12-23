# prompts for the drawn introductions -> gi-<id>.json
import json
HEAD="""Hand-drawn 2D anime animation of exactly this same person: same face, same hair, same clothes with the same colours, the same clean black ink line, flat cel colours and halftone shading as the reference picture. Same camera, whole body visible from top to feet with free space on every side, same body size in every frame. Transparent background, no floor, no shadow, no motion blur, no painted effects, no text, no other people. Every frame is a crisp finished drawing.
%s 10 frames, strong key poses like the character select screen of a professional fighting game, big clear differences between the first six frames, hair and cloth always follow later than the body:
"""
TAIL="\n10: exactly the pose of the reference picture."
P=dict(
ilvara=("Her proud imperious entrance: she draws an invisible blade and commands. Feet stay planted.","""1: anticipation: she coils down, knees bent, torso twisted away, right arm pulled across her body to the far hip as if gripping a sword hilt, chin down, eyes on us, long hair and coat hanging.
2: coiled even lower and tighter, hair starting to lift.
3: she uncoils: torso turning, right arm half way out, elbow leading, coat starting to swing.
4: strike: she stands tall, right arm cut all the way up to the sky, open commanding hand, chin high, coat tails and hair blown very wide.
5: same pose held, hair at its highest.
6: the arm comes down in a sweep to the side at head height, hair wave follows late.
7: the arm overshoots a little lower than in the reference, the other hand lands on the hip.
8: nearly the reference pose, hair and coat swinging back.
9: the reference pose, hair and coat settling."""),
nyra=("Her serene entrance: she raises the moon with both hands while floating up. She always floats, toes pointing down.","""1: anticipation: she is curled up low, knees drawn up, head bowed, both arms crossed over her chest, wide sleeves wrapped around her like a closed flower, braid hanging.
2: she begins to unfold, head still bowed, hands together low in front of her as if holding water.
3: both hands lift past her chest, sleeves trailing down, legs stretching.
4: she rises, arms opening upward, face lifting to the sky, sleeves and robe streaming downward.
5: peak: body stretched in one long elegant line, both arms high above her head in a wide open circle as if holding the moon up, face up, sleeves falling wide, braid flowing.
6: same peak pose, sleeves and braid floating further out like a veil.
7: arms glide down and outward to the sides, sleeves spread like wings.
8: hands come forward and inward, sleeves folding after them.
9: nearly the reference pose, braid and sleeves still drifting."""),
lumi=("Her playful entrance: the witch spins in the air, throws her hat pose and sits down on nothing. She always floats.","""1: anticipation: she is standing in the air, bent forward in a playful bow, one hand holding the hat brim down over her eyes, only a smile visible, other arm swept back, curls hanging forward.
2: she starts to spin: seen from the side, hat still held, skirt starting to flare.
3: seen from behind in the middle of the spin, hair and skirt flying wide in a circle.
4: three quarters round, facing us again, one arm thrown up drawing a circle in the air above, one leg kicked up, delighted smile, hair wrapping around.
5: peak: she leans far back in the air, arms wide open, one hand high over her head with a pointing finger, legs apart in a playful jump, hair and skirt spread wide.
6: she drops into sitting, both knees up, hands reaching for the hat, hair floating up above the shoulders.
7: sitting on nothing, one leg swinging over the other, one hand catching the brim of the hat.
8: legs crossed as in the reference, hat bouncing up a little, cheek not yet on the hand.
9: nearly the reference pose, hair settling."""),
rhea=("Her soldierly entrance: she stands to attention and salutes the sunrise. Feet stay planted after frame 3.","""1: anticipation: she kneels on one knee, one fist on the ground, head down, yellow half cape covering her side.
2: she lifts her head, determined eyes, starts to push up from the knee.
3: she springs up, body leaning forward, cape flying up behind her.
4: she stands perfectly tall at attention, heels together, chest out, both arms straight down, chin up, cape at its highest.
5: her right hand cuts outward to the side, straight arm at shoulder height, fingers together.
6: a crisp military salute: flat hand to the temple, elbow high, proud look straight at us, cape falling.
7: same salute held, cape swinging to the other side.
8: she turns her face towards the light in the distance, hand opening from the salute to a shade over the eyes, weight shifting to one leg.
9: nearly the reference pose, cape blowing out to the side."""),
oren=("His craftsman's entrance: he draws a great round window in the air with his arm. Feet stay planted.","""1: anticipation: he crouches a little to one side, right arm stretched low down beside his knee, one finger pointing, looking at the finger, concentrated.
2: the straight arm swings out to the left side at hip height, body following.
3: the arm is stretched to the left at shoulder height, chest opening.
4: the arm reaches straight up over his head, he stands on his toes, long stretched body, looking up, apron swinging.
5: the arm swings down on the right side at shoulder height, body leaning to the right.
6: he pulls his open palm back to the chest, knees bent, twisted, ready to push.
7: strike: deep wide lunge towards us, one palm pushed straight forward into the middle of the circle, big foreshortened hand, confident grin, apron blown back.
8: he straightens up, plucks something small out of the air with two fingers, other hand going to the hip.
9: nearly the reference pose, holding a small pale blue glass diamond up, apron swinging back."""),
tali=("Her gentle entrance: a respectful bow, then one light turn and she offers something with open hands.","""1: she bows deeply, palms pressed together in front of her, head down, hair bow and sash hanging forward.
2: she rises halfway from the bow, eyes closed, palms still together, sash starting to lift.
3: she stands on her toes, palms still together at the chest, starting to turn, robe hem swinging.
4: seen from the side in the middle of a light dancing turn, one arm opening, sash streaming around her.
5: seen from behind, both arms opening wide, long sleeves and sash flying in a circle.
6: peak: facing us again, one arm stretched up high with open hand as if scattering petals, other arm out to the side, one leg back, warm smile, sleeves and sash spread wide.
7: the arms float down, sleeves falling, robe hem wrapping back around.
8: hands come together in front, palms opening upward, head tilting.
9: nearly the reference pose, sash still drifting."""))

P['lumi']=("Her playful entrance: the witch bows, spins in the air, draws a clock in the air and sits down on nothing. She always floats. Her dress is modest and exactly as in the reference: the bodice is closed up to the collar with the pink gem, long skirt over the striped tights, ankles or knees always together, never spread.",P['lumi'][1].replace("arms wide open, one hand high over her head with a pointing finger, legs apart in a playful jump, hair and skirt spread wide","laughing, one hand high over her head with a pointing finger, the other arm out, knees together and both feet kicked up to one side, long skirt covering the knees, hair spread wide").replace("one leg kicked up, delighted smile","feet together, delighted smile").replace("both knees up","knees together, skirt over the knees"))
for k,(a,b) in P.items(): json.dump(dict(prompt=HEAD%a+b+TAIL,images=[f'ref-{k}.png'],image_size=dict(width=528,height=880),quality='medium',output_format='gif',frame_count=10,frame_duration_ms=150,background='transparent',num_images=1),open(f'gi-{k}.json','w'))
