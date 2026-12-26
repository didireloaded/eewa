"""Packs the turning combi into one sheet of stickers, and writes the numbers the road needs.

  python3 spin_sheet.py
"""
import json
import math
import os

from PIL import Image

from sticker import cut
from turns import CELL, COLUMNS, HEIGHT, TURNS

HERE = os.path.dirname(os.path.abspath(__file__))
SPIN = os.path.join(HERE, 'out', 'spin')
SHEET = os.path.join(HERE, '..', 'assets', 'art', 'spin', 'combi.webp')
INDEX = os.path.join(HERE, '..', 'src', 'theme', 'spin-numbers.ts')
# Pixels across one picture in the sheet, and the white edge around the combi in those pixels.
SIZE, EDGE = 256, 7

rows = math.ceil(len(TURNS) / COLUMNS)
sheet = Image.new('RGBA', (COLUMNS * SIZE, rows * SIZE), (255, 255, 255, 0))
for i in range(len(TURNS)):
    raw = Image.open(os.path.join(SPIN, f'{i:02d}.png')).convert('RGBA')
    k = raw.width / SIZE
    edge = round(EDGE * k)
    done = cut(raw, edge)
    pad = edge + 6
    done = done.crop((pad, pad, pad + raw.width, pad + raw.height))
    left, top, right, bottom = done.getchannel('A').getbbox()
    if min(left, top, raw.width - right, raw.height - bottom) < 2 * k:
        raise SystemExit(f'Picture {i} ({TURNS[i]} degrees) touches the side of its cell. Raise CELL in turns.py.')
    sheet.paste(done.resize((SIZE, SIZE), Image.LANCZOS), (i % COLUMNS * SIZE, i // COLUMNS * SIZE))
os.makedirs(os.path.dirname(SHEET), exist_ok=True)
sheet.save(SHEET, quality=84, alpha_quality=90, method=6)

foot = json.load(open(os.path.join(SPIN, 'foot.json')))
with open(INDEX, 'w') as fh:
    fh.write(f"""// Written by art/spin_sheet.py: the combi from every side, in one picture.
export const SPIN = {{
  columns: {COLUMNS},
  rows: {rows},
  /** Height of the camera above the road, in degrees. */
  height: {HEIGHT},
  /** Lengths of the model across one picture. The combi is 3.5 long. */
  units: {CELL},
  /** Where the middle of the wheels touches the road, as a share of a picture. */
  foot: {{ x: {foot[0]:.4f}, y: {foot[1]:.4f} }},
  /** The angle each picture was taken from. 270 drives down the page, 90 up it. */
  turns: {json.dumps(TURNS)},
}} as const;
""")
print('sheet', sheet.size, round(os.path.getsize(SHEET) / 1024), 'KB', 'foot', foot)
