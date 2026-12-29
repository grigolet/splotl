"""Rebuild the expedition pictures with Pillow."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / 'prototype/img'
FAMILIES = 'powder brass salt wick shard hearth'.split()
IDS = re.findall(r"^  \['(\w+)',", (ROOT/'prototype/cards.js').read_text(), re.M)
assert len(IDS) == 48 + 13   # the 48 of the main families, then 6 crown cards and 7 of the tugboat
# The cards of round 33: file, place on the sheet (left to right, top to bottom)
EXTRA = [('crown1',0),('crown1',1),('crown1',2),('crown1',3),('crown2',0),('crown2',1),('tug1',0),('tug1',1),('tug1',2),('tug1',3),('tug2',0),('tug2',1),('tug2',2)]
def extra(name, n):
    src = Image.open(HERE/f'{name}.webp').convert('RGB'); w,h = 768,512
    x,y = n%2*w, n//2*h
    tile = src.crop((x+6,y+4,x+w-6,y+h-4)).resize((240,160), Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(1,65,4))
    return tile.quantize(colors=128,dither=Image.Dither.NONE).convert('RGB')

def render(family, colors=160, sharp=65):
    tiles = []
    for n in (1, 2):
        src = Image.open(HERE/f'{family}{n}.webp').convert('RGB')
        w,h = src.width//2,src.height//2
        for x,y in [(0,0),(w,0),(0,h),(w,h)]:
            art = src.crop((x+6,y+4,x+w-6,y+h-4))
            replacement = {("brass", 4): "barrel", ("shard", 0): "cold"}.get((family, len(tiles)))
            if replacement:
                art = Image.open(HERE/f"{replacement}.webp").convert("RGB")
            tile = art.resize((240,160), Image.Resampling.LANCZOS)
            tiles.append(tile.filter(ImageFilter.UnsharpMask(1,sharp,4)))
    strip = Image.new('RGB',(1920,160))
    for i,tile in enumerate(tiles):
        strip.paste(tile,(240*i,0))
    pal = strip.quantize(colors=colors)
    return [t.quantize(palette=pal,dither=Image.Dither.NONE).convert('RGB') for t in tiles]

if __name__ == '__main__':
    sheet = Image.new('RGB',(8*248+8,6*184+8),'#121324')
    pen = ImageDraw.Draw(sheet)
    for row,family in enumerate(FAMILIES):
        for col,tile in enumerate(render(family)):
            key = IDS[row*8+col]
            tile.resize((480,320),Image.Resampling.NEAREST).save(
                OUT/f'card-{key}.webp',lossless=True,method=5)
            x,y = 8+248*col,8+184*row
            sheet.paste(tile,(x,y))
            pen.text((x+2,y+162), key, fill='#eee5dc')
    for key,(name,n) in zip(IDS[48:],EXTRA):
        extra(name,n).resize((480,320),Image.Resampling.NEAREST).save(OUT/f'card-{key}.webp',lossless=True,method=5)
    overview = ROOT/'docs/round28/cards-overview.png'
    overview.parent.mkdir(parents=True,exist_ok=True)
    sheet.save(overview)
