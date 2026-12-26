"""Writes prototype/maps.js from art-source/maps/spots.json (places and paths on the painted maps, in shares of the picture)."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
spots = json.load(open(os.path.join(here, 'spots.json')))
way = [[.11, .72], [.16, .6], [.235, .42], [.295, .33], [.345, .37], [.42, .56], [.5, .43], [.55, .39], [.62, .5], [.68, .48]]
out = {k.replace('map-', ''): v for k, v in spots.items()}
for i in range(1, 7):
    out.setdefault(f'c{i}', {'path': way, 'boss': [.758, .47, .08]})
lines = ',\n'.join(f'  {k}:{json.dumps(v, separators=(",", ":"))}' for k, v in out.items())
open(os.path.join(here, '../../prototype/maps.js'), 'w').write(
    '// Places and paths on the painted maps, in shares of the picture. Written by art-source/maps/to_game.py from spots.json\nconst MAPS={\n' + lines + '\n};\n')
