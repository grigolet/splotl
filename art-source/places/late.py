"""Rebuild Flood Tide and The Citadel from their six paintings with python art-source/places/late.py."""
from pathlib import Path
import sys
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import places

places.P.update(
    flood=dict(night=None, haze=dict(sky=None, far=None, mid=((155,219,209),.43,64),
               near=((110,193,184),.42,84), props=((90,167,163),.4,0))),
    citadel=dict(night=None, haze=dict(sky=None, far=None, mid=((193,164,215),.31,64),
                 near=((164,145,204),.49,84), props=((147,121,186),.44,0))))


def thumbnail(name, layers):
    canvas = Image.new('RGBA', layers[0].size)
    for layer in layers:
        canvas.alpha_composite(layer.convert('RGBA'))
    x = 70 if name == 'flood' else 240
    view = canvas.crop((x, 65, x+1120, 690)).convert('RGB')
    view.resize((448, 250), Image.Resampling.LANCZOS).save(
        f'{places.out}place-{name}.webp', quality=82)


if __name__ == '__main__':
    places.thumb = thumbnail
    for place in sys.argv[1:] or ['flood', 'citadel']:
        places.run(place)
