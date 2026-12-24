import json,numpy as np
from PIL import Image
BG=dict(rhea=(0,208,74),oren=(0,208,74),ilvara=(0,208,74),nyra=(0,208,74),tali=(255,0,255),lumi=(255,0,255))
P=dict(
rhea="She holds her head with both hands and her whole upper body swings round in a wide wobbly circle, knees knocking, first one eye squeezed shut, then the other, the golden cape dangling behind the movement.",
oren="He staggers heavily on the spot from one foot to the other, one hand on his head, the other arm rowing in the air for balance, his cheeks puffed, his pupils rolling in circles, belly and apron following late.",
tali="She wobbles on her crossed feet like on a rope, both stretched arms seesawing up and down against each other, head rolling, pupils circling, the ribbon and the robe swinging late.",
ilvara="She sways from side to side bent forward, trying to push the slipped crown back up, it slips down over her eye again, her long black hair and the free arm swinging like pendulums, furious and dizzy.",
nyra="Her head rolls slowly from one shoulder to the other as if she were falling asleep, the long loose arms and the braid swing like ropes, her knees give way and catch her again.",
lumi="Blind under her big hat she gropes in the air with both hands and staggers in a tiny circle on the spot, the bent tip of the hat flopping from one side to the other, curls bouncing.")
for h,t in P.items():
    q=Image.open(h+'.png').convert('RGBA'); a=q.getchannel('A').point(lambda v:0 if v<128 else 255 if v>235 else int((v-128)*2.38)); q.putalpha(a); b=Image.new('RGBA',q.size,BG[h]+(255,)); b.alpha_composite(q); b.convert('RGB').save(h+'-S.png')
    json.dump(dict(prompt="Hand-drawn 2D cartoon game character animation, thick dark outline, flat cel colours, lively looping idle of a dizzy character. "+t+" One complete swing takes one second and repeats evenly, the last picture is the same as the first. The feet stay on the same spot. The camera is completely locked, no zoom. The whole figure from head to feet always stays inside the picture. The face, the size, the clothes and the colours stay exactly the same, clothes stay complete and closed. The background stays one single flat colour the whole time, no ground, no shadow, no stars, no effects.",start_image_url=h+'-S.png',end_image_url=h+'-S.png',duration='3',generate_audio=False,cfg_scale=.6,negative_prompt='blur, morphing face, extra fingers, extra arms, text, cuts, photo, 3d render, camera movement, zoom, shadow on the ground, weapon, particles, stars, falling down',_cost=.42),open('v-'+h+'.json','w'))
