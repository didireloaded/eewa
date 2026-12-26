"""The logo: the name with Tok in front, as the opening leaves them (src/screens/welcome/opening.tsx).

  python3 logo.py
"""
import os

from PIL import Image, ImageDraw, ImageFont

from sticker import cut

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '../node_modules/@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf')
OUT = os.path.join(HERE, '../assets/logo')
SUN, INK = '#FFCB2E', '#17131F'
WIDTH, OVERLAP, TOK = 2000, .62, 1.36


def tight(im):
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())


def logo():
    font = ImageFont.truetype(FONT, 1000)
    font = ImageFont.truetype(FONT, int(1000 * WIDTH / (font.getbbox('EEWA')[2] - font.getbbox('EEWA')[0])))
    x0, y0, x1, y1 = font.getbbox('EEWA')
    cap = y1 - y0
    tok = tight(Image.open(os.path.join(HERE, 'out/tok-wave.png')).convert('RGBA'))
    tok = cut(tok, round(max(tok.size) * .026))
    height = round(cap * TOK)
    tok = tok.resize((round(tok.width * height / tok.height), height), Image.LANCZOS)
    im = Image.new('RGBA', (x1 - x0, round(cap * OVERLAP) + height), (255, 255, 255, 0))
    ImageDraw.Draw(im).text((-x0, -y0), 'EEWA', font=font, fill=INK)
    im.alpha_composite(tok, ((im.width - tok.width) // 2, round(cap * OVERLAP)))
    return im


os.makedirs(OUT, exist_ok=True)
clear = logo()
clear.save(f'{OUT}/eewa-logo.png', optimize=True)
side = 2600
field = Image.new('RGBA', (side, side), SUN)
field.alpha_composite(clear, ((side - clear.width) // 2, (side - clear.height) // 2))
field.convert('RGB').resize((1600, 1600), Image.LANCZOS).save(f'{OUT}/eewa-logo-yellow.png', optimize=True)
print(clear.size, {f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in os.listdir(OUT)})
