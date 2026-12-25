"""Contact sheet of renders, for checking the set as a family."""
import sys
from PIL import Image

out, cell, cols, *names = sys.argv[1:]
cell, cols = int(cell), int(cols)
back = ['#FFC928', '#8EDB4F', '#4E97FF', '#FF7A75', '#8B8CF5']
rows = -(-len(names) // cols)
sheet = Image.new('RGB', (cell * cols, cell * rows), '#fff')
for i, n in enumerate(names):
    im = Image.open(n).convert('RGBA')
    im.thumbnail((cell - 24, cell - 24), Image.LANCZOS)
    tile = Image.new('RGBA', (cell, cell), back[(i + i // cols) % len(back)])
    tile.alpha_composite(im, ((cell - im.width) // 2, (cell - im.height) // 2))
    sheet.paste(tile.convert('RGB'), (i % cols * cell, i // cols * cell))
sheet.save(out)
