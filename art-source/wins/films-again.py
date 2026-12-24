import json; from PIL import Image
T=dict(lumi="She bends her knees, makes one small low hop with a quick half turn towards the viewer, holding the brim of her big pointed witch hat with one hand the whole time, skirt and violet curls swinging, lands on crossed ankles facing the viewer with a little bounce, makes a V sign beside her cheek and winks. The hat always keeps its tall bent pointed shape.",
nyra="She bends her knees softly, rises only a little off the ground and turns towards the viewer in one graceful half turn, robe, wide sleeves and long white braid flowing round her, comes down on her toes facing the viewer, lays one hand on her heart and lifts the other open palm to the sky.")
for h,t in T.items():
    bg=(255,0,255) if h=='lumi' else None
    for k in 'SE':
        q=Image.open(f'{h}-{k}.png').convert('RGB'); c=bg or q.getpixel((5,5)); z=int(1024*.8); b=Image.new('RGB',(1024,1024),c); b.paste(q.resize((z,z),Image.LANCZOS),((1024-z)//2,1024-z-10)); b.save(f'{h}-{k}2.png')
    a=json.load(open(f'v-{h}.json')); p=a['prompt']; i=p.index('at the end. ')+12; j=p.index(' The final pose is reached'); a['prompt']=p[:i]+t+p[j:]; a['start_image_url']=f'{h}-S2.png'; a['end_image_url']=f'{h}-E2.png'; json.dump(a,open(f'v-{h}2.json','w'))
