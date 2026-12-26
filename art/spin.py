"""Renders the combi from every angle in turns.py, for the road to steer.

  blender -b --factory-startup -P spin.py -- [--size 480] [--samples 64]
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
sys.path.insert(0, HERE)

import kit  # noqa: E402
from things import combi  # noqa: E402
from turns import CELL, HEIGHT, TURNS  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
size = int(args[args.index('--size') + 1]) if '--size' in args else 480
samples = int(args[args.index('--samples') + 1]) if '--samples' in args else 64
folder = os.path.join(HERE, 'out', 'spin')
os.makedirs(folder, exist_ok=True)
kit.reset()
combi()
foot = kit.turntable(folder, TURNS, el=HEIGHT, cell=CELL, size=size, samples=samples)
with open(os.path.join(folder, 'foot.json'), 'w') as fh:
    json.dump(foot, fh)
print('SPUN', len(TURNS), 'foot', foot)
