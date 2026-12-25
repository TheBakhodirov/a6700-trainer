"""Smaller picture sets: series.js (walk, lamp, times of day), sprites.js (gull, harbour), pano.js (framing game), thumbs.js.  python pack_sets.py series upright sprites pano thumbs"""

import sys
import json
import os
import glob
import numpy as np
import cv2
from pictures import load, webp, uri, dilate, srgb, lum
from pack import tiles, over, S, RS, OUT
from PIL import Image

la = lambda c: float(np.exp(np.mean(np.log(np.clip(lum(c), 1e-4, None)))))
pic = lambda y: Image.fromarray(np.clip(y * 255 + 0.5, 0, 255).astype('u1'))


def put(f, o):
    open(OUT + f + '.js', 'w').write('Object.assign(window.PIC=window.PIC||{},%s);\n' % json.dumps(o))
    print(f, len(o), sum(map(len, o.values())) // 1366, 'KB')


def sheet(im, n, cols, path):
    w, h = im[0].size
    R = Image.new('RGB', (w * cols, h * ((len(im) + cols - 1) // cols)), (90, 120, 150))
    for k, i in enumerate(im):
        R.paste(i, ((k % cols) * w, (k // cols) * h), i if i.mode == 'RGBA' else None)
    R.thumbnail((1600, 1600))
    R.save(path)


want = sys.argv[1:]
if 'series' in want:
    o = {}
    V = []
    for i, f in enumerate((16, 24, 35, 50, 85, 135, 200, 300)):
        n = 'walk%d' % i
        T = {l: tiles(n, l) for l in ('bg', 'bust')}
        c = over(n, ['bg', 'bust'], T)
        im = pic(srgb(c * (0.20 / la(c)))).resize((720, 480), Image.LANCZOS)
        o['focal_%d' % f] = uri(webp(im, 78))
        V.append(im)
    L = {(k, s): load(f'{RS}light/l{k}{s}_0.exr')[:2] for k in range(8) for s in (0, 1)}
    m = np.median(lum(L[1, 0][0])[L[1, 0][1] > 0.9])
    g = 0.30 / m
    for (k, s), (c, a) in L.items():
        H = a.shape[0]
        yy, xx = np.mgrid[0:H, 0:H] / H
        b = (0.016 + 0.05 * np.exp(-((xx - 0.5) ** 2 + (yy - 0.42) ** 2) / 0.16))[..., None] * np.array([0.93, 0.98, 1.08])
        im = pic(srgb(c * g + (1 - a[..., None]) * b)).resize((440, 440), Image.LANCZOS)
        o['light_%d_%d' % (k, s)] = uri(webp(im, 76))
        V.append(im.resize((720, 720)).crop((0, 120, 720, 600)))
    for i, md in enumerate((0.25, 0.23, 0.19, 0.14, 0.075)):
        c = load(f'{RS}time/t{i}_0.exr')[0]
        im = pic(srgb(c * (md / la(c)))).resize((720, 480), Image.LANCZOS)
        o['time_%d' % i] = uri(webp(im, 82))
        V.append(im)
    put('series', o)
    sheet(V, 0, 6, S + '/v_series.png')
if 'sprites' in want:
    o = {}
    V = []
    c0, a0, _ = load(RS + 'flaps/side0_0.exr')
    g = 0.34 / float(np.median(lum(c0)[a0 > 0.9]))
    for v in ('side', 'front'):
        for i in range(8):
            c, a, _ = load(f'{RS}flaps/{v}{i}_0.exr')
            im = Image.fromarray(np.dstack([srgb(dilate(c, a) * g) * 255, a * 255]).astype('u1')).resize((320, 240), Image.LANCZOS)
            o['fox_%s_%d' % (v, i)] = uri(webp(im, 82, exact=True))
            V.append(im)
    import pano

    p = pano.load('simons_town_harbour')
    c = pano.view(p, pano.basis(-14, 6.5), 17, 1080, 720, ss=2)
    im = pic(srgb(c * (0.20 / la(c))))
    o['field'] = uri(webp(im, 74))
    V.append(im.resize((320, 240)))
    put('sprites', o)
    sheet(V, 0, 8, S + '/v_sprites.png')
if 'pano' in want:
    c = np.load(S + '/wide.npy')
    c = c * (0.19 / la(c))
    f, a, _ = load(RS + 'pg/g_0.exr')
    ys, xs = np.where(a > 0.02)
    f = f[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    a = a[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    w = float(os.environ.get('GW', '190'))
    k = w / a.shape[1]
    sz = (int(w), int(a.shape[0] * k))
    f = cv2.resize(f, sz, interpolation=cv2.INTER_AREA)
    a = cv2.resize(a, sz, interpolation=cv2.INTER_AREA)
    f = f * (0.42 / float(np.median(lum(f)[a > 0.9])))
    X, Y = int(0.47 * 2000 - w / 2), int(0.375 * 1100 - sz[1] / 2)
    c[Y : Y + sz[1], X : X + sz[0]] = f + (1 - a[..., None]) * c[Y : Y + sz[1], X : X + sz[0]]
    im = pic(srgb(c))
    put('pano', {'pano': uri(webp(im, 80))})
    print('gull box', X, Y, X + sz[0], Y + sz[1])
    im.resize((1500, 825)).save(S + '/v_pano.png')
if 'upright' in want:  # the church in a level view, for the card about leaning walls. The numbers are also in src/exercises/upright.js
    import pano
    import harbour as quay

    a, t, b = 1.22, 1.1, 0.66
    c = pano.view(pano.load('golden_bay', '24k'), pano.basis(quay.YAW, 0), 23.3 / 2 / a, 1600, round(1600 * (t + b) / 2 / a), (0, 0.5 - t * 0.75 / a, 1, 0.5 + b * 0.75 / a), ss=2)
    im = pic(srgb(c * (0.12 / la(c[300:950]))))
    im.save(S + '/v_upright.png')
    put('series', {'upright': uri(webp(im, 72))})
if 'thumbs' in want:
    T = {}
    CLOSER = {'stage': (0.27, 0.27, 0.87, 0.87)}  # a small person in a large hall: this part of the picture
    for n in ('cafe', 'portrait', 'fox', 'night', 'sea', 'birthday', 'window', 'pet', 'lookout', 'lounge', 'bedroom', 'close', 'snow', 'bike', 'harbour', 'market', 'bloom', 'falls', 'stars', 'stage'):
        p = f'{S}/th/{n}.png'
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            if n in CLOSER:
                im = im.crop([int(v * im.size[i % 2]) for i, v in enumerate(CLOSER[n])])
            T[n] = uri(webp(im.resize((480, 320), Image.LANCZOS), 76))
    open(OUT + 'thumbs.js', 'w').write('window.THUMB=%s;\n' % json.dumps(T))
    print('thumbs', list(T), sum(map(len, T.values())) // 1366, 'KB')
