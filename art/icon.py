"""App icon, Android layers, browser icon and splash.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P icons.py -- tok tok-whole
  python3 icon.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from icon_sheet import ICONS, ground, icon, mask
from sticker import cut

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '../node_modules/@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf')
OUT = os.path.join(HERE, '../assets/images')
SUN, INK = '#FFCB2E', '#17131F'
S = 1024
# Android shows the middle 72 of 108 units, and promises only a circle of 66.
SAFE = 66 / 108 / 2 * S
SHOWN = 72 / 108


def wordmark(size):
    f = ImageFont.truetype(FONT, 10)
    pt = int(10 * size * .98 / f.getlength('EEWA'))
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((size / 2, size / 2), 'EEWA', font=ImageFont.truetype(FONT, pt), fill=INK, anchor='mm')
    return im.crop(im.getbbox())


def layer(head, middle):
    """Tok on transparency. head is his width across the antennae, middle is how far down the canvas they start."""
    raw = Image.open(os.path.join(HERE, 'icons/raw-tok-whole.png')).convert('RGBA')
    raw = raw.crop(raw.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    # The antennae are the widest thing in the top fifth.
    tips = raw.crop((0, 0, raw.width, raw.height // 5)).getbbox()
    k = head * S / (tips[2] - tips[0])
    raw = raw.resize((round(raw.width * k), round(raw.height * k)), Image.LANCZOS)
    return raw, (round(S / 2 - (tips[0] + tips[2]) / 2 * k), round(middle * S))


def android():
    raw, (x, y) = layer(.43, .285)
    edge = round(S * .020)
    pad = edge + 6
    front = Image.new('RGBA', (S, S), (255, 255, 255, 0))
    front.paste(cut(raw, edge), (x - pad, y - pad))
    # Themed icons use one colour: the shell, the eyes and the mouth stay, the face is a hole.
    # Shares of the width across his antennae, measured from their top left.
    span, left = .43 * S, S / 2 - .43 * S / 2 - x
    solid = Image.new('L', raw.size, 0)
    for py in range(min(raw.height, round(1.04 * span))):
        for px in range(raw.width):
            u, v = (px - left) / span, py / span
            r, g, b, a = raw.getpixel((px, py))
            light, warm = (r * 3 + g * 6 + b) / 10, r - b > 45
            eye = ((u - .374) / .145) ** 2 + ((v - .648) / .155) ** 2 < 1
            mouth = .31 < u < .76 and v > .82
            if a > 128 and (mouth or v < .94) and (light < 95 if eye or mouth else not warm):
                solid.putpixel((px, py), 255)
    dark = solid.filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1))
    one = Image.new('RGBA', (S, S), (255, 255, 255, 0))
    one.paste(Image.merge('RGBA', [Image.new('L', raw.size, 255)] * 3 + [dark]), (x, y))
    top = [math.dist((px, py), (S / 2, S / 2)) for py in range(0, S // 2, 4) for px in range(0, S, 4) if front.getpixel((px, py))[3] > 128]
    print(f'furthest point of his top half {max(top):.0f}, safe circle {SAFE:.0f}')
    return front, ground(SUN, (.5, .5), 1.22 * SHOWN), one


full = icon('tok', **ICONS['tok'])
full.convert('RGB').save(f'{OUT}/icon.png')
front, back, one = android()
front.save(f'{OUT}/adaptive-icon.png')
back.convert('RGB').save(f'{OUT}/adaptive-background.png')
one.save(f'{OUT}/adaptive-monochrome.png')
small = full.resize((196, 196), Image.LANCZOS)
small.putalpha(mask(196, 5))
small.save(f'{OUT}/favicon.png')
wordmark(1000).save(f'{OUT}/splash.png')
