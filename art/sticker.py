"""Turns raw renders into stickers: trims, adds the white cut edge, saves WebP and the art index.

  python3 sticker.py            every render in out/
  python3 sticker.py taxi seal  only these
"""
import json
import math
import os
import sys

from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, ART = os.path.join(HERE, 'out'), os.path.join(HERE, '..', 'assets', 'art')
INDEX = os.path.join(HERE, '..', 'src', 'theme', 'art.ts')

# Shown small, so they need a heavier edge to stay visible.
HEAVY = {'combi': .040, 'oryx': .040, 'flamingo': .040, 'warthog': .040, 'seal': .040,
         'lion': .040, 'leopard': .040, 'cheetah': .040, 'rhino': .040, 'buffalo': .040}
SIZE = {'combi': 420, 'oryx': 480, 'flamingo': 480, 'warthog': 480, 'seal': 480,
        'lion': 480, 'leopard': 480, 'cheetah': 480, 'rhino': 480, 'buffalo': 480,
        'robot-red': 700, 'robot-amber': 700, 'robot-green': 700, 'cards': 640, 'whistle': 640, 'stop': 640}


def cut(im, edge):
    """Puts the white edge of a cut sticker around a render."""
    pad = edge + 6
    w, h = im.width + pad * 2, im.height + pad * 2
    alpha = Image.new('L', (w, h), 0)
    alpha.paste(im.getchannel('A'), (pad, pad))
    solid = alpha.point(lambda a: 255 if a > 90 else 0)
    grown = solid.copy()
    for step in (1, .62, .3):
        for i in range(56):
            t = math.tau * i / 56
            grown = ImageChops.lighter(grown, ImageChops.offset(solid, round(edge * step * math.cos(t)), round(edge * step * math.sin(t))))
    # Blur then cut again: rounds the notches so the edge looks like it came off a cutter.
    soft = grown.filter(ImageFilter.GaussianBlur(edge * .42)).point(lambda a: max(0, min(255, (a - 118) * 14)))
    grown = ImageChops.lighter(soft, solid).filter(ImageFilter.GaussianBlur(.8))
    out = Image.new('RGBA', (w, h), (255, 255, 255, 0))
    out.putalpha(grown)
    body = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    body.paste(im, (pad, pad))
    return Image.alpha_composite(out, body)


def sticker(name):
    im = Image.open(os.path.join(OUT, name + '.png')).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    out = cut(im, round(max(im.size) * HEAVY.get(name, .026)))
    top = SIZE.get(name, 860)
    out.thumbnail((top, top), Image.LANCZOS)
    out.save(os.path.join(ART, name + '.webp'), quality=88, alpha_quality=92, method=6)
    return out.size


def main():
    os.makedirs(ART, exist_ok=True)
    names = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.png'))
    for n in names:
        sticker(n)

    lines, total = [], 0
    for f in sorted(os.listdir(ART)):
        if not f.endswith('.webp'):
            continue
        n = f[:-5]
        w, h = Image.open(os.path.join(ART, f)).size
        total += os.path.getsize(os.path.join(ART, f))
        lines.append(f"  {json.dumps(n) if '-' in n else n}: {{ source: require('../../assets/art/{f}'), ratio: {w / h:.3f} }},".replace('"', "'"))
    with open(INDEX, 'w') as fh:
        fh.write('// Written by art/sticker.py. ratio is width over height.\n'
                 'export const ART = {\n' + '\n'.join(lines) + '\n} as const;\n\nexport type ArtName = keyof typeof ART;\n')
    print(len(lines), 'stickers', round(total / 1024), 'KB')


if __name__ == '__main__':
    main()
