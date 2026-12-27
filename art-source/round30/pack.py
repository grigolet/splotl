"""Run from repo root with Pillow. Reuse the pre-warden harbour art."""
import io
import subprocess
from pathlib import Path
from PIL import Image

path = 'prototype/img/harbour.webp'
old = Image.open(io.BytesIO(subprocess.check_output(['git', 'show', 'af23ea7:'+path])))
atlas = Image.new('RGBA', (1024, 1108))
atlas.paste(old.crop((0, 0, 1024, 384)))
atlas.paste(old.crop((0, 636, 1024, 928)), (0, 816))
warden = Image.open(Path(__file__).with_name('warden.png'))
for row in range(2):
    for col, x in enumerate([295, 886, 1477]):
        # Align the helmet seam and knuckles. Leave padding around the wing tips.
        y = 392 + row*444
        frame = warden.crop((x-295, y-384, x+295, y+6))
        frame.putalpha(frame.getchannel('A').point(lambda a: 0 if a < 45 else a))
        atlas.paste(frame.resize((295, 195), Image.Resampling.LANCZOS),
                    (13+320*col, 398+208*row))
atlas.save(path, quality=90, method=6)
print(Path(path).stat().st_size)
