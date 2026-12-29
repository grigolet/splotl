import json
base="""Edit image 1 into the final version of Sia, an adult empress about thirty years old. Keep exactly her face, green eyes, long voluminous wavy ginger red hair, pose, body, gown colours, gold belt with the red diamond gem, tall black heeled boots with gold trim and the drawing style: bold black ink outlines, flat colours, one hard edged shadow tone, solid black shadow shapes, no gradients, no 3D shading.
Changes:
- The closed bodice and high collar are replaced by an elegant evening gown bodice with a gold edged sweetheart neckline and bare shoulders, sleeves starting at the upper arm with a golden band, like the gown in image 2. Tasteful royal fashion, as at a state ball, chest well covered and not emphasised.
- She wears a wide golden necklace with a small red gem.
- No stockings: bare legs above the boots, the gown opens at the front from just above the knee.
- No gloves, bare hands.
- The crown has five places for spikes: four uneven golden spikes and one obvious wide gap with a jagged broken stump, on the left side, easy to see even when the picture is small.
Majestic, dignified, not provocative. Correct hands with five fingers. No text, no signature. Plain flat grey background, whole body from crown to heels with some space around."""
g=dict(image_size={'width':1280,'height':1920},quality='high',output_format='png')
for k,r in (('c1-crimson','b1-gown.png'),('c2-emerald','b4-emerald.png')): json.dump({'prompt':base,'images':[r,'u2.png' if k[1]=='1' else 'u3.png'],**g},open(k+'.json','w'))
