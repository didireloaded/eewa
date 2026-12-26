"""Reads Anton's real letter widths so the game can size a word without measuring it on screen."""
import json
import struct
import sys

src = sys.argv[1]
d = open(src, 'rb').read()
n = struct.unpack('>H', d[4:6])[0]
T = {}
for i in range(n):
    tag, _, off, ln = struct.unpack('>4sIII', d[12 + i * 16:28 + i * 16])
    T[tag.decode()] = (off, ln)
upm = struct.unpack('>H', d[T['head'][0] + 18:T['head'][0] + 20])[0]
asc, desc, gap = struct.unpack('>hhh', d[T['hhea'][0] + 4:T['hhea'][0] + 10])
nh = struct.unpack('>H', d[T['hhea'][0] + 34:T['hhea'][0] + 36])[0]
os2 = T['OS/2'][0]
cap = struct.unpack('>h', d[os2 + 88:os2 + 90])[0]
adv = [struct.unpack('>H', d[T['hmtx'][0] + i * 4:T['hmtx'][0] + i * 4 + 2])[0] for i in range(nh)]
cm = T['cmap'][0]
sub = None
for i in range(struct.unpack('>H', d[cm + 2:cm + 4])[0]):
    p, e, o = struct.unpack('>HHI', d[cm + 4 + i * 8:cm + 12 + i * 8])
    if struct.unpack('>H', d[cm + o:cm + o + 2])[0] == 4:
        sub = cm + o
segx2 = struct.unpack('>H', d[sub + 6:sub + 8])[0]
u16 = lambda a: struct.unpack('>H', d[a:a + 2])[0]


def glyph(c):
    for i in range(segx2 // 2):
        end = u16(sub + 14 + i * 2)
        if c <= end:
            start = u16(sub + 16 + segx2 + i * 2)
            if c < start:
                return 0
            delta = u16(sub + 16 + segx2 * 2 + i * 2)
            ra = sub + 16 + segx2 * 3 + i * 2
            ro = u16(ra)
            if ro == 0:
                return (c + delta) & 0xFFFF
            g = u16(ra + ro + (c - start) * 2)
            return (g + delta) & 0xFFFF if g else 0
    return 0


chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !'’-.,&/()?:$%+€@#\"ÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜǃǁŠŽ"
out, missing = {}, []
for ch in chars:
    g = glyph(ord(ch))
    if g == 0:
        missing.append(ch)
        continue
    out[ch] = round(adv[g if g < nh else nh - 1] / upm, 4)
print('upm', upm, 'asc', asc / upm, 'desc', desc / upm, 'cap', cap / upm, 'missing', missing)
open(sys.argv[2], 'w').write(
    "// Written by art/font_metrics.py from Anton_400Regular.ttf. Widths are in em.\n"
    f"export const CAP_HEIGHT = {round(cap / upm, 4)};\n"
    f"export const ADVANCE: Readonly<Record<string, number>> = {json.dumps(out, ensure_ascii=False)};\n")
