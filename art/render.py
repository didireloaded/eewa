"""Blender entry point.

  blender -b --factory-startup -P render.py -- [--size 1100] [--samples 96] name name ...
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
sys.path.insert(0, HERE)

import kit  # noqa: E402
from beetle import beetle  # noqa: E402

SCENES = {f'tok-{p}': (lambda p=p: beetle(p), dict(az=-20 if p != 'phone' else -12, el=8)) for p in ('wave', 'phone', 'cheer', 'nope', 'write', 'fall', 'oops')}
try:
    from things import THINGS
    SCENES.update(THINGS)
except ImportError as e:
    print('things.py not ready:', e)

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
size, samples, names = 1100, 96, []
while args:
    a = args.pop(0)
    if a == '--size':
        size = int(args.pop(0))
    elif a == '--samples':
        samples = int(args.pop(0))
    else:
        names.append(a)

os.makedirs('out', exist_ok=True)
for n in names or SCENES:
    build, view = SCENES[n]
    kit.reset()
    build()
    kit.shoot(os.path.join(HERE, 'out', n + '.png'), size=size, samples=samples, **view)
    print('RENDERED', n)
