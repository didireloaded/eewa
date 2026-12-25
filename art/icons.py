"""Blender scenes for the app icon ideas. The colour field, rings and white edge are added by icon_sheet.py.

  blender -b --factory-startup -P icons.py -- [--size 1400] [--samples 128] tok tick combi
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
sys.path.insert(0, HERE)

import kit  # noqa: E402
from beetle import beetle  # noqa: E402
from kit import at, ball, box, mat, prism, puff, tube  # noqa: E402
from things import BLUE, SUN, WHITE, china_bag, plaid, wheel  # noqa: E402

ASPHALT, PAINT = '#241B3A', '#FFFFFF'


def _bend(a, b, c, r, n=24):
    """Two straight stretches of road joined by a curve."""
    u = [(a[i] - b[i]) / math.dist(a, b) for i in (0, 1)]
    v = [(c[i] - b[i]) / math.dist(c, b) for i in (0, 1)]
    half = math.acos(u[0] * v[0] + u[1] * v[1]) / 2
    back, out = r / math.tan(half), r / math.sin(half)
    m = [u[i] + v[i] for i in (0, 1)]
    k = out / math.hypot(*m)
    o = (b[0] + m[0] * k, b[1] + m[1] * k)
    p, q = [(b[0] + w[0] * back, b[1] + w[1] * back) for w in (u, v)]
    a0, a1 = (math.atan2(t[1] - o[1], t[0] - o[0]) for t in (p, q))
    turn = (a1 - a0 + math.pi) % math.tau - math.pi
    arc = [(o[0] + r * math.cos(a0 + turn * i / n), o[1] + r * math.sin(a0 + turn * i / n)) for i in range(n + 1)]
    line = lambda s, e, k: [(s[0] + (e[0] - s[0]) * i / k, s[1] + (e[1] - s[1]) * i / k) for i in range(k)]
    return line(a, p, 20) + arc + line(q, c, 40)[1:] + [c]


def _strip(path, w, cap=8):
    """The outline of a line drawn with a round pen."""
    left, right = [], []
    for i, p in enumerate(path):
        s, e = path[max(0, i - 1)], path[min(len(path) - 1, i + 1)]
        d = math.dist(s, e)
        nx, ny = -(e[1] - s[1]) / d, (e[0] - s[0]) / d
        left.append((p[0] + nx * w / 2, p[1] + ny * w / 2))
        right.append((p[0] - nx * w / 2, p[1] - ny * w / 2))

    def end(p, q):
        a = math.atan2(p[1] - q[1], p[0] - q[0])
        return [(p[0] + w / 2 * math.cos(a + math.pi / 2 - math.pi * i / cap), p[1] + w / 2 * math.sin(a + math.pi / 2 - math.pi * i / cap)) for i in range(1, cap)]

    return left + end(path[-1], path[-2]) + right[::-1] + end(path[0], path[1])


def _cut(path, a, b):
    """The part of a path between two distances along it."""
    out, run = [], 0.
    for p, q in zip(path, path[1:]):
        if a <= run <= b:
            out.append(p)
        run += math.dist(p, q)
    return out


def tick():
    path = _bend((-1.02, .16), (-.34, -.70), (1.04, .98), .42)
    prism(_strip(path, .70, 14), .40, mat(ASPHALT, .42, .5), bevel=.10, segs=5)
    total = sum(math.dist(p, q) for p, q in zip(path, path[1:]))
    dash, gap = .35, .27
    n = int((total + gap) // (dash + gap))
    start = (total - n * dash - (n - 1) * gap) / 2
    for i in range(n):
        s = start + i * (dash + gap)
        prism(_strip(_cut(path, s, s + dash), .13, 6), .05, mat(PAINT, .4, .3, emit=.15), (0, -.205, 0), bevel=.018, segs=3)


def combi():
    """Seen from the front, with its load where a player holds the phone."""
    white, blue, glass, dark = mat(WHITE, .2, .9), mat(BLUE, .24, .8), mat('#1D2B4F', .1, 1), mat('#2B2A3A', .5, .3)
    puff((0, .60, 1.34), (1.20, 1.50, .62), white, e=.34, e2=.28, taper=.13)
    puff((0, .55, .76), (1.30, 1.60, .50), blue, e=.24, e2=.26)
    puff((0, .55, 1.19), (1.31, 1.61, .062), mat(SUN, .3, .7), e=.4, e2=.26)
    with at((0, -.865, 1.50), (-7, 0, 0)):
        puff((0, 0, 0), (.92, .10, .26), glass, e=.30)
        for x, w in ((-.46, .13), (-.24, .06)):
            prism([(x - w / 2 - .07, -.17), (x + w / 2 - .07, -.17), (x + w / 2 + .07, .17), (x - w / 2 + .07, .17)], .02, mat('#6C88C9', .2, .6), (0, -.098, 0), bevel=.008)
    for s in (-1, 1):
        ball((s * .66, -1.03, .82), (.36, .25, .37), mat(WHITE, .22, .5))
        ball((s * .63, -1.20, .93), (.215, .11, .225), mat('#0B0714', .45, 0))
        ball((s * .63 - .07, -1.295, 1.02), .062, mat(WHITE, .2, .2, emit=.6), seg=24)
        with at((s * .90, -.52, .22), (0, 0, 90)):
            wheel((0, 0, 0), .38, .46)
        tube([(s * 1.10, -.72, 1.46), (s * 1.30, -.78, 1.50)], .06, dark)
        puff((s * 1.36, -.80, 1.50), (.13, .10, .22), dark, e=.5)
    tube([(-.34, -1.10, .47), (-.18, -1.13, .385), (0, -1.14, .36), (.18, -1.13, .385), (.34, -1.10, .47)], .07, mat(WHITE, .25, .7))
    with at((.02, .06, 1.90), (0, 3, 3)):
        china_bag((1.16, .70, .56), plaid(1.12, .22))


SCENES = {
    'tok': (lambda: beetle('wink'), dict(az=-7, el=4, keep=lambda p: p.z > 2.0 and abs(p.x) < 1.0)),
    # The whole of him, for Android, where the edge of the picture can move into view.
    'tok-whole': (lambda: beetle('wink'), dict(az=-7, el=4)),
    'tick': (tick, dict(az=-16, el=14)),
    'combi': (combi, dict(az=-13, el=8, keep=lambda p: p.z > .10)),
}

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
size, samples, names = 1400, 128, []
while args:
    a = args.pop(0)
    if a in ('--size', '--samples'):
        v = int(args.pop(0))
        size, samples = (v, samples) if a == '--size' else (size, v)
    else:
        names.append(a)

os.makedirs('icons', exist_ok=True)
for n in names or SCENES:
    build, view = SCENES[n]
    kit.reset()
    build()
    kit.shoot(os.path.join(HERE, 'icons', f'raw-{n}.png'), size=size, samples=samples, **view)
    print('RENDERED', n)
