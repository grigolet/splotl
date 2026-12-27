"""Pack the named PNG exports from prompts.md. Run from repo root with source directory as argument."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageEnhance
import sys
src = Path(sys.argv[1])
out = Path('prototype/img')
def read(name):
    return Image.open(src / (name+'.png'))

read('low').resize((1600,800),Image.Resampling.LANCZOS).save(out/'map-harbour.webp',quality=84)
for name in ['1v1','brawl','3v3']:
    p = ImageOps.fit(read('bases' if name=='3v3' else name),(240,300),Image.Resampling.LANCZOS)
    p = p.filter(ImageFilter.UnsharpMask(1,115,3)).quantize(160).convert('RGB')
    p = p.resize((720,900),Image.Resampling.NEAREST)
    path = out / ('vs-'+name+'.webp')
    p.save(path,lossless=True,method=6)
    assert path.stat().st_size < 130000

# Bottom centre anchors in map pixels at 2x. Keep the same scale within each action.
sheet = Image.new('RGBA',(1024,928))
def put(pic,x,y,w,h):
    pic = pic.resize((w,h),Image.Resampling.LANCZOS)
    sheet.alpha_composite(pic,(x-w//2,y-h))

def trim(pic):
    return pic.crop(pic.getchannel('A').point(lambda a: 255 if a>70 else 0).getbbox())

people = read('folk')
for j in range(8):
    x,y = j%4*362,j//4*360
    p = trim(people.crop((x,y,x+362,y+360)))
    h = [103,108,109,91,110,84,86,86][j]
    put(p,64+j*128,124,round(h*p.width/p.height),h)
poses = read('actions')
for row,(t,b) in enumerate([(0,303),(303,600),(600,913),(913,1247)]):
    for col,(l,r) in enumerate([(0,301),(301,613),(613,948),(948,1261)]):
        p = trim(poses.crop((l,t,r,b)))
        j = row*4+col
        dx = [0,-5,0,4,0,-6,0,0,0,0,10,0,0,0,-10,0][j]
        put(p,64+j%8*128+dx,252+j//8*128,round(.36*p.width),round(.36*p.height))
dragon = read('drake')
for j,(x,y) in enumerate([(324,573),(968,573),(324,1156),(968,1156)]):
    p = dragon.crop((x-312,y-550,x+312,y+5))
    # Keep the other row out of the folded wing frames.
    if j>1: p.paste((0,0,0,0),(0,0,624,100))
    put(p,128+256*j,622,252,224)
gestures = read('gestures')
for row in range(2):
    for col in range(4):
        x,y = 443*col,444*row
        p = trim(gestures.crop((x,y,x+443,y+443)))
        # The free arm extends right. Anchor the left shoulder instead of recentering.
        w,h = round(.27*p.width),round(.27*p.height)
        put(p,439+col*128+w//2,760+row*128,w,h)
ship = ImageEnhance.Color(trim(read('ship'))).enhance(.82)
put(ship,200,920,400,284)
sheet.save(out/'harbour.webp',quality=92,method=5)
