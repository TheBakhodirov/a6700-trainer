"""Packs the scenes of the product studio, and measures what every light does there.
python pack_tabletop.py blackcam goldwatch perfume   writes packs/<id>.js for to_assets.py, and src/content/studio-light.js. Name all of them, because that file holds them all."""

import json
import os
import sys
import cv2
import numpy as np
from PIL import Image
from pack import ASSETS, OUT, RS, S
from pictures import enc, load, lum, srgb, uri, webp

WORDS = os.path.join(ASSETS, '../../content/studio-light.js')
FULL = ['l%d%d' % (k, s) for k in range(8) for s in (0, 1)]
# mid: how bright the thing should be in a photo, room: the light of the room beside the lamp in front, card: how much of the lamp comes back from a white card, back: the same strength for "Bright" as the lamp in front gives the thing, times this
# face: left, top, right, bottom of the part that people look at first
P = {
    'blackcam': dict(mid=0.05, room=0.02, card=0.12, back=3.0, face=(0.39, 0.47, 0.51, 0.62)),
    'goldwatch': dict(mid=0.26, room=0.03, card=0.12, back=0.5, face=(0.40, 0.45, 0.60, 0.72)),
    'perfume': dict(mid=0.22, room=0.03, card=0.12, back=2.2, face=(0.44, 0.44, 0.58, 0.68)),
}
SMALL = (270, 180)
SECTORS = 24


def places(name, z):
    """the measured places as lists of small windows (row, column) in a picture of 270 x 180: the thing, what is around it, both sides of its outline, and its face"""
    a = load(f'{RS}{name}/mask_0.exr')[1]
    a = cv2.resize(a, SMALL, interpolation=cv2.INTER_AREA)
    W, H = SMALL
    whole = cv2.erode((a > 0.98).astype('u1'), np.ones((3, 3)))
    near = cv2.dilate((a > 0.02).astype('u1'), np.ones((5, 5)))
    grid = [(y, x) for y in range(4, H - 3, 8) for x in range(4, W - 3, 8)]
    thing = [q for q in grid if whole[q]]
    thing = thing[:: 1 + len(thing) // 60]
    around = [(y, x) for y in range(6, int(H * 0.62), 14) for x in range(8, W, 24) if not near[y, x]]
    # the outline above the table, walked round from the middle of the thing
    ys, xs = np.nonzero(a > 0.5)
    cy, cx = float(np.median(ys)), float(np.median(xs))
    inside, outside = [], []
    for k in range(SECTORS):
        t = angle(k)
        d = np.array([-np.sin(t), np.cos(t)])
        hit = [r for r in np.arange(2, 200, 0.5) if 0 <= cy + d[0] * r < H and 0 <= cx + d[1] * r < W and a[int(cy + d[0] * r), int(cx + d[1] * r)] > 0.5]
        r = max(hit)
        i, o = [tuple(int(round(v)) for v in (cy + d[0] * q, cx + d[1] * q)) for q in (r - 1.5, r + 4)]
        if 0 <= o[0] < H and 0 <= o[1] < W:
            inside.append(i)
            outside.append(o)
    x0, y0, x1, y1 = P[name]['face']
    face = [(int(y * H), int(x * W)) for y in np.linspace(y0, y1, 7) for x in np.linspace(x0, x1, 7)]
    return [thing, around, inside, outside, face]


def angle(k):
    """from the right over the top to the left"""
    return np.pi * (k + 0.5) / SECTORS


def mix(pics, w):
    return sum(q * c for q, c in zip(w, pics) if q)


def pack(name):
    p = P[name]
    read = lambda n: load(f'{RS}{name}/{n}_0.exr')
    room, _, z = read('room')
    lamps = [read(n)[0] for n in FULL]
    back = read('back')[0]
    tiny = lambda c: cv2.resize(c, SMALL, interpolation=cv2.INTER_AREA)
    L = [lum(tiny(c)) for c in [room, *lamps, back]]
    where = places(name, z)
    at = lambda l, list_: np.array([l[q] for q in list_])
    mean = lambda v: float(np.mean(np.sqrt(v)) ** 2)
    front = mean(at(L[1], where[0]))
    k = np.ones(18)
    k[0] = p['room'] * front / mean(at(L[0], where[0]))
    k[17] = p['back'] * front / float(np.percentile(at(L[17], where[1]), 90))
    k *= p['mid'] / front  # the lamp in front gives about the right brightness, so its number is 0
    pics = [c * q for c, q in zip([room, *lamps, back], k)]
    L = [l * q for l, q in zip(L, k)]
    own = [0.9 / float(np.percentile(l, 97)) for l in L]  # each picture is stored as bright as it is alone, where 8 bits show it best
    every = [q for w in where for q in w]
    table = [[round(o, 5), ''.join('%02x' % int(round(float(v) * 255)) for v in enc(at(l, every) * o))] for l, o in zip(L, own)]
    q = 1 / z
    zmin = round(float(np.percentile(z, 0.1)) * 0.98, 3)
    q = np.clip(zmin * q, 0, 1)
    lo, hi = float(q.min()), float(q.max())
    size = (1620, 1080)
    picture = lambda c, g: webp(Image.fromarray(np.clip(enc(c * g) * 255 + 0.5, 0, 255).astype('u1')).resize(size, Image.LANCZOS), int(os.environ.get('WEBP', '64')))
    d = webp(Image.fromarray(((q - lo) / (hi - lo) * 255 + 0.5).astype('u1')).convert('RGB').resize((810, 540), Image.BILINEAR), 86)
    files = [picture(c, g) for c, g in zip(pics, own)]
    tile = {'c': uri(files[0]), 'd': uri(d), 'k': [0.5, 0.5, 1], 'lo': round(lo, 5), 'hi': round(hi, 5)}
    scene = {'zmin': zmin, 'layers': [{'n': 'bg', 'p': [[tile]]}], 'lamps': [uri(f) for f in files[1:]]}
    os.makedirs(OUT, exist_ok=True)
    open(OUT + name + '.js', 'w').write('(window.SCN=window.SCN||{}).%s=%s;\n' % (name, json.dumps(scene, separators=(',', ':'))))
    print(name, 'zmin', zmin, 'files', [len(f) // 1024 for f in files], 'total', (sum(map(len, files)) + len(d)) // 1024, 'KB')
    return {'mid': p['mid'], 'card': p['card'], 'places': [len(w) for w in where], 'pictures': table}


HEAD = """/* What every light in the product studio does. tools/render/pack_tabletop.py measures the pictures and writes this file; it is used in src/engine/lamp.js.
   mid: how bright the thing should be in a photo. card: how much of the lamp comes back from the white card. places: how many places are measured of the thing, of what is around it, inside and outside its outline, and of its face.
   pictures: the room, then the small and the large lamp in each place, then the backdrop: [how much brighter the picture is stored than the light is, the light at every place in two hexadecimal digits]. */
"""

if __name__ == '__main__':
    done = {n: pack(n) for n in sys.argv[1:]}
    row = lambda r: "      [%s, '%s']" % (r[0], r[1])
    body = ',\n'.join("  %s: {\n    mid: %s,\n    card: %s,\n    places: %s,\n    pictures: [\n%s\n    ]\n  }" % (n, t['mid'], t['card'], json.dumps(t['places']), ',\n'.join(map(row, t['pictures']))) for n, t in done.items())
    open(WORDS, 'w').write(HEAD + 'export const STUDIO_LIGHT = {\n' + body + '\n};\n')
