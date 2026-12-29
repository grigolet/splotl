import json
base="""Create a new full body character picture of Sia, an adult empress about thirty years old.
Image 1 shows her figure, face, very long voluminous wavy ginger red hair and flowing gown: keep that mature, graceful, curvy adult build, soft confident face and sweeping fabric. Do not copy its soft shading, light rays or background.
Images 2 and 3 show the DRAWING STYLE to use: two dimensional anime and manga game art, bold clean black ink outlines of varying thickness, flat colours with a single hard edged shadow tone plus a few solid black shadow shapes, a few crisp highlights on gold and hair. No gradients, no 3D look, no painterly rendering, no glow, no fine texture, no halftone dots. Hair drawn as large clear locks, not single strands.
Always: vivid green eyes, golden crown with four uneven spikes and one clear gap where a spike has broken off, red diamond gem set in gold at the belt, black heeled boots with gold trim. Majestic, elegant and tasteful: gown closed up to a high golden collar with no neckline opening, legs in opaque black stockings. Correct hands with five fingers. No text, no logo, no signature. Plain flat grey background. Portrait format, whole body from crown to heels, a little space above and below, slightly low camera.
This version: """
G='openai/gpt-image-2.6/sunburst/edit'; g=dict(image_size={'width':1280,'height':1920},quality='high',output_format='png'); N='fal-ai/nano-banana-pro/edit'; n=dict(resolution='2K',output_format='png',aspect_ratio='2:3')
st={
'b1-gown':(G,g,"flowing crimson gown with very wide sweeping sleeves and gold edges, gold bodice trim. Arms open and low in a welcoming, regal gesture, calm smile."),
'b2-commander':(N,n,"crimson gown combined with a short fitted imperial jacket, golden plates on one shoulder only, one long sleeve and a cape sweeping behind. One hand on her hip, the other arm stretched toward the viewer in command, chin up."),
'b3-throw':(G,g,"action pose: crimson gown split at the side for movement, wide sleeves flying. She throws a golden crown spike the size of a dagger with one hand, four more golden spikes float in an arc round her head, fierce grin, wide stance, hair whipping."),
'b4-emerald':(N,n,"emerald green gown with crimson sweeping sleeves and lining, gold edges. Walking toward the viewer with one foot forward, fabric trailing, one hand touching her crown, sly smile."),
'b5-battle':(G,g,"battle outfit with a simple strong silhouette: fitted crimson bodice with gold trim, knee length layered crimson and black skirt, two long coat tails that sweep behind, wide sleeves ending at the forearm, black gloves. Standing side on with crossed arms, looking over her shoulder, confident half smile."),
}
for k,(ep,o,s) in st.items(): json.dump({'prompt':base+s,'images':['u2.png','2-ink.png','5-graphic.png'],**o},open(k+'.json','w')); print(k,ep)
