"""Tok, the toktokkie beetle who hosts the game."""
import math

from kit import at, ball, box, cyl, decal, half_disc, lathe, mat, oval, paint, ring, tube, words

INK, SAND, CREAM = '#241B3A', '#F2A65A', '#FFF1D6'
FACE_C, FACE_R = (0, -.20, 2.54), (.62, .54, .52)
ANTON = '../node_modules/@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf'


def _hand(p, turn=0., side=1, grip=0):
    """grip: 0 open, 1 holding something, 2 thumb up."""
    skin = mat(SAND, .38, .4)
    with at(p, (0, turn, 0)):
        ball((0, 0, 0), (.17, .14, .175), skin)
        if grip:
            for i in range(3):
                tube([(side * -.10, -.10, .10 - i * .10), (0, -.17, .10 - i * .10), (side * .10, -.10, .10 - i * .10)], .055, skin)
        else:
            for i, (dx, dz) in enumerate(((-.10, .24), (0, .28), (.10, .24))):
                tube([(dx * .6, 0, .08), (dx, -.01, dz)], .06, skin)
        if grip == 2:
            tube([(0, -.02, .08), (side * -.02, -.02, .34)], .068, skin)
        else:
            tube([(side * -.10, -.02, 0), (side * -.24, -.05, .08)], .058, skin)


def _boot(p, turn=0., tip=0.):
    suede, crepe, lace = mat('#C98A4B', .85, .05, sheen=.5), mat('#F6DDB0', .6, .1), mat('#FF5A55', .45, .3)
    with at(p, (tip, 0, turn)):
        ball((0, -.17, .13), (.25, .40, .20), suede)
        cyl((0, .03, .24), .195, .30, suede, bevel=.06)
        ball((0, -.17, .015), (.285, .45, .085), crepe)
        for i in range(2):
            tube([(-.10, -.27 - i * .10, .29 - i * .035), (0, -.27 - i * .10, .335 - i * .035), (.10, -.27 - i * .10, .29 - i * .035)], .026, lace)


def _feeler(side, droop=0., stout=1.):
    """stout above 1 is for the icon, where thin feelers would vanish."""
    ink = mat(INK, .3, .6)
    n = 8
    for i in range(n):
        t = i / (n - 1)
        x = side * (.24 + .58 / stout ** .75 * t ** 1.15)
        z = 3.10 + .66 / stout ** .45 * math.sin(t * (1.75 - droop)) - droop * .55 * t * t
        ball((x, -.16 - .12 * t, z), (.062 + .034 * t) * stout, ink, seg=24)


def _eye(side, look, lid, lid_tilt):
    white, ink = mat('#FFFFFF', .22, .5), mat('#0B0714', .45, .0)
    c = (side * .245, -.61, 2.76)
    with at(c):
        ball((0, 0, 0), (.225, .17, .245), white)
        dx, dz = look
        ball((dx, -.115, dz), (.125, .075, .14), ink)
        ball((dx - .035, -.182, dz + .05), .036, mat('#FFFFFF', .2, .2, emit=.6), seg=20)
        if lid:
            prof = [(1 * math.cos(math.radians(a)), 1 * math.sin(math.radians(a))) for a in range(0, 91, 6)]
            lathe(prof, mat(INK, .3, .6), (0, .005, 0), (lid, side * lid_tilt, 0), (.245, .19, .265))


def _shut(side):
    """An eye closed by a smile: the lid comes down over all of it."""
    rx, ry, rz = .235, .185, .24
    with at((side * .25, -.585, 2.75)):
        ball((0, 0, 0), (rx, ry, rz), mat(SAND, .38, .4))
        pts = []
        for i in range(11):
            t = i / 5 - 1
            x, z = .185 * t, .065 - .125 * t * t
            pts.append((x, -ry * math.sqrt(1 - (x / rx) ** 2 - (z / rz) ** 2) - .012, z))
        tube(pts, [.030, .044, .05, .052, .052, .052, .052, .052, .05, .044, .030], mat('#0B0714', .4, .3), per=6)


def beetle(pose='wave'):
    ink = mat(INK, .26, .8)
    sand = mat(SAND, .38, .4)

    def plates(x, y, z):
        return [(((z * 4.6 + (x ** 2) * 1.6).frac() < .085), '#CE7D35')]

    def wings(x, y, z):
        a = x.atan2(y - .22).abs()
        up = (z > .52) & (z < 2.18)
        return [(((a > 2.02) & (a < 2.26) | (a > 1.36) & (a < 1.60) | (a > .70) & (a < .94)) & up, CREAM)]

    jump = pose in ('cheer', 'fall')
    ball((0, 0, 1.25), (.80, .64, .94), paint(plates, SAND, .4, .35))
    ball((0, .22, 1.32), (.98, .68, 1.10), paint(wings, INK, .24, .85))

    # scarf hides the neck join and carries the one hot colour
    scarf = mat('#FF5A55', .55, .15, sheen=.4)
    ring((0, -.03, 2.10), .47, .135, scarf, scale=(1.05, .95, .85))
    with at((.34, -.50, 2.00), (0, 28, 12)):
        ball((0, 0, 0), (.13, .11, .12), scarf)
        tube([(0, -.02, -.04), (.05, -.07, -.24), (.02, -.05, -.46)], [.06, .12, .07], scarf, flat=(1, .45))
        tube([(.02, .0, -.02), (.22, -.03, -.16), (.36, .0, -.34)], [.06, .11, .06], scarf, flat=(1, .45))

    ball((0, -.04, 2.66), (.76, .64, .66), ink)
    ball(FACE_C, FACE_R, sand)
    for s in (-1, 1):
        _feeler(s, .9 if pose == 'nope' else 0, 1.45 if pose == 'wink' else 1)
        decal(oval(s * .42, 2.44, .095, .07), mat('#FF7E63', .5, .2), FACE_C, FACE_R, lift=.008)

    look = {'wink': (.03, .01), 'wave': (.02, 0), 'phone': (0, .09), 'cheer': (0, .02), 'nope': (.08, -.02), 'write': (-.07, -.08),
            'fall': (.02, -.09), 'oops': (.02, .10)}[pose]
    lid = {'wink': 0, 'wave': -52, 'phone': 0, 'cheer': 0, 'nope': -16, 'write': -40, 'fall': 0, 'oops': 0}[pose]
    for s in (-1, 1):
        if pose == 'wink' and s > 0:
            _shut(s)
        else:
            _eye(s, look, lid, {'nope': 9, 'wave': -5}.get(pose, 0))

    red, pink, white = mat('#5B0F24', .5, .3), mat('#FF7C8A', .4, .5), mat('#FFFFFF', .25, .6)
    on_face = dict(centre=FACE_C, radii=FACE_R)
    if pose in ('wave', 'cheer', 'phone', 'wink'):
        w, h, cz = {'wink': (.33, .34, 2.47), 'wave': (.25, .23, 2.44), 'cheer': (.29, .32, 2.46), 'phone': (.19, .17, 2.40)}[pose]
        decal(half_disc(0, cz, w, h), red, lift=.014, **on_face)
        decal(half_disc(0, cz - .03, w * .72, h * .30, .1), white, lift=.026, **on_face)
        decal(oval(0, cz - h * .74, w * .46, h * .19), pink, lift=.022, **on_face)
    elif pose == 'fall':
        decal(oval(0, 2.31, .19, .20), red, lift=.014, **on_face)
        decal(oval(0, 2.20, .12, .07), pink, lift=.024, **on_face)
    elif pose in ('nope', 'oops'):
        tube([(-.17, -.735, 2.29), (-.06, -.752, 2.335), (.06, -.752, 2.335), (.17, -.735, 2.29)], .03, red)
    else:
        decal(oval(.02, 2.34, .10, .075), red, lift=.014, **on_face)
        ball((.12, -.735, 2.315), (.075, .05, .055), pink)

    top_l, top_r, low_l, low_r = (-.66, -.12, 1.94), (.66, -.12, 1.94), (-.82, -.10, 1.38), (.82, -.10, 1.38)
    arm = dict(wave=(
        [top_l, (-1.12, -.26, 2.00), (-1.34, -.36, 2.52)], [top_r, (1.16, -.44, 1.72), (1.18, -.86, 2.08)],
        [low_l, (-1.28, -.20, 1.14), (-.94, -.42, .86)], [low_r, (1.28, -.20, 1.14), (.94, -.42, .86)],
    ), phone=(
        [top_l, (-1.12, -.42, 2.22), (-.80, -.74, 3.26)], [top_r, (1.12, -.42, 2.22), (.80, -.74, 3.26)],
        [low_l, (-1.30, -.30, 1.28), (-1.42, -.52, 1.72)], [low_r, (1.24, -.24, 1.12), (.92, -.52, .88)],
    ), wink=(
        [top_l, (-1.10, -.20, 1.60), (-1.20, -.26, 1.10)], [top_r, (1.10, -.20, 1.60), (1.20, -.26, 1.10)],
        [low_l, (-1.24, -.24, 1.12), (-.92, -.52, .88)], [low_r, (1.24, -.24, 1.12), (.92, -.52, .88)],
    ), cheer=(
        [top_l, (-1.12, -.20, 2.22), (-1.20, -.28, 2.92)], [top_r, (1.12, -.20, 2.22), (1.20, -.28, 2.92)],
        [low_l, (-1.30, -.24, 1.42), (-1.60, -.36, 1.92)], [low_r, (1.30, -.24, 1.42), (1.60, -.36, 1.92)],
    ), nope=(
        [top_l, (-1.14, -.30, 1.72), (-1.52, -.48, 2.06)], [top_r, (1.14, -.30, 1.72), (1.52, -.48, 2.06)],
        [low_l, (-1.24, -.24, 1.16), (-.90, -.52, .92)], [low_r, (1.24, -.24, 1.12), (.92, -.52, .88)],
    ), write=(
        [top_l, (-1.16, -.42, 1.70), (-.86, -.92, 1.66)], [top_r, (1.12, -.44, 1.70), (.60, -1.00, 1.92)],
        [low_l, (-1.18, -.40, 1.12), (-.60, -.86, 1.12)], [low_r, (1.24, -.24, 1.12), (.92, -.52, .88)],
    ), fall=(
        [top_l, (-1.16, -.16, 2.30), (-1.46, -.24, 3.02)], [top_r, (1.10, -.16, 2.36), (1.22, -.24, 3.14)],
        [low_l, (-1.32, -.24, 1.52), (-1.78, -.36, 1.90)], [low_r, (1.32, -.24, 1.50), (1.80, -.36, 1.80)],
    ), oops=(
        [top_l, (-1.18, -.30, 2.30), (-1.00, -.46, 3.20)], [top_r, (1.18, -.30, 2.30), (1.00, -.46, 3.20)],
        [low_l, (-1.28, -.24, 1.24), (-1.56, -.44, 1.56)], [low_r, (1.28, -.24, 1.24), (1.56, -.44, 1.56)],
    ))[pose]
    turns = dict(wink=(180, 180, 150, 210), wave=(-14, 0, 150, 210), phone=(12, -12, -20, 200), cheer=(-12, 12, -28, 28),
                 nope=(-52, 52, 160, 200), write=(0, -10, 0, 200), fall=(-24, 14, -58, 58), oops=(26, -26, -50, 50))[pose]
    grips = dict(wave=(0, 2, 0, 0), phone=(1, 1, 0, 0), write=(1, 1, 1, 0)).get(pose, (0, 0, 0, 0))
    for pts, t, side, g in zip(arm, turns, (-1, 1, -1, 1), grips):
        tube(pts, [.125, .105, .095], ink)
        _hand(pts[-1], t, side, g)

    if jump:
        tube([(-.36, 0, .56), (-.56, -.30, .26), (-.74, -.06, -.06)], .13, ink)
        tube([(.36, 0, .56), (.60, -.44, .46), (.66, -.40, .02)], .13, ink)
        _boot((-.80, .04, -.22), 28, 42)
        _boot((.70, -.40, -.22), -18, -18)
    else:
        for s in (-1, 1):
            tube([(s * .36, 0, .60), (s * .43, -.03, .36), (s * .44, 0, .20)], .13, ink)
            _boot((s * .46, 0, 0), s * -16)

    if pose == 'phone':
        with at((0, -.80, 3.36), (-6, 0, 0)):
            box((0, 0, 0), (1.42, .11, .74), mat('#17171C', .25, .8), bevel=.05)
            box((0, -.045, 0), (1.30, .05, .62), mat('#2E7BFF', .3, .6), bevel=.024)
            words('KAPANA', ANTON, .62, .03, mat('#FFFFFF', .4, .2, emit=.35), (0, -.085, 0), bevel=.004)
    if pose == 'write':
        with at((.50, -1.12, 2.02), (18, 34, 0)):
            cyl((0, 0, .10), .075, .86, mat('#FFC928', .35, .5), bevel=.01, steps=6)
            cyl((0, 0, .60), .08, .16, mat('#FF7C8A', .6, .1), bevel=.03)
            cyl((0, 0, .50), .083, .07, mat('#D9DEE6', .25, .5, metal=1), bevel=.01)
            cyl((0, 0, -.42), .008, .20, mat('#F7D9A8', .6, .1), r2=.072, bevel=.004)
        with at((-.40, -1.04, 1.40), (-24, 8, 10)):
            box((0, 0, 0), (.86, .05, .60), mat('#FFFFFF', .5, .2), bevel=.022)
            for i, w in enumerate((.56, .44, .30)):
                box((-.30 + w / 2, -.028, .15 - i * .15), (w, .02, .05), mat(('#2E7BFF', '#FF5A55', '#FFC928')[i], .5, .2), bevel=.008)
