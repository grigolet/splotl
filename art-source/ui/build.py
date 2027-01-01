#!/usr/bin/env python3
"""Render art-source/ui/*.svg into prototype/img/anime-ui.webp and prototype/uidata.js.

Usage:
    source ~/.local/share/splotl-tools/env.sh
    ~/.local/share/splotl-tools/v/bin/python art-source/ui/build.py [--sheet /path/to/ui-sheet.png]
"""
import argparse
import base64
import math
import os
import sys
from io import BytesIO

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

UIICONS = [
    'coin', 'xp', 'challenge', 'expedition', 'story', 'versus', 'training', 'shop', 'heroes', 'options',
    'back', 'play', 'again', 'home', 'lock', 'check', 'plus', 'minus', 'eye', 'info',
    'duel', 'brawl', 'relay', 'room', 'code', 'gun', 'core', 'stats', 'focus', 'upgrade',
    'legendary', 'mythic', 'cards', 'deck', 'trophy', 'clock', 'flag', 'skull', 'boss', 'heal',
    'hp', 'def', 'atk', 'cr', 'cd', 'pen', 'close', 'long', 'ammo', 'tatk',
    'rof', 'dmg', 'time', 'noheal', 'reload', 'slowskill', 'noenergy', 'swapslow', 'elite', 'ember',
    'res', 'nomark', 'air', 'stand', 'drain', 'glass', 'relaychoir', 'powder', 'brass', 'salt',
    'wick', 'shard', 'hearth', 'skill', 'ult', 'swap', 'dash', 'bag', 'gift', 'rank',
    'crown', 'tug', 'dress', 'beacon', 'pawn', 'cogs', 'post',
]

COLS = 10
CELL = 128


def render_atlas(svg_dir: str) -> Image.Image:
    rows = math.ceil(len(UIICONS) / COLS)
    width = COLS * CELL
    height = rows * CELL

    imgs_html = []
    for name in UIICONS:
        svg_path = os.path.join(svg_dir, f'{name}.svg')
        if not os.path.exists(svg_path):
            raise FileNotFoundError(f'Missing SVG icon: {svg_path}')
        with open(svg_path, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('ascii')
        imgs_html.append(
            f'<div class="cell"><img src="data:image/svg+xml;base64,{b64}" width="{CELL}" height="{CELL}"/></div>'
        )

    html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  html, body {{
    width: {width}px;
    height: {height}px;
    background: transparent;
    overflow: hidden;
  }}
  .grid {{
    display: grid;
    grid-template-columns: repeat({COLS}, {CELL}px);
    grid-template-rows: repeat({rows}, {CELL}px);
    width: {width}px;
    height: {height}px;
  }}
  .cell {{
    width: {CELL}px;
    height: {CELL}px;
    overflow: hidden;
  }}
  .cell img {{
    display: block;
    width: {CELL}px;
    height: {CELL}px;
  }}
</style>
</head>
<body>
  <div class="grid">{''.join(imgs_html)}</div>
</body>
</html>"""

    # Render at 2x device scale and downsample with LANCZOS for crisp edges.
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(
            viewport={'width': width, 'height': height},
            device_scale_factor=2,
        )
        page = context.new_page()
        page.set_content(html, wait_until='load')
        page.evaluate(
            "() => Promise.all(Array.from(document.images).map(i => i.decode ? i.decode() : Promise.resolve()))"
        )
        png_bytes = page.screenshot(
            omit_background=True,
            clip={'x': 0, 'y': 0, 'width': width, 'height': height},
        )
        browser.close()

    hi = Image.open(BytesIO(png_bytes)).convert('RGBA')
    if hi.size != (width, height):
        # Downsample each cell independently so neighbors never bleed into adjacent cells.
        atlas = Image.new('RGBA', (width, height), (0, 0, 0, 0))
        scale = hi.width // width
        s_cell = CELL * scale
        for idx in range(len(UIICONS)):
            c = idx % COLS
            r = idx // COLS
            crop = hi.crop((c * s_cell, r * s_cell, (c + 1) * s_cell, (r + 1) * s_cell))
            cell_img = crop.resize((CELL, CELL), Image.Resampling.LANCZOS)
            atlas.paste(cell_img, (c * CELL, r * CELL))
        return atlas
    return hi


def make_contact_sheet(atlas: Image.Image, out_path: str) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    bg = (0x26, 0x23, 0x38, 255)
    grid_line = (0x3a, 0x35, 0x54, 255)
    text_col = (0xf2, 0xee, 0xfb, 255)
    sub_col = (0x9d, 0x95, 0xbc, 255)

    cols = COLS
    rows = math.ceil(len(UIICONS) / cols)
    pad = 12
    cell_w = 184
    cell_h = 166
    sheet_w = cols * cell_w + pad * 2
    sheet_h = rows * cell_h + pad * 2

    sheet = Image.new('RGBA', (sheet_w, sheet_h), bg)
    draw = ImageDraw.Draw(sheet)

    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
        small_font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    except OSError:
        font = ImageFont.load_default()
        small_font = font

    for idx, name in enumerate(UIICONS):
        c = idx % cols
        r = idx // cols
        sx = c * CELL
        sy = r * CELL
        icon = atlas.crop((sx, sy, sx + CELL, sy + CELL))
        icon28 = icon.resize((28, 28), Image.Resampling.LANCZOS)

        ox = pad + c * cell_w
        oy = pad + r * cell_h

        # Subtle cell border
        draw.rectangle([ox + 2, oy + 2, ox + cell_w - 3, oy + cell_h - 3], outline=grid_line, width=1)

        # 128px icon
        sheet.alpha_composite(icon, (ox + 8, oy + 8))

        # 28px icon on the right side
        x28 = ox + 144
        y28 = oy + 44
        sheet.alpha_composite(icon28, (x28, y28))
        draw.text((x28 + 2, y28 + 32), '28px', fill=sub_col, font=small_font)

        # Also show a 28px version snapped to coarse 2px blocks (14->28) to inspect pixel-snap clarity
        icon14 = icon.resize((16, 16), Image.Resampling.LANCZOS).resize((28, 28), Image.Resampling.NEAREST)
        sheet.alpha_composite(icon14, (x28, oy + 96))

        # Label at bottom
        draw.text((ox + 10, oy + 142), f'{idx+1:02d} {name}', fill=text_col, font=font)

    sheet.convert('RGB').save(out_path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description='Build anime-ui.webp atlas and uidata.js')
    parser.add_argument('--sheet', default='', help='Optional path to write a contact sheet PNG')
    args = parser.parse_args()

    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.abspath(os.path.join(here, '..', '..'))
    atlas_path = os.path.join(repo, 'prototype', 'img', 'anime-ui.webp')
    uidata_path = os.path.join(repo, 'prototype', 'uidata.js')

    atlas = render_atlas(here)
    os.makedirs(os.path.dirname(atlas_path), exist_ok=True)
    atlas.save(atlas_path, format='WEBP', lossless=True, quality=100, method=6)

    js_line = 'const UIICONS=[' + ','.join(f"'{n}'" for n in UIICONS) + '];\n'
    with open(uidata_path, 'w', encoding='utf-8') as f:
        f.write(js_line)

    print(f'Wrote {atlas_path} ({atlas.width}x{atlas.height}, {os.path.getsize(atlas_path)} bytes)')
    print(f'Wrote {uidata_path} ({len(UIICONS)} icons)')

    if args.sheet:
        make_contact_sheet(atlas, args.sheet)
        print(f'Wrote contact sheet {args.sheet}')


if __name__ == '__main__':
    main()
