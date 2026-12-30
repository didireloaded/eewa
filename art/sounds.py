"""Makes the game's sounds from scratch, so there is nothing to license."""
import math
import os
import random
import struct
import wave

RATE = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sounds')
random.seed(3)


def blank(sec):
    return [0.0] * int(RATE * sec)


def add(buf, start, sec, fn):
    a = int(start * RATE)
    for i in range(int(sec * RATE)):
        if a + i < len(buf):
            buf[a + i] += fn(i / RATE)


def save(name, buf, peak=.85, fade=.012):
    top = max(abs(v) for v in buf) or 1
    n = int(fade * RATE)
    out = [v / top * peak * (min(1, (len(buf) - i) / n)) for i, v in enumerate(buf)]
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32767)) for v in out))


def knock(buf, at, f, level=1.0):
    """A hard shell on dry ground: a very short ring and a click."""
    noise = [random.uniform(-1, 1) for _ in range(int(.02 * RATE))]
    add(buf, at, .09, lambda t: level * (math.sin(math.tau * f * t * (1 - t * 1.6)) * math.exp(-t * 62) + .55 * math.sin(math.tau * f * 2.7 * t) * math.exp(-t * 120)))
    add(buf, at, .018, lambda t: level * .5 * noise[int(t * RATE)] * math.exp(-t * 260))


def bar(buf, at, f, sec=.55, level=1.0):
    """A wooden marimba bar."""
    add(buf, at, sec, lambda t: level * min(1, t * 900) * (math.sin(math.tau * f * t) * math.exp(-t * 8) + .32 * math.sin(math.tau * f * 3.93 * t) * math.exp(-t * 26) + .12 * math.sin(math.tau * f * 9.2 * t) * math.exp(-t * 60)))


def hoot(buf, at, sec, a=415, b=523):
    """A small car hooter: two reeds, slightly rough."""
    def fn(t):
        env = min(1, t * 160) * min(1, max(0, sec - t) * 90)
        v = 0
        for f in (a, b):
            for k, g in ((1, 1), (2, .55), (3, .42), (4, .2), (5, .14)):
                v += g * math.sin(math.tau * f * k * t + k * .4)
        return env * math.tanh(v * .7)
    add(buf, at, sec, fn)


os.makedirs(OUT, exist_ok=True)

b = blank(.30)
knock(b, 0, 760)
knock(b, .105, 690, .85)
save('tok', b, .9)

b = blank(.80)
for i, f in enumerate((659.3, 880.0, 1318.5)):
    bar(b, i * .075, f, .6, .9)
save('right', b, .8)

b = blank(.42)
add(b, 0, .4, lambda t: min(1, t * 200) * math.sin(math.tau * (330 * t - 260 * t * t)) * math.exp(-t * 7))
knock(b, 0, 300, .5)
save('pass', b, .75)

b = blank(.22)
bar(b, 0, 440, .22)
save('wait', b, .6)

b = blank(.42)
hoot(b, 0, .12)
hoot(b, .19, .20)
save('go', b, .62)

b = blank(1.05)
hiss = [random.uniform(-1, 1) for _ in range(RATE * 2)]


def pea(t):
    env = min(1, t * 60) * min(1, max(0, 1.0 - t) * 14) * (.86 if t < .16 else (0 if t < .22 else 1))
    wob = math.sin(math.tau * 31 * t)
    return env * ((.72 + .28 * wob) * math.sin(math.tau * 2860 * t + 1.9 * wob) + .22 * math.sin(math.tau * 5720 * t + 3 * wob) + .10 * hiss[int(t * RATE)])


add(b, 0, 1.0, pea)
save('whistle', b, .6)

# The name of the game landing on Tok: a low drop, some gravel, and the letters settling.
b = blank(.55)
grit = [random.uniform(-1, 1) for _ in range(RATE)]
add(b, 0, .5, lambda t: math.sin(math.tau * (150 * t - 110 * t * t)) * math.exp(-t * 9) + .30 * grit[int(t * RATE)] * math.exp(-t * 34))
knock(b, .11, 240, .45)
save('thud', b, .9)
# A wrong answer in Two combis: two low steps down on a rough reed, nothing like the bright one for right.
b = blank(.52)
for at, sec, f in ((0, .15, 196.0), (.19, .30, 138.6)):
    def reed(t, f=f, sec=sec):
        env = min(1, t * 140) * min(1, max(0, sec - t) * 40)
        return env * math.tanh(1.3 * sum(math.sin(math.tau * f * k * t) / k for k in range(1, 9)))
    add(b, at, sec, reed)
save('wrong', b, .62)
print({f: os.path.getsize(os.path.join(OUT, f)) for f in sorted(os.listdir(OUT))})
