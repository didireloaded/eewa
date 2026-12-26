"""One model for each stop on the B1, plus road furniture and team animals."""
import math
import random

from kit import aim, at, ball, box, cyl, fuse, gem, lathe, mat, ngon, paint, prism, puff, ring, rrect, spot, star, tube, words

ANTON = '../node_modules/@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf'
INK, WHITE, SUN, CORAL, BLUE, LEAF, SAND, CREAM = '#241B3A', '#FFFFFF', '#FFC928', '#FF5A55', '#2E7BFF', '#22A95A', '#F2A65A', '#FFF1D6'


def googly(p, r=.13, look=(0, 0), face=(0, -1, 0), pupil=.62):
    with at(p, aim(face)):
        ball((0, 0, 0), (r, r, r * .72), mat(WHITE, .22, .5))
        ball((look[0], -look[1], r * .50), (r * pupil, r * pupil, r * .34), mat('#0B0714', .45, 0))
        ball((look[0] - r * .2, -look[1] - r * .22, r * .80), r * .17, mat(WHITE, .2, .2, emit=.6), seg=16)


def bead(p, r=.09):
    ball(p, r, mat('#120C1F', .12, 1), seg=32)
    ball((p[0] - r * .3, p[1] - r * .72, p[2] + r * .42), r * .28, mat(WHITE, .2, .2, emit=.6), seg=16)


def wheel(p, r=.34, w=.26, hub='#D9DEE6', far=False):
    with at(p, (-90 if far else 90, 0, 0)):
        cyl((0, 0, 0), r, w, mat('#1B1A24', .7, .1), bevel=.08)
        cyl((0, 0, w * .10), r * .58, w, mat(hub, .3, .5, metal=.4), bevel=.04)
        cyl((0, 0, w * .16), r * .20, w, mat('#8E97A8', .3, .5, metal=.6), bevel=.03)


def plaid(k=1.55, shift=.0):
    def fn(x, y, z):
        u = ((x + y) * k + shift).frac()
        v = (z * k + shift).frac()
        a, b = u < .46, v < .46
        return [(a, '#8FB8FF'), (b, '#8FB8FF'), (a & b, '#2F66E8'),
                ((u > .66) & (u < .78), CORAL), ((v > .66) & (v < .78), CORAL)]
    return paint(fn, WHITE, .5, .25)


def china_bag(size=(1.25, .68, .92), cloth=None):
    a, b, c = size
    puff((0, 0, c), size, cloth or plaid(), e=.24, taper=.06)
    box((0, 0, c * 2 - .01), (a * 1.62, .07, .05), mat(BLUE, .4, .4), bevel=.02)
    for y in (-b * 1.0, b * 1.0):
        for x in (-a * .45, a * .45):
            tube([(x, y * 1.01, .16), (x, y * 1.035, c), (x, y * .92, c * 1.94)], .062, mat(CORAL, .5, .2), flat=(1.5, .55))
        tube([(-a * .45, y * .92, c * 1.94), (-a * .36, y * .75, c * 2.42), (0, y * .65, c * 2.62),
              (a * .36, y * .75, c * 2.42), (a * .45, y * .92, c * 1.94)], .062, mat(CORAL, .5, .2), flat=(1.3, .8))


def december():
    green = mat('#17A05B', .5, .25)
    with at((.10, .30, 1.62), (0, 7, 0)):
        for z, r, h in ((.0, .98, .92), (.56, .78, .84), (1.08, .56, .76)):
            lathe([(0, z), (r * .86, z), (r, z + .06), (r * .96, z + .14), (r * .10, z + h), (0, z + h + .03)], green)
        random.seed(4)
        for i, (a, z, r) in enumerate(((-100, .24, .90), (-60, .36, .80), (-125, .78, .66), (-78, .86, .62), (-42, .74, .70), (-95, 1.32, .44), (-60, 1.42, .38))):
            ball((r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), z), .115, mat((SUN, CORAL, WHITE, SUN, BLUE, CORAL, SUN)[i], .2, .8))
        prism(star(5, .34, .16), .12, mat('#FFD23F', .25, .6, emit=.12), (0, 0, 2.02), bevel=.035)
    china_bag()


def north():
    trunk = paint(lambda x, y, z: [(((z * 3.2).frac() < .16), '#8F7258')], '#C2A184', .7, .1)
    ball((0, 0, .02), (1.15, .85, .20), mat('#FFD98C', .8, .05))
    tube([(0, 0, .22), (.09, 0, 1.0), (.03, 0, 1.9), (-.06, 0, 2.9)], [.27, .22, .33, .19], trunk)
    fan = [(-.05, -.04)] + [((.60 if k % 2 == 0 else .36) * math.sin(math.radians(-104 + k * 16)), (.60 if k % 2 == 0 else .36) * math.cos(math.radians(-104 + k * 16))) for k in range(14)] + [(.05, -.04)]
    greens = [mat(c, .45, .35) for c in ('#0F8A4C', '#18A65C', '#3CCB78')]
    with at((-.06, 0, 3.05)):
        ball((0, 0, 0), .30, mat('#8A6A4C', .7, .1))
        # darkest leaves at the back, lightest in front, with gaps so each fan reads
        for y, shade, reach, tilt, turns in ((.34, 0, 1.02, -8, (-138, -98, -58, -18, 20, 60, 100, 140)), (-.06, 1, .70, 10, (-118, -74, -30, 38, 82, 122)), (-.36, 2, .36, 24, (-86, -8, 72))):
            for t in turns:
                with at((0, y, 0), (0, t, 0)):
                    tube([(0, 0, .05), (0, 0, reach * .55), (0, 0, reach)], [.07, .055, .05], greens[1])
                    with at((0, 0, reach), (tilt, 0, 0)):
                        prism(fan, .08, greens[shade], bevel=.028, segs=3)
        for x, z in ((-.30, -.46), (-.06, -.60), (.20, -.58), (.40, -.42)):
            ball((x, -.44, z), .175, mat('#8A4B25', .3, .6))


def elephant():
    skin = mat('#A8B3CE', .5, .25)
    parts = [ball((0, .62, 1.24), (.86, 1.02, .84), None), ball((0, -.50, 1.72), (.66, .62, .64), None), ball((0, -.86, 1.55), (.42, .42, .42), None)]
    for x, y in ((-.46, .02), (.46, .02), (-.46, 1.18), (.46, 1.18)):
        parts.append(cyl((x, y, .45), .29, .92, None, bevel=.10))
    parts.append(tube([(0, -1.02, 1.60), (0, -1.36, 1.30), (0, -1.50, .86), (.03, -1.72, .60), (.06, -2.02, .74), (.05, -2.10, 1.06)], [.29, .25, .20, .17, .15, .14], None))
    parts.append(tube([(0, 1.58, 1.46), (.10, 1.80, 1.20), (.05, 1.84, .86)], [.08, .06, .07], None))
    fuse(parts, skin, .035, 9)
    for s in (-1, 1):
        with at((s * .88, -.30, 1.92), (0, s * 10, s * -26)):
            fuse([ball((0, 0, 0), (.60, .115, .64), None), ball((s * .05, 0, -.34), (.42, .10, .42), None)], skin, .03, 6)
            ball((s * .03, -.075, -.05), (.42, .07, .45), mat('#FF9FA6', .6, .1))
        bead((s * .30, -1.055, 1.90), .095)
        tube([(s * .24, -1.10, 1.42), (s * .30, -1.36, 1.24), (s * .30, -1.56, 1.32)], [.085, .075, .035], mat('#FFF8E6', .3, .5))
        for x in (-.13, 0, .13):
            ball((s * .46 + x, -.255, .10), (.06, .04, .065), mat('#FFF1D6', .4, .3), seg=20)


def helmet():
    shell = mat('#FFC21A', .28, .7)
    half = [(math.cos(math.radians(a)), .92 * math.sin(math.radians(a))) for a in range(0, 91, 4)]
    with at((0, 0, .45)):
        tube([(-1.55, .85, -.42), (.05, .92, .72), (1.28, .85, 1.62)], .10, mat('#B9743A', .55, .2), raw=False)
        tube([(.70, .82, 2.18), (1.12, .84, 1.76), (1.36, .84, 1.46), (1.66, .84, .86)], [.05, .15, .16, .04], mat('#C9D1DE', .28, .5, metal=.7), flat=(1, .75))
        lathe([(0, 0)] + half, shell)
        ball((0, -.13, .02), (1.24, 1.34, .085), shell)
        for x, w in ((0, .15), (-.40, .09), (.40, .09)):
            k = math.sqrt(1 - (x / 1.02) ** 2)
            pts = [(x, -k * 1.0 * math.cos(math.radians(a)), .92 * k * math.sin(math.radians(a))) for a in range(12, 169, 6)]
            tube(pts, w, shell, raw=True, flat=(1, .5))
        ring((0, 0, .20), 1.01, .055, mat(INK, .6, .1), scale=(1, 1, 1.5))
        with at((0, -1.06, .50), (78, 0, 0)):
            cyl((0, 0, .0), .35, .34, mat('#2B2A3A', .4, .5), bevel=.07)
            cyl((0, 0, .15), .27, .12, mat('#DDE4EE', .25, .5, metal=.6), bevel=.04)
            ball((0, 0, .18), (.23, .23, .10), mat('#FFF6C9', .2, .6, emit=2.2))


def tyre():
    rubber = mat('#262433', .62, .18)
    with at((0, 0, 1.3), (0, 0, 22)):
        with at((0, 0, 0), (90, 0, 0)):
            prof = [(.70, -.30), (.98, -.38), (1.18, -.34), (1.27, -.20), (1.29, 0), (1.27, .20), (1.18, .34), (.98, .38), (.70, .30), (.70, -.30)]
            lathe(prof, rubber)
            for i in range(30):
                a = 360 * i / 30
                for side in (-1, 1):
                    with at((0, 0, 0), (0, 0, a + (6 if side > 0 else 0))):
                        box((1.27, 0, side * .19), (.13, .17, .25), rubber, bevel=.03, segs=2)
            cyl((0, 0, 0), .72, .52, mat('#D7DEE9', .28, .6, metal=.55), bevel=.06)
            ring((0, 0, .26), .66, .05, mat('#F2F5FA', .25, .6, metal=.4))
            for i in range(6):
                with at((0, 0, 0), (0, 0, i * 60)):
                    ball((.45, 0, .25), (.13, .10, .06), mat('#4A4B60', .6, .1))
            cyl((0, 0, .27), .20, .12, mat('#AAB3C4', .3, .5, metal=.6), bevel=.04)
            for i in range(5):
                a = math.radians(i * 72 + 18)
                cyl((.285 * math.cos(a), .285 * math.sin(a), .30), .058, .10, mat('#6F7788', .3, .5, metal=.7), bevel=.015, steps=6)
    steel = mat(CORAL, .32, .6)
    with at((1.02, -.80, .92), (-10, 24, -14)):
        for r in ((0, 45, 0), (0, -45, 0)):
            with at((0, 0, 0), r):
                cyl((0, 0, 0), .085, 1.9, steel, bevel=.03)
                for s in (-1, 1):
                    cyl((0, 0, s * .92), .15, .28, steel, bevel=.04)


def wire_car():
    wire, r = mat(CORAL, .28, .7), .062
    side = [(-1.15, .42), (1.15, .42), (1.22, .82), (.62, .94), (.24, 1.46), (-.72, 1.46), (-1.18, .94)]
    for y in (-.56, .56):
        for i in range(len(side)):
            a, b = side[i], side[(i + 1) % len(side)]
            tube([(a[0], y, a[1]), (b[0], y, b[1])], r, wire)
        tube([(-1.18, y, .94), (.62, y, .94)], r, wire)
        tube([(-.24, y, .42), (-.24, y, 1.46)], r, wire)
    for x, z in side:
        tube([(x, -.56, z), (x, .56, z)], r, wire)
    tube([(.62, -.56, .94), (1.22, .56, .82)], r * .8, wire)
    tube([(-.72, -.56, 1.46), (.24, .56, 1.46)], r * .8, wire)
    for x in (-.70, .72):
        tube([(x, -.72, .36), (x, .72, .36)], r, mat('#C9D1DE', .3, .5, metal=.6))
        for y in (-.74, .74):
            with at((x, y, .36), (90, 0, 0)):
                ring((0, 0, 0), .33, .075, mat('#262433', .6, .2))
                cap = [((.285 if i % 2 else .255) * math.cos(math.tau * i / 42), (.285 if i % 2 else .255) * math.sin(math.tau * i / 42)) for i in range(42)]
                prism(cap, .13, mat(SUN if x < 0 else BLUE, .28, .7), rot=(90, 0, 0), bevel=.02, segs=2)
                ball((0, 0, .07), (.15, .15, .035), mat(WHITE, .3, .5))
    tube([(.62, 0, .94), (-.55, 0, 1.92), (-1.55, 0, 2.86)], .062, mat('#C9D1DE', .3, .5, metal=.6))
    with at((-1.62, 0, 2.93), (0, -48, 0)):
        ring((0, 0, 0), .40, .075, mat(BLUE, .3, .6))
        tube([(-.40, 0, 0), (.40, 0, 0)], .05, mat(BLUE, .3, .6))


def medal():
    flag = [(-.36, BLUE), (-.18, BLUE), (-.12, WHITE), (.12, CORAL), (.18, WHITE), (.40, LEAF)]

    def stripes(centre_x, tilt):
        def fn(x, y, z):
            u = (x - centre_x) * math.cos(tilt) + (z - 2.55) * math.sin(tilt)
            return [(u > flag[i][0], flag[i + 1][1]) for i in range(len(flag) - 1)]
        return paint(fn, BLUE, .6, .15)
    for s in (1, -1):
        t = math.radians(s * 24)
        with at((s * .62, .10 if s > 0 else -.06, 2.55), (0, s * 24, 0)):
            box((0, 0, 0), (.78, .07, 2.1), stripes(s * .62, -t), bevel=.02)
    gold, deep = mat('#FFC533', .26, .6, metal=.55), mat('#F09A1A', .3, .6, metal=.5)
    ring((0, -.02, 1.66), .20, .06, gold, rot=(90, 0, 0))
    with at((0, -.05, .62), (90, 0, 0)):
        cyl((0, 0, 0), 1.0, .24, gold, bevel=.08)
        ring((0, 0, .12), .86, .06, deep)
    sun = mat('#FFE07A', .24, .6, metal=.4)
    prism(ngon(40, .27), .12, sun, (0, -.20, .62), bevel=.04)
    for i in range(12):
        a = i * 30
        with at((0, -.19, .62), (0, a, 0)):
            prism([(-.085, .345), (.085, .345), (0, .66)], .09, sun, bevel=.022)


def taxi():
    body, glass, dark = mat(WHITE, .2, .9), mat('#2C3E63', .12, 1), mat('#2B2A3A', .5, .3)
    puff((0, 0, .66), (1.72, .80, .36), body, e=.42, e2=.36)
    puff((.10, 0, 1.18), (1.02, .70, .46), body, e=.46, e2=.42, taper=.22)
    puff((.10, 0, 1.18), (.84, .725, .30), glass, e=.30, e2=.30, taper=.16)
    puff((.10, 0, 1.18), (1.055, .56, .30), glass, e=.34, e2=.30, taper=.22)
    box((.10, 0, 1.18), (.10, 1.44, .62), body, bevel=.03)
    for x in (-1.0, 1.04):
        for y in (-.70, .70):
            wheel((x, y, .36), .37, .30) if y < 0 else wheel((x, y - .16, .36), .37, .30)
    for y in (-.50, .50):
        with at((-1.66, y, .74), (0, -84, 0)):
            cyl((0, 0, 0), .16, .10, mat('#FFF2B8', .2, .8, emit=.9), bevel=.04)
        ball((1.66, y, .76), (.07, .17, .10), mat(CORAL, .25, .7))
    puff((-1.70, 0, .46), (.10, .72, .12), dark, e=.4)
    puff((1.70, 0, .46), (.10, .72, .12), dark, e=.4)
    box((-1.735, 0, .62), (.05, .54, .10), dark, bevel=.02)
    puff((.10, 0, 1.80), (.46, .22, .17), mat(SUN, .3, .7, emit=.15), e=.3)
    words('TAXI', ANTON, .40, .03, mat(INK, .5, .2), (.10, -.232, 1.79), bevel=.004)
    box((.10, -.80, .72), (1.92, .03, .13), mat(CORAL, .35, .5), bevel=.01)
    for x in (-.28, .52):
        box((x, -.79, .92), (.18, .05, .045), mat('#C9D1DE', .3, .5, metal=.6), bevel=.015)
    ball((-.86, -.86, 1.06), (.12, .10, .09), body)


def concertina():
    n, R = 13, 2.3
    red, cream, dark, gold = mat(CORAL, .28, .7), mat(CREAM, .55, .2), mat('#2B2140', .5, .3), mat(SUN, .3, .6, metal=.4)
    for i in range(n):
        t = i / (n - 1) * 2 - 1
        a = t * 27
        big = i % 2 == 0
        with at((R * math.sin(math.radians(a)), 0, R * math.cos(math.radians(a)) - R + 1.2), (0, a, 0)):
            prism(ngon(6, .92 if big else .74, 30), .13 if big else .16, (red if i % 4 == 0 else cream) if big else dark, rot=(0, 0, 90), bevel=.035)
    for s in (-1, 1):
        a = s * 34
        with at((R * math.sin(math.radians(a)), 0, R * math.cos(math.radians(a)) - R + 1.2), (0, a, 0)):
            prism(ngon(6, .98, 30), .46, red, rot=(0, 0, 90), bevel=.07)
            prism(ngon(6, 1.01, 30), .10, gold, (-s * .17, 0, 0), rot=(0, 0, 90), bevel=.03)
            for y in (-.40, 0, .40):
                for z in (-.26, .10):
                    ball((s * .25, y, z), .085, mat(WHITE, .25, .7), seg=24)
            tube([(s * .10, -.86, .30), (s * .28, -1.02, 0), (s * .10, -.86, -.34)], .07, dark, flat=(1.6, .5))


def sheep():
    wool, dark = mat('#FFFDF6', .9, .05, sheen=.5), mat('#2A2338', .45, .4)
    random.seed(9)
    parts = [ball((0, .30, 1.24), (.78, 1.02, .70), None)]
    n = 46
    for i in range(n):
        z = 1 - 2 * (i + .5) / n
        a, r = i * 2.39996, math.sqrt(1 - z * z)
        k = random.uniform(.27, .34)
        parts.append(ball((r * math.cos(a) * .78, .30 + r * math.sin(a) * 1.02, 1.24 + z * .70), k, None, seg=20))
    fuse(parts, wool, .035, 3)
    for x, y in ((-.42, -.30), (.42, -.30), (-.42, .92), (.42, .92)):
        cyl((x, y, .34), .155, .70, dark, bevel=.05)
    with at((0, -1.02, 1.62), (12, 0, 0)):
        fuse([ball((0, 0, 0), (.40, .40, .44), None), ball((0, -.22, -.20), (.29, .32, .27), None)], dark, .025, 8)
        for s in (-1, 1):
            tube([(s * .30, .06, .10), (s * .60, .04, .04), (s * .78, .0, -.14)], [.09, .15, .07], dark, flat=(1, .55))
            googly((s * .19, -.36, .12), .135, (s * -.012, -.01), (s * .18, -1, .1))
            ball((s * .09, -.525, -.17), (.035, .02, .025), mat('#0B0714', .5, 0), seg=16)
        tube([(-.10, -.50, -.315), (0, -.515, -.345), (.10, -.50, -.315)], .018, mat('#FF9FA6', .5, .2))
        for x, y, z, r in ((0, .02, .44, .24), (-.20, .08, .38, .19), (.20, .08, .38, .19), (0, .22, .42, .2)):
            ball((x, y, z), r, wool, seg=28)
    ring((0, -.80, 1.36), .36, .06, mat(CORAL, .5, .2), rot=(62, 0, 0))
    with at((0, -1.16, 1.06)):
        lathe([(0, .16), (.08, .15), (.12, .02), (.17, -.12), (.18, -.16), (.12, -.17), (0, -.15)], mat('#FFC533', .26, .6, metal=.5))
        ball((0, 0, -.19), .05, mat('#B9791B', .4, .3), seg=16)


def quiver_tree():
    bark = paint(lambda x, y, z: [(((x * 2.1 + z * 2.9).sin() * (z * 5.3 - x * 3).sin()) > .42, '#FFE2A6'), ((((y + x) * 3.1 + z * 1.7).sin() * (z * 4.1).sin()) > .62, '#C98438')], '#F0B45E', .6, .15, wobble=.5, wobble_scale=1.6)
    leaf = [mat(c, .42, .4) for c in ('#36C08A', '#1FA673', '#5AD6A0')]
    for p, s in (((-.62, .12, .05), (.78, .62, .34)), ((.60, .05, .02), (.86, .66, .30)), ((.05, -.42, .0), (.74, .52, .26))):
        ball(p, s, mat('#E0643A', .8, .05))
    parts, tips = [tube([(0, 0, .30), (.04, 0, .8), (0, 0, 1.5)], [.48, .36, .30], None)], []
    twigs = [((-.62, -.10, 2.16), ((-1.22, -.16, 2.62), (-.72, .20, 2.98), (-.98, -.50, 2.34))),
             ((.10, .14, 2.34), ((-.16, -.12, 3.22), (.42, .30, 3.14))),
             ((.66, -.12, 2.12), ((1.26, -.10, 2.56), (.86, -.22, 2.96), (.98, -.58, 2.26)))]
    for mid, ends in twigs:
        parts.append(tube([(0, 0, 1.36), (mid[0] * .55, mid[1] * .5, 1.36 + (mid[2] - 1.36) * .45), mid], [.28, .22, .18], None))
        for e in ends:
            parts.append(tube([mid, tuple((a + b) / 2 + (0, 0, -.04)[i] for i, (a, b) in enumerate(zip(mid, e))), e], [.17, .14, .11], None))
            tips.append((e, mid))
    fuse(parts, bark, .035, 8)
    for i, (e, mid) in enumerate(tips):
        d = [a - b for a, b in zip(e, mid)]
        with at(e, aim(d)):
            ball((0, 0, .02), .13, leaf[1], seg=24)
            for ringn, tilt, ln in ((6, 72, .50), (5, 42, .48), (3, 14, .44)):
                for k in range(ringn):
                    a = math.tau * (k + (.5 if tilt == 42 else 0)) / ringn
                    q = math.radians(tilt)
                    v = (math.sin(q) * math.cos(a), math.sin(q) * math.sin(a), math.cos(q))
                    tube([(0, 0, 0), tuple(c * ln * .55 for c in v), (v[0] * ln, v[1] * ln, v[2] * ln + .06)], [.085, .085, .02], leaf[(i + k) % 3], sides=12, per=6)


def padkos():
    red, white = mat(CORAL, .3, .6), mat(WHITE, .32, .6)
    puff((0, 0, .72), (1.28, .80, .74), red, e=.22, taper=-.05)
    puff((0, 0, 1.50), (1.36, .88, .17), white, e=.26)
    box((0, -.835, .98), (1.0, .06, .34), white, bevel=.03)
    words('PADKOS', ANTON, .40, .03, mat(BLUE, .4, .4), (0, -.875, .975), bevel=.004)
    tube([(-1.30, 0, 1.02), (-1.46, -.02, 1.02), (-1.52, -.36, .62), (-1.42, -.60, .42)], .075, white)
    tube([(1.30, 0, 1.02), (1.46, -.02, 1.02), (1.52, -.36, .62), (1.42, -.60, .42)], .075, white)
    bun, wors = mat('#F0A94F', .42, .35), mat('#A5442A', .3, .7)
    with at((-.16, -.12, 1.98), (6, -8, 12)):
        for y in (-.21, .21):
            tube([(-.78, y, 0), (0, y * 1.1, .05), (.78, y, 0)], [.23, .29, .23], bun)
        tube([(-1.12, 0, .24), (-.5, 0, .17), (.5, 0, .17), (1.12, 0, .24)], .20, wors)
        tube([(-.95 + i * .19, .085 * (-1) ** i, .395 + (.05 if abs(i - 5) > 3 else 0)) for i in range(11)], .05, mat('#FFD23F', .3, .6))
    with at((.98, .36, 1.62)):
        cyl((0, 0, .46), .27, .92, mat(BLUE, .28, .7), bevel=.08)
        cyl((0, 0, .98), .22, .30, white, bevel=.07)
        ring((0, 0, .80), .275, .03, mat('#D9DEE6', .25, .5, metal=.6))


def bubbles():
    white, sun, ink = mat(WHITE, .3, .6), mat(SUN, .3, .6), mat(INK, .4, .4)
    with at((.52, .42, 2.05), (0, 5, 8)):
        fuse([puff((0, 0, 0), (1.12, .25, .62), None, e=.40), tube([(.42, 0, -.40), (.66, 0, -.72), (.92, 0, -1.02)], [.26, .17, .03], None)], sun, .028, 6)
        words('EISH', ANTON, 1.18, .07, ink, (0, -.27, .0))
    with at((-.36, -.32, .98), (0, -5, -6)):
        fuse([puff((0, 0, 0), (1.42, .27, .72), None, e=.40), tube([(-.62, 0, -.46), (-.84, 0, -.84), (-1.14, 0, -1.16)], [.29, .19, .03], None)], white, .028, 6)
        words('NOW NOW', ANTON, 1.04, .07, ink, (0, -.29, .0))


def combi():
    body, glass, dark = mat(WHITE, .2, .9), mat('#2C3E63', .12, 1), mat('#2B2A3A', .5, .3)
    puff((0, 0, .98), (1.72, .82, .66), body, e=.30, e2=.30, taper=.07)
    puff((.10, 0, 1.24), (1.46, .845, .24), glass, e=.24, e2=.20, taper=.03)
    puff((-.02, 0, 1.22), (1.735, .66, .27), glass, e=.28, e2=.22, taper=.05)
    for x in (-.86, -.10, .72):
        box((x, 0, 1.24), (.11, 1.68, .54), body, bevel=.03)
    for z, c in ((.86, BLUE), (.74, SUN)):
        puff((0, 0, z), (1.745, .842, .055), mat(c, .3, .7), e=.30, e2=.30)
    for x in (-1.02, 1.06):
        wheel((x, -.70, .36), .36, .30)
        wheel((x, .70, .36), .36, .30, far=True)
    for y in (-.52, .52):
        with at((-1.68, y, .70), (0, -88, 0)):
            cyl((0, 0, 0), .15, .12, mat('#FFF2B8', .2, .8, emit=.9), bevel=.04)
        with at((1.68, y * 1.12, .72), (0, 88, 0)):
            cyl((0, 0, 0), .12, .12, mat('#FF3B3B', .2, .8, emit=.5), bevel=.04)
        box((-1.34, y * 1.80, 1.16), (.10, .12, .24), dark, bevel=.03)
    puff((-1.70, 0, .44), (.10, .74, .11), dark, e=.4)
    puff((1.68, 0, .44), (.10, .74, .11), dark, e=.4)
    for x in (-1.80, 1.78):
        box((x, 0, .47), (.04, .62, .17), mat('#FFD21F', .4, .4), bevel=.015)
        box((x * 1.012, 0, .47), (.02, .44, .06), mat('#1B1A24', .6, .1), bevel=0)
    rail = mat('#8E97A8', .3, .5, metal=.6)
    for y in (-.62, .62):
        tube([(-1.12, y, 1.76), (1.30, y, 1.76)], .04, rail)
    for x in (-1.12, -.30, .52, 1.30):
        tube([(x, -.62, 1.76), (x, .62, 1.76)], .04, rail)
        for y in (-.62, .62):
            tube([(x, y, 1.60), (x, y, 1.76)], .035, rail)
    with at((-.66, -.06, 1.80), (0, 0, 4), .46):
        china_bag((1.05, .80, .82), plaid(3.2))
    puff((.34, -.10, 2.04), (.44, .50, .26), mat('#B9743A', .5, .3), e=.22)
    for x in (.16, .52):
        box((x, -.10, 2.04), (.08, 1.03, .55), mat('#7B4522', .5, .3), bevel=.02)
    with at((.98, 0, 2.06), (90, 0, 0)):
        cyl((0, 0, 0), .27, 1.22, paint(lambda x, y, z: [((y * 3.4).frac() < .5, '#8FB8FF')], WHITE, .7, .1), bevel=.08)
    puff((.36, .02, 2.42), (.34, .36, .14), mat(LEAF, .5, .3), e=.3)


def robot(lit):
    case, on = mat('#2B2A3A', .42, .5), {'red': '#FF3B3B', 'amber': '#FFB000', 'green': '#2BE36B'}
    off = {'red': '#5C1F2B', 'amber': '#5E4318', 'green': '#17492F'}
    cyl((0, .10, -.62), .13, 1.2, mat('#8E97A8', .35, .5, metal=.6), bevel=.03)
    prism(rrect(1.62, 3.34, .34), .10, mat(WHITE, .4, .4), (0, .16, 1.62), bevel=.03)
    prism(rrect(1.46, 3.18, .28), .12, case, (0, .10, 1.62), bevel=.03)
    puff((0, -.08, 1.62), (.62, .30, 1.48), case, e=.18)
    for z, k in ((2.56, 'red'), (1.62, 'amber'), (.68, 'green')):
        hot = k == lit
        with at((0, -.36, z), (90, 0, 0)):
            ring((0, 0, .02), .40, .05, mat('#3D3B52', .4, .5))
            ball((0, 0, 0), (.37, .37, .15), mat(on[k] if hot else off[k], .22, .8, emit=1.5 if hot else 0))
            if hot:
                ball((0, 0, .06), (.20, .20, .11), mat('#FFFFFF' if k != 'red' else '#FFC9C2', .3, .3, emit=.9))
        pts = [(.43 * math.cos(math.radians(a)), -.60, z + .43 * math.sin(math.radians(a))) for a in range(0, 181, 9)]
        for y in (-.42, -.54, -.66, -.76):
            tube([(p[0], y, p[2]) for p in pts], [.05] * len(pts), case, raw=True)


def stop_sign():
    grey, red, white = mat('#AEB7C6', .35, .5, metal=.5), mat('#F23A42', .35, .5), mat(WHITE, .4, .4)
    cyl((.10, .14, .70), .10, 2.6, grey, bevel=.03)
    with at((.10, 0, 2.42), (0, 4, 0)):
        prism(ngon(8, 1.22, 22.5), .12, white, bevel=.03)
        prism(ngon(8, 1.09, 22.5), .14, red, (0, -.02, 0), bevel=.03)
        words('STOP', ANTON, 1.24, .05, white, (0, -.10, .0), bevel=.006)
    with at((-.92, -.42, -.55), (0, -4, 0), 1.0):
        prism(rrect(1.16, 1.16, .16), .13, mat('#FF7A1A', .45, .4), rot=(90, 0, 0), bevel=.03)
        lathe([(0, .02), (.44, .02), (.46, .07), (.115, 1.36), (.08, 1.42), (0, 1.43)], mat('#FF7A1A', .4, .5))
        for z0, z1 in ((.42, .68), (.90, 1.08)):
            r = lambda z: .46 - (z - .07) * .2675
            lathe([(r(z0) + .005, z0), (r(z0) + .022, z0 + .01), (r(z1) + .022, z1 - .01), (r(z1) + .005, z1)], white)


def whistle():
    silver, dark = mat('#E6EBF4', .18, .8, metal=.55), mat('#2B2A3A', .6, .2)
    with at((0, 0, 1.0), (0, 14, 0)):
        with at((0, 0, 0), (90, 0, 0)):
            cyl((0, 0, 0), .80, .92, silver, bevel=.10)
            cyl((0, 0, 0), .55, .98, mat(CORAL, .3, .7), bevel=.05)
        puff((-1.00, 0, .52), (1.02, .42, .27), silver, e=.24)
        puff((-1.86, 0, .52), (.20, .34, .17), dark, e=.3)
        box((-.42, 0, .80), (.40, .56, .10), dark, bevel=.03)
        ring((.92, 0, .28), .20, .055, silver, rot=(90, 0, 0))
        words('B1', ANTON, .86, .05, mat(WHITE, .4, .4), (0, -.50, .0), bevel=.006)
    cord = mat(BLUE, .6, .2)
    tube([(1.02, 0, 1.05), (1.52, .06, .92), (1.72, .02, .32), (1.10, -.12, -.18), (.10, -.16, -.20), (-.80, -.05, -.06), (-1.42, .05, -.34)], .085, cord)


def cards():
    for x, y, z, r, c in ((-.52, .24, 1.0, -17, CORAL), (.50, .12, 1.02, 15, BLUE)):
        prism(rrect(1.42, 1.98, .24), .09, mat(c, .35, .5), (x, y, z), (0, r, 0), bevel=.03)
    prism(rrect(1.50, 2.06, .25), .10, mat(WHITE, .35, .5), (0, -.06, 1.0), (0, -3, 0), bevel=.03)
    words('?', ANTON, 1.62, .08, mat(INK, .4, .4), (0, -.14, 1.0), (0, -3, 0))


def oryx():
    def mask(x, y, z):
        return [(spot(x, y, z, (0, -.70, 2.42), (.17, .6, .27)), INK), (spot(x, y, z, (0, -1.12, 1.62), (.23, .6, .27)), INK),
                (spot(x, y, z, (-.44, -.50, 1.98), (.17, .5, .56)), INK), (spot(x, y, z, (.44, -.50, 1.98), (.17, .5, .56)), INK)]
    fur = paint(mask, '#FFFCF5', .5, .2)
    neck = paint(lambda x, y, z: [((x.abs() < .13) & (y < .3), INK)], '#D2AE8C', .6, .15)
    fuse([ball((0, .30, .92), (.70, .62, .46), None), tube([(0, .28, .90), (0, .12, 1.5), (0, .02, 2.0)], [.60, .50, .44], None)], neck, .035, 8)
    fuse([ball((0, -.16, 2.12), (.60, .58, .60), None), ball((0, -.58, 1.66), (.42, .50, .43), None), ball((0, -.78, 1.38), (.36, .40, .30), None)], fur, .028, 10)
    horn = paint(lambda x, y, z: [(((z * 5.2).frac() < .20) & (z < 3.3), '#5A5078')], INK, .4, .4)
    for s in (-1, 1):
        tube([(s * .22, .02, 2.58), (s * .34, .12, 3.15), (s * .52, .24, 3.86)], [.145, .115, .03], horn)
        with at((s * .66, .04, 2.36), (0, s * 60, 0)):
            ball((0, 0, .18), (.17, .10, .38), mat('#FFFCF5', .5, .2))
            ball((0, -.062, .16), (.10, .065, .27), mat('#FFB3AE', .6, .1))
            ball((0, 0, .47), (.085, .068, .11), mat(INK, .5, .2), seg=24)
        googly((s * .33, -.655, 2.14), .165, (s * -.02, -.01), (s * .34, -1, .10))
        ball((s * .11, -1.115, 1.56), (.05, .03, .04), mat('#4A3F66', .4, .4), seg=16)
    tube([(-.15, -1.135, 1.29), (0, -1.175, 1.25), (.15, -1.135, 1.29)], .022, mat('#7A5A5A', .5, .2))


def flamingo():
    pink, hot, dark = mat('#FF86A8', .36, .45), mat('#FF4F86', .4, .4), mat('#2B2140', .3, .6)
    fuse([ball((.20, .10, .74), (.98, .66, .62), None), tube([(-.52, 0, .86), (-.98, -.02, 1.30), (-.60, -.02, 1.90), (-.18, -.02, 2.34), (-.34, -.02, 2.80), (-.66, -.02, 2.92)], [.36, .22, .185, .18, .19, .26], None), ball((-.62, -.02, 2.88), (.33, .28, .29), None)], pink, .026, 6)
    for s in (-1, 1):
        for i, (x, z, r) in enumerate(((.30, .86, .60), (.62, .74, .50), (.92, .66, .36))):
            ball((x, s * (.50 - i * .05), z), (r, .18, .34 - i * .05), hot if i % 2 == 0 else pink)
        bead((-.68, s * .235 - .02, 2.98), .07)
    ball((1.12, .10, .88), (.32, .30, .20), hot)
    tube([(-.88, -.02, 2.86), (-1.12, -.02, 2.82), (-1.26, -.02, 2.62)], [.19, .165, .135], mat('#FFF1D6', .35, .4))
    tube([(-1.24, -.02, 2.66), (-1.30, -.02, 2.50), (-1.24, -.02, 2.34)], [.142, .12, .03], dark)


def warthog():
    skin, dark, ivory = mat('#A5776A', .6, .15), mat('#6E4A46', .7, .1), mat('#FFF8E6', .3, .5)
    fuse([ball((0, 0, 1.30), (.86, .72, .78), None), ball((0, -.52, .96), (.62, .60, .50), None), ball((-.62, -.24, .98), (.30, .30, .30), None), ball((.62, -.24, .98), (.30, .30, .30), None)], skin, .032, 9)
    puff((0, -1.10, .92), (.50, .13, .36), mat('#C48F80', .5, .2), e=.62)
    for s in (-1, 1):
        ball((s * .18, -1.225, .94), (.085, .04, .11), mat('#3B2430', .6, .1), seg=24)
        ball((s * .66, -.44, 1.20), (.14, .16, .14), skin)
        ball((s * .60, -.62, .82), (.11, .13, .11), skin)
        tube([(s * .44, -.84, .70), (s * .82, -1.02, .74), (s * .92, -.98, 1.14)], [.10, .09, .025], ivory)
        googly((s * .30, -.645, 1.52), .145, (s * -.02, -.01), (s * .16, -1, .12))
        with at((s * .74, .06, 1.86), (0, s * 38, 0)):
            ball((0, 0, .10), (.17, .09, .32), skin)
            ball((0, -.055, .08), (.10, .06, .22), mat('#E8A79A', .6, .1))
        tube([(s * .16, -.70, 1.76), (s * .30, -.70, 1.80), (s * .44, -.62, 1.74)], .045, dark)
    hair = mat('#E8793A', .6, .2)
    for i in range(7):
        t = i / 6
        y, z = -.50 + t * .78, 1.98 + math.sin(t * math.pi) * .16
        tube([(0, y, z - .10), (.03 * (-1) ** i, y + .02, z + .24), (.10 * (-1) ** i, y + .10, z + .46 - t * .06)], [.12, .10, .015], hair)


def seal():
    fur, belly = mat('#6C7A99', .3, .75), mat('#AEBBD6', .4, .5)
    fuse([ball((0, .10, .62), (.88, .84, .66), None), ball((0, .02, 1.26), (.66, .62, .66), None), ball((0, -.06, 2.02), (.62, .58, .56), None), ball((0, -.44, 1.84), (.34, .28, .24), None), tube([(0, .70, .40), (.10, 1.24, .20), (.22, 1.62, .26)], [.42, .26, .14], None)], fur, .032, 9)
    ball((0, -.24, .86), (.56, .56, .66), belly)
    for s in (-1, 1):
        ball((s * .155, -.66, 1.80), (.21, .16, .165), belly)
        bead((s * .27, -.545, 2.14), .135)
        tube([(s * .74, -.20, .92), (s * 1.14, -.42, .52), (s * 1.30, -.60, .12)], [.17, .20, .08], fur, flat=(1, .5))
        ball((s * .57, .02, 2.14), (.06, .09, .10), fur, seg=24)
        for i in range(3):
            tube([(s * .24, -.79, 1.82 - i * .06), (s * .50, -.86, 1.84 - i * .10), (s * .70, -.80, 1.86 - i * .15)], .013, mat(WHITE, .4, .3), sides=8, per=5)
    ball((0, -.79, 1.94), (.115, .07, .08), mat('#1C1630', .2, .9))
    tube([(-.10, -.795, 1.70), (0, -.81, 1.66), (.10, -.795, 1.70)], .02, mat('#3B3550', .5, .2))


def boombox():
    body, dark, steel, gold = mat(CORAL, .3, .7), mat('#2B2140', .45, .4), mat('#D5DCE8', .25, .6, metal=.6), mat(SUN, .3, .6)
    puff((0, 0, 1.0), (1.72, .46, .88), body, e=.24, e2=.24)
    box((0, -.40, 1.56), (2.9, .16, .30), mat(CREAM, .4, .4), bevel=.05)
    for s in (-1, 1):
        with at((s * 1.02, -.44, .88), (90, 0, 0)):
            cyl((0, 0, 0), .60, .16, steel, bevel=.05)
            cyl((0, 0, .06), .51, .12, dark, bevel=.04)
            ring((0, 0, .12), .36, .045, mat('#4A3D66', .5, .3))
            ball((0, 0, .11), (.20, .20, .13), gold)
    box((0, -.46, .92), (.66, .10, .50), dark, bevel=.05)
    for x in (-.14, .14):
        with at((x, -.52, .94), (90, 0, 0)):
            cyl((0, 0, 0), .10, .05, mat(WHITE, .3, .5), bevel=.02)
    for i in range(5):
        box((-.26 + i * .13, -.48, .54), (.10, .12, .11), mat(WHITE, .3, .6) if i != 2 else gold, bevel=.025)
    for x in (-1.16, 1.16):
        with at((x, -.52, 1.56), (90, 0, 0)):
            cyl((0, 0, 0), .11, .12, dark, bevel=.03)
    box((0, -.485, 1.56), (1.5, .03, .13), dark, bevel=.02)
    box((.24, -.505, 1.56), (.05, .03, .17), body, bevel=.01)
    tube([(-1.34, 0, 1.70), (-1.30, 0, 2.28), (-1.05, 0, 2.42), (1.05, 0, 2.42), (1.30, 0, 2.28), (1.34, 0, 1.70)], .10, dark)
    tube([(1.50, .22, 1.7), (2.05, .22, 2.9)], .045, steel)
    ball((2.05, .22, 2.92), .10, gold)


def megaphone():
    red, white, dark, gold = mat(CORAL, .28, .7), mat(WHITE, .25, .7), mat('#2B2140', .45, .4), mat(SUN, .3, .6)
    with at((0, 0, 1.3), (0, -78, 0)):
        lathe([(0, -.95), (.34, -.95), (.40, -.88), (.42, -.35), (.52, .10), (.80, .75), (1.22, 1.42), (1.30, 1.50), (1.22, 1.53), (.70, .80), (.30, .20), (0, .15)], red)
        lathe([(.445, -.30), (.47, -.28), (.555, .10), (.60, .22), (.56, .22), (.44, -.2)], white)
        ring((0, 0, 1.48), 1.25, .095, white)
        ball((0, 0, .72), (.30, .30, .36), gold)
        cyl((0, 0, -1.0), .30, .22, dark, bevel=.06)
    tube([(.30, 0, .92), (.36, 0, .46), (.50, 0, .02)], .17, dark)
    tube([(.62, 0, .98), (.98, 0, .72), (.86, 0, .30), (.48, 0, .20)], .06, dark)
    for a, z0 in ((24, .36), (0, .0), (-24, -.36)):
        r = math.radians(a)
        c, s = math.cos(r), math.sin(r)
        tube([(-1.95 * c - .12, 0, 1.62 + 1.95 * s), (-2.55 * c - .12, 0, 1.62 + 2.55 * s)], .10, gold)


def cake():
    icing, pink, gold = mat('#FFF9F0', .35, .5, sss=.1), mat('#F2559A', .32, .6), mat(SUN, .22, .7, metal=.55)
    cyl((0, 0, .07), 1.62, .14, gold, bevel=.05)
    for z, r, h in ((.52, 1.32, .76), (1.24, .96, .68), (1.88, .62, .60)):
        cyl((0, 0, z), r, h, icing, bevel=.10)
        cyl((0, 0, z - h / 2 + .13), r + .025, .20, pink, bevel=.03)
        n = max(9, round(r * 15))
        for i in range(n):
            a = 2 * math.pi * i / n
            ball((r * math.cos(a), r * math.sin(a), z - h / 2 + .30), .06, gold, seg=20)
        m = max(7, round(r * 9))
        for i in range(m):
            a = 2 * math.pi * (i + .5) / m
            drop = .15 if i % 2 else .24
            ball((r * .985 * math.cos(a), r * .985 * math.sin(a), z + h / 2 - .10), (.13, .10, drop), pink, seg=28)
        cyl((0, 0, z + h / 2 - .02), r + .035, .17, pink, bevel=.08)
    for x, y, z in ((-.80, -.86, .98), (.62, -.54, 1.64)):
        for dx, dz in ((0, 0), (.20, .03), (.10, .16)):
            ball((x + dx, y, z + dz), .13, mat(CORAL, .35, .5), seg=28)
    with at((-.15, 0, 2.52), (90, 0, 14)):
        ring((0, 0, 0), .32, .075, gold)
    with at((.20, -.05, 2.50), (90, 0, -20)):
        ring((0, 0, 0), .32, .075, gold)
    ball((.24, -.05, 2.90), (.12, .12, .13), mat('#BFE6FF', .08, 1))


def television():
    wood, dark, steel, gold = mat('#B5652B', .4, .5), mat('#2B2140', .45, .4), mat('#D5DCE8', .25, .6, metal=.6), mat(SUN, .3, .6)
    puff((0, 0, 1.25), (1.55, .72, 1.02), wood, e=.22, e2=.24)
    box((0, -.64, 1.25), (2.72, .18, 1.70), mat(CREAM, .4, .4), bevel=.09)
    puff((-.34, -.70, 1.27), (.93, .12, .70), dark, e=.3, e2=.4)
    for i, c in enumerate((WHITE, SUN, '#35C7E8', '#4FC96A', '#F2559A', '#E8483F', '#3A5BE0')):
        box((-.34 + (i - 3) * .235, -.80, 1.27), (.237, .05, 1.02), mat(c, .25, .7, emit=.25), bevel=.004)
    for z, r in ((1.72, .17), (1.24, .17)):
        with at((.98, -.76, z), (90, 0, 0)):
            cyl((0, 0, 0), r, .16, dark, bevel=.04)
            box((0, 0, .09), (.05, r * 1.5, .06), gold, bevel=.01)
    for i in range(4):
        box((.98, -.75, .90 - i * .10), (.40, .05, .045), dark, bevel=.015)
    for x in (-1.0, 1.0):
        for y in (-.36, .36):
            tube([(x, y, .34), (x * 1.18, y, -.18)], [.11, .07], dark)
    cyl((0, 0, 2.28), .26, .14, dark, bevel=.05)
    for s, h in ((-1, 3.45), (1, 3.25)):
        tube([(s * .06, 0, 2.30), (s * .92, 0, h)], .045, steel)
        ball((s * .92, 0, h), .10, gold)


def water(r=1.9):
    ball((0, 0, .02), (r, r * .86, .16), mat('#2F7BFF', .12, 1))
    for k in (.82, .60):
        ring((0, 0, .13), r * k, .035, mat('#BFE0FF', .2, .6), scale=(1, .86, .8))


def lily(p, k=1.):
    with at(p, (0, 0, 0), k):
        lathe([(0, 0), (.40, 0), (.46, .05), (.40, .08), (0, .06)], mat('#22A45D', .35, .6), sweep=320, rot=(0, 0, 200))
        for away, n, tilt, c in ((.17, 8, 52, '#FF8FB1'), (.09, 6, 24, '#FFC2D4')):
            for i in range(n):
                with at((0, 0, .10), (0, 0, 360 * i / n)):
                    ball((0, -away, .12), (.07, .05, .19), mat(c, .35, .5), rot=(tilt, 0, 0), seg=24)
        ball((0, 0, .20), .07, mat(SUN, .4, .4), seg=24)


def hippo():
    skin, pink, dark = mat('#A996C4', .42, .5), mat('#F2A7B8', .45, .4), mat('#5B4A78', .5, .2)
    water(2.0)
    parts = [ball((0, .62, .86), (1.02, 1.18, .82), None), ball((0, -.42, 1.12), (.80, .72, .70), None), ball((0, -.98, .96), (.76, .56, .52), None)]
    for s in (-1, 1):
        parts.append(ball((s * .34, -1.24, 1.24), (.27, .24, .22), None))
        parts.append(ball((s * .40, -.42, 1.72), .20, None))
    fuse(parts, skin, .035, 9)
    for s in (-1, 1):
        with at((s * .60, -.14, 1.80), (-8, s * 24, 0)):
            ball((0, 0, .06), (.17, .09, .20), skin, seg=32)
            ball((0, -.06, .06), (.10, .06, .13), pink, seg=24)
        googly((s * .40, -.60, 1.78), .15, look=(-s * .02, 0), face=(s * .12, -1, .10))
        ball((s * .30, -1.465, 1.28), (.065, .04, .085), dark, seg=20)
        box((s * .23, -1.375, .64), (.17, .12, .22), mat('#FFF8E6', .3, .5), bevel=.05)
    tube([(-.62, -1.25, .84), (-.32, -1.42, .73), (0, -1.49, .76), (.32, -1.42, .73), (.62, -1.25, .84)], .034, dark)
    lily((1.42, -1.02, .12), 1.05)


def lighthouse():
    red, white, dark = mat('#EE4A3C', .3, .7), mat(WHITE, .3, .6), mat(INK, .4, .4)
    ball((0, 0, 0), (1.75, 1.50, .30), mat('#2F7BFF', .12, 1))
    fuse([ball((0, .05, .10), (1.30, 1.10, .36), None), ball((-.55, .1, .22), (.60, .60, .34), None), ball((.60, -.05, .18), (.56, .56, .30), None)],
         mat('#F6C56B', .7, .1), .04, 8)
    for x, y, k in ((-1.36, -.62, .24), (-.96, -.98, .18), (1.34, -.60, .21), (1.62, -.18, .15)):
        ball((x, y, .24), (k, k * .8, k * .55), white, seg=32)
    low, step, bands = .34, .50, 6

    def wide(z):
        return .74 - (z - low) * .105
    for i in range(bands):
        a, b = low + i * step, low + (i + 1) * step
        lathe([(0, a), (wide(a), a), (wide(b), b), (0, b)], white if i % 2 else red)
    top = low + bands * step
    cyl((0, 0, top + .05), .64, .14, white, bevel=.04)
    for i in range(12):
        a = math.tau * i / 12
        cyl((.58 * math.cos(a), .58 * math.sin(a), top + .24), .024, .28, white, bevel=.005)
    ring((0, 0, top + .38), .58, .035, white)
    cyl((0, 0, top + .42), .34, .62, mat('#FFE48A', .15, .8, emit=1.7), bevel=.03)
    for i in range(6):
        a = math.tau * (i + .5) / 6
        cyl((.345 * math.cos(a), .345 * math.sin(a), top + .42), .028, .62, dark, bevel=.005)
    lathe([(0, top + .72), (.46, top + .72), (.48, top + .78), (.36, top + .94), (.16, top + 1.10), (0, top + 1.14)], red)
    ball((0, 0, top + 1.20), .09, red, seg=24)
    box((0, -wide(.62), .62), (.32, .09, .50), dark, bevel=.05)
    for z in (1.60, 2.60):
        box((0, -wide(z), z), (.18, .08, .25), dark, bevel=.04)


ICE = ('#BDE8FF', '#66C6FF', '#2B9BF0', '#93D8FF', '#1C82DC')


def diamond():
    fuse([ball((0, .1, .12), (1.85, 1.35, .46), None), ball((-.75, .2, .30), (.95, .85, .46), None), ball((.85, 0, .22), (.80, .75, .36), None)],
         mat('#F39A4A', .75, .1), .04, 9)
    for i, (x, y, z) in enumerate(((-1.05, -.86, .30), (-.62, -1.10, .24), (.95, -.86, .26), (1.32, -.52, .28))):
        ball((x, y, z), (.42 - i * .03, .035, .028), mat('#D97C2E', .8, 0), rot=(0, 0, (14, 6, -10, -22)[i]), seg=20)
    sides = 8
    turn = [math.tau * (i + .5) / sides for i in range(sides)]
    half = [math.tau * i / sides for i in range(sides)]
    cut = [(.74 * math.cos(a), .74 * math.sin(a), .54) for a in turn]
    cut += [(1.02 * math.cos(a), 1.02 * math.sin(a), .36) for a in half]
    cut += [(1.28 * math.cos(a), 1.28 * math.sin(a), 0) for a in turn]
    cut += [(.80 * math.cos(a), .80 * math.sin(a), -.68) for a in half]
    cut.append((0, 0, -1.55))
    gem((0, -.12, 1.62), cut, ICE, rot=(-15, 13, 9))
    gem((1.36, -.62, .62), cut, ICE, rot=(24, -28, 30), scale=.26)


def _spots(n, turn=0.):
    """Points spread evenly over a ball, for the coats of the cats."""
    gold = math.pi * (3 - math.sqrt(5))
    for i in range(n):
        z = 1 - 2 * (i + .5) / n
        r = math.sqrt(1 - z * z)
        yield r * math.cos(gold * i + turn), r * math.sin(gold * i + turn), z


def cat(kind):
    fur, pale, dark = {'lion': ('#F0A93C', '#FFE9BF', '#8A3F1C'), 'leopard': ('#F2A232', '#FFF3DC', '#3A2430'), 'cheetah': ('#FBDFA0', '#FFF8E8', '#2B2140')}[kind]
    head, size, chest = (0, 0, 1.62), (.80, .72, .74), (0, .26, .58)

    def coat(x, y, z):
        out = []
        for (cx, cy, cz), (rx, ry, rz), n in ((head, size, 62 if kind == 'leopard' else 84), (chest, (.72, .58, .60), 40 if kind == 'leopard' else 56)):
            for a, b, c in _spots(n, .4):
                at_face = cz == head[2] and b < -.45 and c < .52 and abs(a) < .74
                if b > .55 or at_face:
                    continue
                p = (cx + a * rx, cy + b * ry, cz + c * rz)
                if kind == 'leopard':
                    out += [(spot(x, y, z, p, .125), dark), (spot(x, y, z, p, .066), '#C97A28')]
                else:
                    out.append((spot(x, y, z, p, .072), dark))
        return out

    skin = mat(fur, .5, .2) if kind == 'lion' else paint(coat, fur, .5, .2)
    light = mat(pale, .5, .2)
    if kind == 'lion':
        hair, deep = mat('#C4602A', .6, .15), mat('#9A421C', .6, .15)
        for row, (r, n, y, m, big) in enumerate(((1.06, 15, .34, deep, .34), (.90, 13, .06, hair, .32))):
            for i in range(n):
                a = math.tau * (i + row * .5) / n
                ball((r * math.sin(a), y, 1.56 + r * math.cos(a)), (big, .26, big), m, seg=32)
        ball((0, .40, .62), (.84, .52, .70), deep)
    parts = [ball(head, size, None), ball(chest, (.72, .58, .60), None)]
    fuse(parts, skin, .03, 8)
    ball((0, -.20, .56), (.46, .36, .52), light)
    for s in (-1, 1):
        with at((s * (.62 if kind != 'lion' else .60), .02, 2.18), (0, s * 34, 0)):
            ball((0, 0, 0), (.24, .13, .24), skin)
            ball((0, -.085, -.02), (.15, .07, .15), mat('#FFB3AE' if kind == 'lion' else dark, .6, .1))
        ball((s * .19, -.70, 1.38), (.26, .20, .21), light)
        googly((s * .31, -.60, 1.80), .175, (s * -.02, -.01), (s * .24, -1, .10))
        for i in range(3):
            tube([(s * .28, -.88, 1.40 - i * .05), (s * .62, -.94, 1.44 - i * .10), (s * .90, -.86, 1.46 - i * .15)], .013, mat(WHITE, .4, .3), sides=8, per=5)
        tube([(0, -.905, 1.36), (s * .08, -.90, 1.25), (s * .20, -.865, 1.26)], .02, mat('#4A2A2A', .5, .2))
        if kind == 'cheetah':
            tube([(s * .15, -.735, 1.74), (s * .30, -.735, 1.55), (s * .455, -.705, 1.42), (s * .45, -.685, 1.18)], [.045, .055, .055, .02], mat(dark, .4, .3))
        if kind == 'lion':
            tube([(s * .17, -.63, 2.03), (s * .31, -.62, 2.08), (s * .45, -.54, 2.03)], .042, mat(dark, .6, .2))
    ball((0, -.71, 1.21), (.20, .14, .12), light)
    ball((0, -.86, 1.50), (.125, .075, .085), mat('#E26A6A' if kind == 'lion' else '#3B2430', .25, .8))


def rhino():
    skin, horn = mat('#9BA3B4', .6, .15), mat('#FFF1D6', .35, .4)
    fuse([ball((0, .34, 1.02), (.92, .74, .84), None), ball((0, -.24, 1.42), (.64, .66, .60), None), ball((0, -.90, 1.12), (.50, .50, .42), None)], skin, .032, 9)
    tube([(0, -1.20, 1.42), (0, -1.36, 1.80), (0, -1.26, 2.36)], [.23, .17, .03], horn)
    tube([(0, -.76, 1.80), (0, -.82, 2.06), (0, -.76, 2.32)], [.16, .11, .025], horn)
    for s in (-1, 1):
        googly((s * .42, -.66, 1.68), .155, (s * -.02, -.01), (s * .42, -1, .12))
        ball((s * .22, -1.345, 1.12), (.07, .05, .09), mat('#4A5063', .6, .1), rot=(0, s * 20, 0), seg=24)
        with at((s * .44, .02, 1.86), (0, s * 24, 0)):
            ball((0, 0, .18), (.17, .12, .30), skin)
            ball((0, -.075, .17), (.10, .07, .20), mat('#FFB3AE', .6, .1))
    tube([(-.22, -1.33, .92), (0, -1.38, .87), (.22, -1.33, .92)], .024, mat('#5C6375', .5, .2))


def buffalo():
    skin, horn = mat('#5B4A56', .6, .15), mat('#CFC3B0', .38, .4)
    fuse([ball((0, .34, .92), (.88, .70, .78), None), ball((0, -.18, 1.50), (.64, .60, .62), None), ball((0, -.66, 1.10), (.46, .46, .42), None)], skin, .032, 9)
    puff((0, -1.06, 1.02), (.40, .13, .28), mat('#33283A', .4, .5), e=.62)
    for s in (-1, 1):
        ball((s * .25, -.26, 2.06), (.32, .30, .20), horn, rot=(0, s * 14, 0))
        tube([(s * .30, -.24, 2.10), (s * .82, -.14, 1.94), (s * 1.24, -.12, 1.86), (s * 1.46, -.14, 2.16), (s * 1.24, -.16, 2.56)], [.24, .22, .17, .11, .025], horn)
        with at((s * .78, .02, 1.50), (0, s * 112, 0)):
            ball((0, 0, .10), (.16, .09, .34), skin)
            ball((0, -.055, .10), (.09, .06, .24), mat('#E8A79A', .6, .1))
        googly((s * .32, -.70, 1.62), .155, (s * -.02, -.01), (s * .26, -1, .10))
        tube([(s * .15, -.76, 1.82), (s * .31, -.75, 1.85), (s * .46, -.66, 1.80)], .042, mat('#33283A', .6, .1))
        ball((s * .17, -1.175, 1.08), (.075, .04, .085), mat('#15101F', .5, .2), seg=24)
    tube([(-.18, -1.155, .84), (0, -1.175, .80), (.18, -1.155, .84)], .022, mat('#15101F', .5, .2))


def microphone():
    """Leans like it is being sung into."""
    steel, dark = mat('#D5DCE8', .25, .6, metal=.6), mat('#2B2140', .4, .5)
    with at((0, 0, 0), (0, 28, 0)):
        lathe([(0, -.1), (.20, -.08), (.27, 0), (.30, .5), (.40, 1.95), (.44, 2.06), (0, 2.06)], mat(CORAL, .3, .7))
        cyl((0, 0, 2.10), .50, .22, steel, bevel=.06)
        ball((0, 0, 2.72), (.70, .70, .68), mat('#F2F5FA', .4, .5, metal=.3))
        for i in range(6):
            with at((0, 0, 2.72), (90, 0, i * 30)):
                ring((0, 0, 0), .695, .022, steel, scale=(1, .972, 1))
        for z in (-.36, -.12, .36):
            ring((0, 0, 2.72 + z), .70 * math.sqrt(1 - (z / .68) ** 2) + .004, .022, steel)
        ring((0, 0, 2.84), .70, .075, mat(SUN, .3, .6))
        box((0, -.36, 1.42), (.17, .12, .36), dark, bevel=.05)
        box((0, -.42, 1.50), (.10, .08, .14), mat(SUN, .3, .6), bevel=.03)
        tube([(0, 0, -.05), (.02, 0, -.45), (.40, -.1, -.62), (.86, -.15, -.40)], .06, dark)


def disco():
    """A mirror ball on its cord, throwing back the colours of the app."""
    steel = mat('#D5DCE8', .25, .6, metal=.6)
    ball((0, 0, 0), 1.16, mat('#2B2140', .5, .2))
    tiles = [mat(c, .16, .9, metal=.35) for c in ('#F4F7FF', '#DCE6FF', '#BFD0F5', WHITE, SUN, CORAL, '#8FB8FF', '#C9B8FF')]
    random.seed(11)
    rows = 11
    for i in range(rows):
        up = math.radians(-90 + 180 * (i + .5) / rows)
        n = max(5, round(24 * math.cos(up)))
        wide = math.tau * 1.18 * math.cos(up) / n
        for k in range(n):
            a = math.tau * (k + (i % 2) * .5) / n
            d = (math.cos(up) * math.cos(a), math.cos(up) * math.sin(a), math.sin(up))
            pick = random.choices(range(8), (6, 5, 4, 5, 2, 2, 2, 2))[0]
            with at(tuple(1.17 * v for v in d), aim(d)):
                box((0, 0, 0), (min(wide, .34) * .88, .29, .08), tiles[pick], bevel=.02)
    cyl((0, 0, 1.24), .26, .22, steel, bevel=.05)
    ring((0, 0, 1.44), .13, .04, steel, scale=(1, 1, 1))
    tube([(0, 0, 1.42), (.02, 0, 1.8), (0, 0, 2.15)], .045, mat(CORAL, .5, .2))
    for x, z, r in ((-1.12, .92, .30), (1.18, -.62, .24)):
        prism(star(4, r, r * .30), .07, mat(SUN, .25, .6, emit=.2), (x, -1.0, z), bevel=.02)


THINGS = {
    'boombox': (boombox, {}),
    'megaphone': (megaphone, dict(az=-14)),
    'cake': (cake, dict(el=16)),
    'television': (television, {}),
    'december': (december, dict(az=-22, el=12)),
    'north': (north, dict(az=-15, el=4)),
    'elephant': (elephant, dict(az=-34, el=9)),
    'hippo': (hippo, dict(az=-26, el=14)),
    'lighthouse': (lighthouse, dict(az=-16, el=8)),
    'diamond': (diamond, dict(az=-14, el=13)),
    'helmet': (helmet, dict(az=-24, el=12)),
    'tyre': (tyre, dict(az=-6, el=10)),
    'wire-car': (wire_car, dict(az=28, el=16)),
    'medal': (medal, dict(az=-16, el=6)),
    'taxi': (taxi, dict(az=-38, el=16)),
    'concertina': (concertina, dict(az=-18, el=16)),
    'sheep': (sheep, dict(az=-32, el=9)),
    'quiver-tree': (quiver_tree, dict(az=-12, el=5)),
    'padkos': (padkos, dict(az=-24, el=15)),
    'bubbles': (bubbles, dict(az=-10, el=6)),
    'combi': (combi, dict(az=-40, el=17)),
    'robot-red': (lambda: robot('red'), dict(az=-20, el=6)),
    'robot-amber': (lambda: robot('amber'), dict(az=-20, el=6)),
    'robot-green': (lambda: robot('green'), dict(az=-20, el=6)),
    'stop': (stop_sign, dict(az=-14, el=6)),
    'whistle': (whistle, dict(az=-24, el=14)),
    'cards': (cards, dict(az=-14, el=8)),
    'oryx': (oryx, dict(az=-18, el=5)),
    'flamingo': (flamingo, dict(az=-24, el=6)),
    'warthog': (warthog, dict(az=-20, el=8)),
    'seal': (seal, dict(az=-22, el=8)),
    'lion': (lambda: cat('lion'), dict(az=-18, el=6)),
    'leopard': (lambda: cat('leopard'), dict(az=-18, el=6)),
    'cheetah': (lambda: cat('cheetah'), dict(az=-18, el=6)),
    'rhino': (rhino, dict(az=-20, el=8)),
    'buffalo': (buffalo, dict(az=-18, el=6)),
    'disco': (disco, dict(az=-12, el=8)),
    'microphone': (microphone, dict(az=-10, el=8)),
}
