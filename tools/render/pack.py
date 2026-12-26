"""Make scenes/<id>.js from the layers in rs/<id>. python pack.py <id> ...   python pack.py pet:dog makes only the layer dog new and keeps the other files.   Settings per scene are in P."""

import sys
import json
import glob
import io
import base64
import os
import numpy as np
import cv2
from pictures import load, webp, uri, dilate, enc, dec, srgb, lum, box3
from PIL import Image

S = os.environ.get('TRAINER_RENDER', os.path.abspath('render-work'))
RS = S + '/rs/'
OUT = S + '/packs/'
ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/assets/scenes')
# clear: what covers less than this is left out: shade too faint to see, and against a black hall the sparks at the outline of someone in the light
# id: layers (a list inside = poses of one layer), mid: brightness of the scene (log average) or (layer, median)
# grain: a little noise in smooth places, or an even sky shows the steps of 8 bits as lines
# wide: how many pixels wide the first tile of a layer may be (1620). With a number behind the name: one of its close tiles
# q: quality of the place (76), detail: of its close tiles (as q), close: quality of the close tiles of the things in front (80), far: of their first view (80), one number or one for each layer
P = {
    'cafe': dict(l=['bg', 'table', 'flowers', 'camera', 'cup'], mid=0.10),
    'portrait': dict(l=['bg', 'table', ['dog', 'dogb', 'dogc']], mid=0.20, wide={'dog1': 1850, 'dogb1': 1850, 'dogc1': 1850}, close=74),
    # the panorama has 24k, and its close tiles show that
    'night': dict(l=['bg', 'lantern'], mid=0.075, wide={'bg': 2160, 'lantern': 2100}, detail=74, far=76),
    'birthday': dict(l=['bg', 'guest', 'cake'], mid=0.10),
    'window': dict(l=['bg', 'table', 'plant', 'cup'], mid=('plant', 0.15)),
    'pet': dict(l=['bg', 'ball', ['dog', 'dogb', 'dogc'], 'near'], mid=0.20, wide={'bg': 2160, 'ball': 900, 'dog1': 1700, 'dogb1': 1700, 'dogc1': 1700}, far=70, close=68),
    'fox': dict(l=['bg', ['gull', 'gullb', 'gullc'], 'near'], mid=0.22),
    'sea': dict(l=['bg'], mid=0.14),
    'lookout': dict(l=['bg', 'raven', ['owl', 'owla']], mid=0.20),
    # fur: the most green and blue for each part of red in pale fur. The legs of the scan are blue from the sky it was made under
    # look: how bright a layer is in the end. The scan brings its own daylight along, too much of it for this room
    'lounge': dict(l=['bg', ['dog', 'doga']], mid=0.16, shade=2.5, look={'dog': 0.36}, fur={'dog': (0.84, 0.6), 'doga': (0.84, 0.6)}, wide={'dog': 1200, 'doga': 1200, 'dog1': 1800, 'doga1': 1800}, far=56, close=58),
    'close': dict(l=['table', 'watch'], mid=0.17),
    'bedroom': dict(l=['bg'], mid=0.24, wide={'bg': 2430, 'bg1': 2160, 'bg2': 2160}, q=88, detail=86),
    # snow is about three times as bright as what a meter makes of it (0.20), which is the bias in scenes.js. wb: the blue of the shade, taken back by about two thirds
    'snow': dict(l=['bg', ['dog', 'dogb', 'dogc'], 'near'], mid=0.60, wb=(1.24, 1, 0.76), shade=1.5, q=90, close=84, far=62),
    # dark: a layer that holds only a shadow, and how much stronger it gets
    'bike': dict(l=['bg', 'shadow', 'wheels', 'cyclist'], mid=0.20, wb=(1.02, 1.02, 0.95), dark={'shadow': 2.2}, q=86, close=88),
    # wide: the panorama has 24k, so one large picture serves for every place that no close tile covers. 2430 fill a window of 1080 pixels at 35 mm. 3240 looked the same and took 16 MB more of graphics memory
    'harbour': dict(l=['bg', ['water', 'waterb'], 'rail'], mid=0.12, wide={'bg': 2430, 'water': 2430}, q=84, grain=1.1, detail=88),
    # dark rocks around white water: a meter makes the water too bright (bias in scenes.js). The white itself is held in falls.py
    'falls': dict(l=['bg', 'pool', ['fall', 'fallb', 'fallc'], 'near'], mid=0.105, wide={'bg': 2160, 'pool': 2160, 'near1': 760, 'fallb': 1300, 'fallc': 1300}, q=52, detail=66, far={'pool': 60, 'fall': 60, 'fallb': 48, 'fallc': 48, 'near': 66}, close=60),
    # the meadow is never sharp, so a small picture is enough
    'bloom': dict(
        l=['bg', 'behind', 'flower', ['fly', 'flyb'], 'front', 'near'],
        mid=0.20,
        wide={'bg': 810, 'behind': 600, 'near': 400, 'flower': 680, 'flower1': 860, 'flower2': 800, 'front': 800, 'fly': 250, 'fly1': 1200, 'flyb': 250, 'flyb1': 1200},
        q=70,
        far=56,
        close=74,
    ),
    # one place at three hours. The things take the wb with the place, because the same light falls on both
    'camp': dict(l=['bg', 'things'], mid=0.17, wide={'bg': 2160}, q=62, close=76, far=62),
    'campnoon': dict(l=['bg', 'things'], mid=0.26, wb=(0.95, 1, 1.13), wide={'bg': 2160}, q=62, close=76, far=62),
    'campblue': dict(l=['bg', 'things'], mid=0.105, wb=(0.80, 0.96, 1.3), wide={'bg': 2160}, q=62, close=76, far=62),
    # the people are drawn pictures of 1248 pixels, and 1536 for the close ones (people.py). More would only make files larger
    'atelier': dict(l=['bg', ['vera', 'verab', 'verac']], mid=0.17, wide={'bg': 2160, 'vera': 2100, 'verab': 2100, 'verac': 2100}, q=82, far=76, close=82),
    # mid is the black of the trousers, which puts the face where a face should be. A meter that counts the hall is wrong by the bias in scenes.js
    'singer': dict(l=['bg', ['malik', 'malikb', 'malikc'], 'crowd'], mid=('malik', 0.0135), clear=0.06, wide={'malik': 1300, 'malikb': 1300, 'malikc': 1500, 'malik1': 1500, 'malikb1': 1500, 'malikc1': 1500}, q=93, detail=92, grain=0.8, far=78, close=80),
    'stars': dict(l=['bg', 'land', 'tree'], mid=0.08, wb=(0.93, 1, 1.12), q=93, close=88, far=88),
}
GRADE = {
    'lounge': {n: (1.1, 1, (1.1, 0.98, 0.74)) for n in ('dog', 'doga')},
    'snow': {n: (1.12, 0.85, (1.03, 0.985, 1.03)) for n in ('dog', 'dogb', 'dogc')},
    'stars': {'bg': (1.7, 1.2, (0.95, 1, 1.07)), 'tree': (1, 1, (1.05, 1, 0.92))},
    'lookout': {
        'bg': (1.42, 1.22, (1.03, 1, 0.93)),
        'owl': (1.35, 1.15, (1.05, 1, 0.86)),
        'owla': (1.35, 1.15, (1.05, 1, 0.86)),
        'raven': (1.5, 0.8, (0.80, 0.76, 0.70)),
    },
}
for i in range(8):
    P['walk%d' % i] = dict(l=['bg', 'bust'], mid=0.20)
g3 = lambda im, s: cv2.GaussianBlur(im, (0, 0), s)


def shine(e):
    """the light of a lamp for its star rays, softened like the picture itself: less range and a paler colour"""
    m = max(e)
    return [round(float(os.environ.get('RAYS', '1')) * m**0.7 * (v / m) ** 0.5, 1) for v in e]


def tiles(name, l):
    r = []
    bg = os.path.exists(f'{RS}{name}/{l}_0.npz')
    for k in range(9):
        f = f'{RS}{name}/{l}_{k}'
        if bg and os.path.exists(f + '.npz'):
            d = np.load(f + '.npz')
            c = d['c']
            if 'a' in d:  # cut out of the panorama: water, the rail of the harbour
                r.append((c, d['a'], 1 / d['q'], d['t'], 0))
            else:
                r.append((c, np.ones(c.shape[:2], 'f4'), 1 / d['q'], d['t'], 1))
        elif not bg and os.path.exists(f + '.exr'):
            c, a, z = load(f + '.exr')
            r.append((c, a, z, np.load(f + '_t.npy'), 0))
    return r


def over(name, layers, T):
    """the whole picture at zoom 1"""
    c0 = T[layers[0]][0]
    H, W = c0[0].shape[:2]
    o = c0[0].copy()
    for l in layers[1:]:
        c, a, z, t, _ = T[l][0]
        U = (((np.arange(W) + 0.5) / W - t[0]) * t[2] + 0.5) * c.shape[1] - 0.5
        V = (((np.arange(H) + 0.5) / H - t[1]) * t[2] + 0.5) * c.shape[0] - 0.5
        X, Y = np.meshgrid(U.astype('f4'), V.astype('f4'))
        s = c.shape[1] / W * t[2]
        if s > 1.5:
            c, a = [cv2.blur(x, (int(round(s)),) * 2) for x in (c, a)]
        rm = lambda x: cv2.remap(x, X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        o = rm(c) + (1 - rm(a)[..., None]) * o
    return o


def water(c, q):
    """what the pier looks like after 1/2 s and after 30 s: waves average out along the water, clouds drift"""
    H, W = q.shape
    y = np.arange(H)[:, None] * np.ones((1, W))
    hz = float(os.environ.get('HZ', '.452')) * H
    plane = np.maximum(y - hz, 0) / H  # inverse distance of flat water grows with the depth below the horizon
    m = (y > hz + 0.05 * H) & (y < 0.98 * H)
    A = q[m] / np.maximum(plane[m], 1e-3)
    k = np.median(A)
    post = (q > k * plane * 1.12 + 0.004) & (y > 0.3 * H)
    post = cv2.dilate(post.astype('u1'), np.ones((5, 5))).astype('f4')
    return post, hz


def stored(name, layer, pose=0):
    """a layer as the trainer has it now, in the brightness of the pack. The same form as tiles()"""
    folder = f'{ASSETS}/{name}/'
    d = json.load(open(folder + 'scene.json'))
    r = []
    for t in next(l for l in d['layers'] if l['n'] == layer)['p'][pose]:
        im = np.asarray(Image.open(folder + t['c']).convert('RGBA')).astype('f4') / 255
        q = np.asarray(Image.open(folder + t['d']).convert('L').resize(im.shape[1::-1], Image.BILINEAR)).astype('f4') / 255
        q = t['lo'] + q * (t['hi'] - t['lo'])
        a = im[..., 3]
        r.append((dec(im[..., :3]) * a[..., None], a, d['zmin'] / np.maximum(q, 1e-5), np.array(t['k']), 0))
    return d, r


def over_stored(name, o):
    """the whole picture out of a finished pack"""
    T = {}
    for l in o['layers']:
        t = l['p'][0][0]
        im = np.asarray(Image.open(io.BytesIO(base64.b64decode(t['c'].split(',', 1)[1]))).convert('RGBA')).astype('f4') / 255
        T[l['n']] = [(dec(im[..., :3]) * im[..., 3:], im[..., 3], None, t['k'], 0)]
    return over(name, [l['n'] for l in o['layers']], T)


def pack(name, only=()):
    """only: make these layers new and leave every other file of the scene as it is. They keep their brightness, so meter, briefs and saved photos stay right"""
    p = P[name]
    group = lambda l: [l] if isinstance(l, str) else l
    flat = [x for l in p['l'] if not only or group(l)[0] in only for x in group(l)]
    T = {l: tiles(name, l) for l in flat}
    first = [group(l)[0] for l in p['l'] if group(l)[0] in flat]
    ground = group(p['l'][0])[0]
    if only:
        whole_scene, T[ground] = stored(name, ground)
    for l in flat:
        for k, (c, a, z, t, b) in enumerate(T[l]):
            c = c * np.array(p.get('wb', (1, 1, 1)), 'f4') * np.array(p.get('light', {}).get(l, (1, 1, 1)), 'f4')
            if l in p.get('light', {}):  # and the daylight from the window would now be blue
                c[..., 0] = np.maximum(c[..., 0], 0.97 * c[..., 1])
                c[..., 2] = np.minimum(c[..., 2], 0.96 * np.maximum(c[..., 0], c[..., 1]))
            if p.get('shade') and l != ground:  # shadows alone: a little stronger near the thing that throws them, gone further away
                pure = lum(c) < 0.01 * a
                body = cv2.dilate(cv2.erode(((a > 0.98) & ~pure).astype('u1'), np.ones((3, 3))), np.ones((3, 3)))
                far = cv2.distanceTransform(1 - body, cv2.DIST_L2, 5) / a.shape[1] / t[2]
                s_ = np.clip(cv2.GaussianBlur(a, (0, 0), 1.2) - 0.01, 0, 1) * np.clip(1.4 - far / 0.07, 0, 1)
                rim = ~pure & (a < 0.98) & (cv2.GaussianBlur(a * pure, (0, 0), 2) > 0.02)  # half fur, half shadow
                a = np.where(pure, s_ + (p['shade'] - 1) * s_ * (1 - s_), np.where(rim, a + (p['shade'] - 1) * a * (1 - a), a))
                a = np.clip(a, 0, 1).astype('f4')
            if p.get('clear') and l != ground:
                a_ = np.clip((a - p['clear']) / (1 - p['clear']), 0, 1).astype('f4')
                a_ *= cv2.dilate(cv2.erode((a_ > 0).astype('u1'), np.ones((3, 3))), np.ones((5, 5)))  # single pixels would keep the tile from being cut small
                c, a = c * (a_ / np.maximum(a, 1e-4))[..., None], a_
            if l in p.get('dark', {}):  # strongest under the tyres, and nothing left at the border of the picture
                H, W = a.shape
                x = np.minimum(np.arange(W), np.arange(W)[::-1])[None] / W
                y = np.minimum(np.arange(H), np.arange(H)[::-1])[:, None] / H
                a = np.clip(a - 0.02, 0, 1) * np.clip(np.minimum(x, y) / 0.08, 0, 1)
                a = (1 - (1 - a) ** p['dark'][l]).astype('f4')
            if k and not b:  # a faint shadow at the edge would say that the thing goes on there, and the trainer would take the coarse picture instead of this one
                pure = lum(c) <= 0.01 * a
                H, W = a.shape
                body = (a > 0.02) & ~pure
                x, y = np.arange(W)[None] / W, np.arange(H)[:, None] / H
                fade = np.ones((H, W), 'f4')
                for touches, d in ((body[:, 0].any(), x), (body[0].any(), y), (body[:, -1].any(), 1 - 1 / W - x), (body[-1].any(), 1 - 1 / H - y)):
                    if not touches:
                        fade = fade * np.clip((d - 0.008) / 0.08, 0, 1)
                f = np.where(body, 1, fade).astype('f4')
                c, a = c * f[..., None], np.where(a * f < 0.004, 0, a * f)
            T[l][k] = (c, a, z, t, b)
    comp = None if only else over(name, first, T)
    mid = p['mid']
    g = 1 if only else (
        (mid[1] / np.median(lum(T[mid[0]][0][0])[T[mid[0]][0][1] > 0.95]))
        if isinstance(mid, tuple)
        else mid / np.exp(np.mean(np.log(np.clip(lum(comp), 1e-4, None))))
    )
    g = float(g) * float(os.environ.get('GAIN', '1'))
    if p.get('roof') and not only:  # light above this comes down softly, as a camera does with its brightest parts
        for k, (c, a, z, t, b) in enumerate(T[flat[0]]):
            L = np.maximum(lum(c) * g / p['roof'], 1e-6)
            T[flat[0]][k] = (c * (np.where(L > 1, 1 + np.log(np.maximum(L, 1)) * 0.55, L) / L)[..., None].astype('f4'), a, z, t, b)
    near = []
    for l in first:
        c, a, z, t, b = T[l][0]
        near.append(float(np.percentile(z[a > 0.5], 0.1)))
    # contrast around the layer's own middle, colour strength and tint: {layer: (contrast, saturation, (r,g,b))}
    for l, (co, sa, tn) in GRADE.get(name, {}).items():
        if l not in T:
            continue
        m = None
        for k, (c, al, z, t, b_) in enumerate(T[l]):
            un = c / np.maximum(al, 1e-4)[..., None]
            L = np.maximum(lum(un), 1e-5)
            if m is None:
                sel = (al > 0.9) & (z < 1e4) & ((np.arange(al.shape[0])[:, None] > al.shape[0] * 0.5) if b_ else True)
                m = float(np.exp(np.mean(np.log(L[sel]))))
            w = np.clip(1.6 - L / m / 2.5, 0, 1)
            L2 = m * np.power(L / m, 1 + (co - 1) * w)
            g_ = np.where(
                al[..., None] > 1e-4,
                (L2[..., None] + (un * (L2 / L)[..., None] - L2[..., None]) * (1 + (sa - 1) * w[..., None])) * np.array(tn),
                0,
            )
            T[l][k] = (np.maximum(g_, 0).astype('f4') * al[..., None], al, z, t, b_)
    for l, (green, blue) in p.get('fur', {}).items():
        for k, (c, al, z, t, b_) in enumerate(T.get(l, [])):
            L = lum(c)
            pale = np.clip((c[..., 1] / np.maximum(c[..., 0], 1e-5) - 0.62) / 0.12, 0, 1)[..., None]  # not the tongue
            r_ = np.maximum(c[..., 0], 1e-5)
            d = np.stack([r_, np.minimum(c[..., 1], green * r_), np.minimum(c[..., 2], blue * r_)], -1)
            d = d * (L / np.maximum(lum(d), 1e-6))[..., None]
            T[l][k] = ((c + (d - c) * pale).astype('f4'), al, z, t, b_)
    if only:
        bright = lambda c, a: float(np.median(lum(c)[a > 0.95] / a[a > 0.95]))
        gains = {l: bright(*stored(name, l)[1][0][:2]) / bright(*T[l][0][:2]) for l in first}
        gains.update({l: v / bright(*T[l][0][:2]) for l, v in p.get('look', {}).items() if l in gains})
        print('  gain', gains)
    if name == 'lookout':  # the posts stand in the grass of the slope: the ground hides their feet, with a ragged edge
        rng = np.random.default_rng(4)
        for l in [x for x in flat if x != ground]:
            for k, (c, al, z, t, b_) in enumerate(T[l]):
                H, W = al.shape
                zo = float(np.median(z[al > 0.9]))
                old = al.copy()
                X, Y = np.meshgrid((((np.arange(W) + 0.5) / W - 0.5) / t[2] + t[0]), (((np.arange(H) + 0.5) / H - 0.5) / t[2] + t[1]))
                g_ = T['bg'][1]
                q = g_[2]
                h_, w_ = q.shape
                tt = g_[3]
                zb = cv2.remap(
                    q.astype('f4'),
                    (((X - tt[0]) * tt[2] + 0.5) * w_).astype('f4'),
                    (((Y - tt[1]) * tt[2] + 0.5) * h_).astype('f4'),
                    cv2.INTER_LINEAR,
                    borderMode=cv2.BORDER_REPLICATE,
                )
                hid = (zb < zo * 0.985) & (np.arange(H)[:, None] > H * 0.3)
                row = np.where(hid.any(0), hid.argmax(0), H + 999)
                w = 0.15 / zo / 1.55 * 10 * W / 10 * t[2] / 1.5
                al = al * (np.arange(H)[:, None] < row[None])
                foot = int(np.median(row))
                if foot < H + 400:
                    for _ in range(int(W / w * 60)):
                        x = rng.uniform(0, W)
                        hh = max(3, w * rng.uniform(0.3, 1.7))
                        s_ = w * rng.uniform(0.02, 0.04)
                        lean = rng.uniform(-0.3, 0.3) * w
                        for j in range(0, int(hh)):
                            xx = x + lean * (j / hh) ** 1.6
                            r = s_ * (1 - j / hh) + 0.3
                            i0, i1 = int(max(0, xx - r - 1)), int(min(W, xx + r + 2))
                            yy = foot - j
                            if 0 <= yy < H and i1 > i0:
                                al[yy, i0:i1] *= 1 - np.clip(r + 0.5 - np.abs(np.arange(i0, i1) - xx), 0, 1)
                print('  ', l, k, 'z', round(zo, 1), 'post', round(w), 'px foot', foot, 'of', H)
                c = c * np.where(old > 1e-4, al / np.maximum(old, 1e-4), 0)[..., None]
                T[l][k] = (c, al, z, t, b_)
    zmin = whole_scene['zmin'] if only else round(min(near) * 0.98, 3)
    tot = 0
    o = {'zmin': zmin, 'layers': []}
    for l in p['l']:
        if only and group(l)[0] not in only:  # as it is
            old = next(x for x in whole_scene['layers'] if x['n'] == group(l)[0])
            read = lambda f: uri(open(f'{ASSETS}/{name}/{f}', 'rb').read())
            o['layers'].append({'n': old['n'], 'p': [[{**t, 'c': read(t['c']), 'd': read(t['d'])} for t in v] for v in old['p']]})
            continue
        if only:
            g = gains[group(l)[0]]
        poses = []
        for n in group(l):
            ts = []
            for k, (c, a, z, t, b) in enumerate(T[n]):
                H, W = a.shape
                q = np.where(z > 1e5, 0, np.clip(zmin / np.maximum(z, 1e-3), 0, 1)).astype('f4')
                solid = l == p['l'][0]
                ok = (a > 0.4) & (solid | (z < 1e3))  # soft edges of a cut-out thing may carry the distance of nothing
                if not solid:  # leave out the empty border; keep a margin
                    ys, xs = np.where(a > 0.004)
                    x0, x1, y0, y1 = max(0, xs.min() - 6), min(W, xs.max() + 7), max(0, ys.min() - 6), min(H, ys.max() + 7)
                    free = [int(xs.min() > 0), int(ys.min() > 0), int(xs.max() < W - 1), int(ys.max() < H - 1)]
                    whole = all(free)
                    # keep the 3:2 shape so that a tile needs only one zoom number
                    fr = min(1, max((x1 - x0) / W, (y1 - y0) / H))
                    cw, ch = int(np.ceil(fr * W)), int(np.ceil(fr * H))
                    x0 = min(max(0, (x0 + x1 - cw) // 2), W - cw)
                    y0 = min(max(0, (y0 + y1 - ch) // 2), H - ch)
                    t = np.array([t[0] + ((x0 + cw / 2) / W - 0.5) / t[2], t[1] + ((y0 + ch / 2) / H - 0.5) / t[2], t[2] * W / cw])
                    c, a, q, ok = [x[y0 : y0 + ch, x0 : x0 + cw] for x in (c, a, q, ok)]
                    H, W = a.shape
                    q = dilate(np.repeat((q * ok)[..., None], 3, -1), ok.astype('f4'))[..., 0]
                    cc = dilate(c * g, a, t=0.02)
                    top = np.percentile(cc[a > 0.95], 99.8, axis=0)  # a spark in a nearly empty pixel would grow into a coloured patch beside the thing
                    cc = np.where(a[..., None] < 0.5, np.minimum(cc, top * np.minimum(1, lum(cc) / lum(top))[..., None]), cc)
                else:
                    whole = 0
                    free = 0
                    cc = c * g
                lo, hi = float(q[ok].min()), float(q[ok].max())
                lo = max(0, lo - 0.002) if lo > 0.01 else 0
                hi = min(1, hi + 0.002)
                most = p.get('wide', {}).get(n + (str(k) if k else ''), 1620)
                sc = min(1, most / W) if not (name == 'lookout' and n.startswith('owl') and k == 1) else min(1, 1800 / W)
                sz = (max(2, int(W * sc)), max(2, int(H * sc)))
                e = enc(cc) * 255
                if solid and p.get('grain'):
                    e = cv2.resize(e, sz, interpolation=cv2.INTER_AREA) if sc < 1 else e
                    even = np.exp(-g3(np.abs(e - g3(e, 2)).mean(-1), 3) / 0.8)
                    fine = g3(np.random.default_rng(k).normal(size=e.shape[:2]).astype('f4'), 2)
                    e = e + (fine / fine.std() * even * p['grain'])[..., None]
                e = np.clip(e + 0.5, 0, 255).astype('u1')
                im = Image.fromarray(e if solid else np.dstack([e, (a * 255 + 0.5).astype('u1')]))
                im = im if im.size == sz else im.resize(sz, Image.LANCZOS)
                far = p.get('far', 80)
                far = far.get(n, 80) if isinstance(far, dict) else far
                cb = webp(im, p.get('detail' if k and 'detail' in p else 'q', 76) if solid else p.get('close', 80) if k else far, **({} if solid else {'exact': True, 'alpha_quality': 92}))
                dz = (max(2, sz[0] // 2), max(2, sz[1] // 2))
                db = webp(
                    Image.fromarray((np.clip((q - lo) / (hi - lo), 0, 1) * 255 + 0.5).astype('u1'))
                    .convert('RGB')
                    .resize(dz, Image.BILINEAR if solid else Image.NEAREST),
                    86,
                )
                ts.append(
                    {
                        'c': uri(cb),
                        'd': uri(db),
                        'k': [round(float(x), 5) for x in t],
                        'lo': round(lo, 5),
                        'hi': round(hi, 5),
                        **({'whole': 1} if whole else {'free': free} if free and any(free) else {}),
                    }
                )
                tot += len(cb) + len(db)
                print(
                    f'  {name:9s}{n:8s}{k} {sz[0]}x{sz[1]} zoom {t[2]:.2f} {len(cb)//1024}+{len(db)//1024} KB z {zmin/hi:.2f}..{zmin/max(lo,1e-4):.1f}{" whole" if whole else ""}'
                )
            poses.append(ts)
        o['layers'].append({'n': l if isinstance(l, str) else l[0], 'p': poses})
    if os.path.exists(f'{RS}{name}/lights.npy'):  # lamps with their true light
        L = np.load(f'{RS}{name}/lights.npy')
        area = 4e-6
        o['lights'] = [
            {'x': round(x, 5), 'y': round(y, 5), 'q': round(min(1, zmin * q), 5), 'a': area, 'L': shine([v * g / area / 5400**2 for v in e])} for x, y, q, *e in L.tolist()
        ]
        print('  lights', [round(max(l['L'])) for l in o['lights']])
    if name == 'sea' and not only:
        c, _, z, _, _ = T['bg'][0]
        q = zmin / z
        post, hz = water(c, q)
        H, W = q.shape
        y = np.arange(H)[:, None]
        wt = 1 - post
        fillc = np.stack(
            [
                cv2.GaussianBlur((c[..., i] * wt), (0, 0), 30, sigmaY=1) / np.maximum(cv2.GaussianBlur(wt, (0, 0), 30, sigmaY=1), 1e-3)
                for i in range(3)
            ],
            -1,
        )
        base = np.where(post[..., None] > 0.5, fillc, c)
        for key, sx, sy, sk in (('mid', 22, 2.2, 5), ('long', 110, 7, 46)):
            r = np.zeros_like(base)
            n = 9
            f = np.clip((y - hz) / (H - hz), 0, 1)
            lv = [
                cv2.GaussianBlur(base, (0, 0), max(0.6, sx * (j / (n - 1)) ** 1.0 + 0.6), sigmaY=max(0.6, sy * (j / (n - 1)) + 0.4))
                for j in range(n)
            ]
            pos = np.sqrt(f) * (n - 1)
            for j in range(n):
                r += lv[j] * np.clip(1 - np.abs(pos - j), 0, 1)[..., None]
            sky = cv2.GaussianBlur(base, (0, 0), sk, sigmaY=max(0.6, sk * 0.12))
            up = np.clip((hz - y) / (0.10 * H), 0, 1) ** 0.7
            sky = base * (1 - up[..., None]) + sky * up[..., None]
            w = 1 / (1 + np.exp(-(y - hz) / 1.5))
            im = sky * (1 - w[..., None]) + r * w[..., None]
            pm = cv2.GaussianBlur(post, (0, 0), 1.2)[..., None]
            im = im * (1 - pm) + c * pm
            b = webp(Image.fromarray(np.clip(enc(im * g) * 255 + 0.5, 0, 255).astype('u1')), 74)
            o[key] = uri(b)
            tot += len(b)
            print('  ', key, len(b) // 1024, 'KB')
    if only:
        comp = over_stored(name, o)
        g = 1
    th = Image.fromarray((srgb(np.maximum(comp, 0) * g) * 255).astype('u1'))
    os.makedirs(S + '/th', exist_ok=True)
    th.save(f'{S}/th/{name}.png')
    os.makedirs(OUT, exist_ok=True)
    open(OUT + name + '.js', 'w').write('(window.SCN=window.SCN||{}).%s=%s;\n' % (name, json.dumps(o, separators=(',', ':'))))
    print(name, 'zmin', zmin, 'gain', round(g, 3), 'total', tot * 4 // 3 // 1024, 'KB')


# A scene with a lamp that people place themselves: one picture of every light alone, because light adds up.
# mid: brightness of every mix, room: the light of the room beside the lamp in front, card: how much of the lamp comes back from a white card opposite
RIG = {'breakfast': dict(mid=0.13, room=0.035, card=0.1, wb=(0.80, 1, 1.42), wide=1620, q=72)}
SPOTS = {'bread': (0.14, 0.41, 0.56, 0.62), 'honey': (0.632, 0.42, 0.782, 0.68)}  # left, top, right, bottom in the picture


def effect(c):
    """what a light does to the things: relief of the crust, glow of the honey (light that came through it is orange: red against green), and light against shade on the bread"""
    H, W = c.shape[:2]
    cut = lambda k: c[int(SPOTS[k][1] * H) : int(SPOTS[k][3] * H), int(SPOTS[k][0] * W) : int(SPOTS[k][2] * W)]
    bread = np.log2(np.clip(lum(cut('bread')), 1e-4, None))
    h, w = bread.shape
    y, x = np.mgrid[0:h, 0:w]
    inside = ((x / w - 0.5) / 0.42) ** 2 + ((y / h - 0.52) / 0.36) ** 2 < 1
    fine = g3(bread, W * 0.0012) - g3(bread, W * 0.012)
    top, low = np.percentile(bread[inside], (92, 8))
    honey = np.median(cut('honey').reshape(-1, 3), 0)
    return round(float(fine[inside].std()), 3), round(float(honey[0] / honey[1]), 2), round(float(top - low), 2)


def pack_rig(name):
    """prints the table for src/content/lamp-light.js: for each light third-stops against the small lamp in front, how much of [room, lamp, card] to mix, and its effect"""
    p = RIG[name]
    read = lambda n: load(f'{RS}{name}/{n}_0.exr')
    room, _, z = read('room')
    room = room * np.array(p['wb'], 'f4')
    lamps = [read(f'l{k}{s}')[0] for k in range(8) for s in (0, 1)]
    mean = lambda c: float(np.exp(np.mean(np.log(np.clip(lum(c), 1e-4, None)))))
    room = room * (p['room'] * mean(lamps[0]) / mean(room))
    fit = lambda c: p['mid'] / mean(c)
    own = [fit(c) for c in [room, *lamps]]  # each picture is stored as bright as it is alone, where 8 bits show it best
    ref = fit(lamps[0] + room)
    rows = []
    view = []
    small = lambda c: cv2.resize(c, (810, 540), interpolation=cv2.INTER_AREA)
    tiny = [small(c) for c in [room, *lamps]]
    for k in [None, *range(8)]:
        for s in (0, 1) if k is not None else (0,):
            for card in (0, 1) if k is not None else (0,):
                lamp = 1 + k * 2 + s if k is not None else 0
                back = 1 + (k + 4) % 8 * 2 + 1 if k is not None else 0
                part = [1, int(k is not None), card * p['card']]
                c = tiny[0] + part[1] * tiny[lamp] + part[2] * tiny[back]
                stops = round(3 * np.log2(ref / fit(c)))
                g = ref * 2 ** (-stops / 3)
                rows.append([stops, *(round(float(q * g / own[i]), 4) for q, i in zip(part, (0, lamp, back))), *effect(c)])
                view.append(cv2.resize(srgb(c * g), (405, 270), interpolation=cv2.INTER_AREA))
    q = 1 / z
    zmin = round(float(np.percentile(z, 0.1)) * 0.98, 3)
    q = np.clip(zmin * q, 0, 1)
    lo, hi = float(q.min()), float(q.max())
    size = (p['wide'], p['wide'] * 2 // 3)
    picture = lambda c, g: webp(Image.fromarray(np.clip(enc(c * g) * 255 + 0.5, 0, 255).astype('u1')).resize(size, Image.LANCZOS), p['q'])
    d = webp(Image.fromarray(((q - lo) / (hi - lo) * 255 + 0.5).astype('u1')).convert('RGB').resize((size[0] // 2, size[1] // 2), Image.BILINEAR), 86)
    files = [picture(c, g) for c, g in zip([room, *lamps], own)]
    tile = {'c': uri(files[0]), 'd': uri(d), 'k': [0.5, 0.5, 1], 'lo': round(lo, 5), 'hi': round(hi, 5)}
    o = {'zmin': zmin, 'layers': [{'n': 'bg', 'p': [[tile]]}], 'lamps': [uri(f) for f in files[1:]]}
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(S + '/th', exist_ok=True)
    open(OUT + name + '.js', 'w').write('(window.SCN=window.SCN||{}).%s=%s;\n' % (name, json.dumps(o, separators=(',', ':'))))
    im = lambda c: Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1'))
    im(np.vstack([np.hstack(view[1 + i * 4 : 5 + i * 4]) for i in range(8)])).save(f'{S}/v_{name}.png')
    c = tiny[0] + tiny[1 + 5]
    im(srgb(c * fit(c))).save(f'{S}/th/{name}.png')
    print(name, 'zmin', zmin, 'files', [len(f) // 1024 for f in files], 'depth', len(d) // 1024, 'total', (sum(map(len, files)) + len(d)) // 1024, 'KB')
    print(',\n'.join('  ' + json.dumps(r) for r in rows))


if __name__ == '__main__':
    [pack_rig(n) if n in RIG else pack(n.split(':')[0], n.split(':')[1].split(',') if ':' in n else ()) for n in sys.argv[1:]]
