"""Puts the icon renders on their colour field: rings behind, white cut edge, 1024 square, no transparency.
Also writes sheet.png, with every idea at the sizes and shapes phones use.

  python3 icon_sheet.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

from sticker import cut

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icons')
FONTS = os.path.join(HERE, '../../node_modules/@expo-google-fonts')
S = 1024
# The same bands as src/components/rings.tsx.
BANDS = ((1, .20), (.78, .24), (.56, .30))
# field, share of the square the object fills, where its middle sits, ring size, stands on the bottom edge
ICONS = {
    'tok': dict(field='#FFCB2E', fill=.95, at=(.5, .5), rings=1.22, stand=True),
    'tick': dict(field='#1FC46B', fill=.80, at=(.5, .5), rings=1.22, stand=False),
    'combi': dict(field='#FF7A75', fill=.93, at=(.5, .5), rings=1.22, stand=True),
}


def ground(colour, centre, size):
    im = Image.new('RGBA', (S * 2, S * 2), colour)
    for share, light in BANDS:
        r = S * size * share
        x, y = centre[0] * S * 2, centre[1] * S * 2
        band = Image.new('RGBA', im.size, (255, 255, 255, 0))
        ImageDraw.Draw(band).ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, round(255 * light)))
        im = Image.alpha_composite(im, band)
    return im.resize((S, S), Image.LANCZOS)


def icon(name, field, fill, at, rings, stand, shrink=1):
    """shrink pulls the object in for Android, which cuts icons to a circle."""
    fill *= shrink
    raw = Image.open(os.path.join(HERE, f'raw-{name}.png')).convert('RGBA')
    box = raw.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    raw = raw.crop(box)
    k = S * fill / max(raw.size)
    raw = raw.resize((round(raw.width * k), round(raw.height * k)), Image.LANCZOS)
    edge = round(S * .030)
    done = cut(raw, edge)
    pad = edge + 6
    x = round(at[0] * S - raw.width / 2) - pad
    y = (S - raw.height if stand else round(at[1] * S - raw.height / 2)) - pad
    im = ground(field, at, rings)
    over = Image.new('RGBA', (S, S), (255, 255, 255, 0))
    over.paste(done, (x, y))
    im = Image.alpha_composite(im, over)
    return im


def mask(size, n):
    """n = 5 is close to the shape an iPhone cuts, 2 is a circle."""
    k = size * 4
    m = Image.new('L', (k, k), 0)
    pts = []
    for i in range(720):
        a = math.tau * i / 720
        c, s = math.cos(a), math.sin(a)
        pts.append((k / 2 + math.copysign(abs(c) ** (2 / n), c) * k / 2, k / 2 + math.copysign(abs(s) ** (2 / n), s) * k / 2))
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return m.resize((size, size), Image.LANCZOS)


def sheet(names):
    anton = os.path.join(FONTS, 'anton/400Regular/Anton_400Regular.ttf')
    fig = os.path.join(FONTS, 'figtree/600SemiBold/Figtree_600SemiBold.ttf')
    W, col, big = 1780, 580, 500
    im = Image.new('RGB', (W, 1010), '#FFFFFF')
    d = ImageDraw.Draw(im)
    for i, (name, title, line) in enumerate(names):
        x = 60 + i * col
        full, small = icon(name, **ICONS[name]), icon(name, **ICONS[name], shrink=.80)
        full.convert('RGB').save(os.path.join(HERE, f'icon-{name}.png'))
        im.paste(full.convert('RGB').resize((big, big), Image.LANCZOS), (x, 50), mask(big, 5))
        d.text((x, 640), title, font=ImageFont.truetype(anton, 52), fill='#17131F', anchor='ls')
        d.text((x, 690), line, font=ImageFont.truetype(fig, 25), fill='#5C5568', anchor='ls')
        for y, ground_ in ((730, '#EFECF4'), (860, '#17131F')):
            d.rounded_rectangle((x, y, x + big, y + 112), 28, fill=ground_)
            at_x = x + 26
            for src, n, size in ((full, 5, 80), (full, 5, 60), (full, 5, 40), (small, 2, 80), (small, 2, 60)):
                im.paste(src.convert('RGB').resize((size, size), Image.LANCZOS), (at_x, y + 56 - size // 2), mask(size, n))
                at_x += size + 26
    im.save(os.path.join(HERE, 'sheet.png'))


if __name__ == '__main__':
    sheet((
        ('tok', 'TOK', 'Knows the word, may not say it'),
        ('tick', 'THE B1 TICK', 'The road bends into a right answer'),
        ('combi', 'THE LOADED COMBI', 'Its load sits where you hold the phone'),
    ))
