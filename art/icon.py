"""Placeholder app icon and splash: the name in Anton. Replace with a real icon before release."""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '../node_modules/@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf')
OUT = os.path.join(HERE, '../assets/images')
SUN, INK = '#FFCB2E', '#17131F'


def mark(size, lines, width, ground):
    im = Image.new('RGBA', (size, size), ground or (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pt = 10
    while max(d.textlength(t, ImageFont.truetype(FONT, pt + 4)) for t in lines) < size * width:
        pt += 4
    f = ImageFont.truetype(FONT, pt)
    cap, step = pt * .8594, pt * 1.02
    top = (size - cap - step * (len(lines) - 1)) / 2
    for i, t in enumerate(lines):
        d.text((size / 2, top + cap + i * step), t, font=f, fill=INK, anchor='ms')
    return im


os.makedirs(OUT, exist_ok=True)
mark(1024, ['EE', 'WA'], .52, SUN).convert('RGB').save(f'{OUT}/icon.png')
mark(1024, ['EE', 'WA'], .36, None).save(f'{OUT}/adaptive-icon.png')
mark(196, ['EE', 'WA'], .62, SUN).save(f'{OUT}/favicon.png')
wide = mark(1000, ['EEWA'], .98, None)
wide.crop(wide.getbbox()).save(f'{OUT}/splash.png')
