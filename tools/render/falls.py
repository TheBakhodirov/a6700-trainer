"""The waterfall in the shade, out of the panorama blue_grotto: the place with water like silk, and what shorter exposures show of it.

The panorama itself was exposed for about a second. So the short exposures are computed. The water that falls is a pattern of strands and
drops that moves along the stream, at every point as fast as water is there. One instant of it is a short exposure, the mean over a time is a
longer one, and all of them carry as much light as the panorama. The pool is a mirror that small waves tilt, as in harbour.py.
scenes.py calls place(). All sizes are pixels of a master picture W wide."""

import os
import numpy as np
import cv2
import harbour
import pano

W, H = 4536, 3024
F0 = 16
YAW = -60
RISE = 0.05  # a level camera, and the picture is cut from a little higher up: upright lines stay upright
F = W * F0 / 23.3
HZ = H * (0.5 + RISE)  # the horizon
EYE = 1.6  # eye above the pool, in m
FAR = 14.4  # to the waterfall, from the row where it meets the pool
PM = F / FAR  # pixels for one metre at the waterfall
LIGHT = 18.6  # from the panorama's numbers to a picture in which the water is about 1 to 3
LUM = np.array([0.2126, 0.7152, 0.0722], 'f4')
WB = np.array([1.28, 1, 0.72], 'f4')  # shade is blue
BOX = (2380, 880, 3280, 2120)  # the waterfall in the master
WRAP = dict(interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
EDGE = dict(interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
# where water is: the fall, the cascade beside it, two trickles, the foam. And how soft the borders are
WATER = [
    ('2632,962 2700,940 2795,930 2800,1000 2778,1200 2758,1400 2752,1650 2792,1725 2832,1800 2856,1870 2884,1960 2930,2008 2540,2008 2572,1900 2590,1720 2596,1560 2622,1530 2628,1300 2630,1100', 9),
    ('2740,1735 2835,1752 2930,1795 2980,1848 3060,1848 3130,1876 3178,1884 3198,1930 3196,1970 3130,2006 2950,2006 2968,1905 2905,1852 2880,1806 2780,1795', 6),
    ('2440,1996 2560,1990 3230,1990 3190,2012 2960,2040 2800,2058 2690,2060 2560,2040', 7),
    ('2810,1598 2830,1598 2832,1690 2814,1690', 4),
    ('2838,1690 2892,1690 2922,1772 2866,1772', 4),
]
# the stream: place, direction, and speed in m/s
FLOW = '2660,955,0,1,1 2785,945,-.02,1,1 2650,1200,-.03,1,5 2765,1200,-.09,1,5 2640,1380,-.03,1,6.3 2745,1380,-.04,1,6.3 2640,1500,0,1,5'
FLOW += ' 2740,1550,-.02,1,6.5 2600,1560,-.6,1,3 2600,1650,-.1,1,4 2680,1700,0,1,4 2745,1690,.3,1,5 2600,1900,-.12,1,6 2560,1950,-.4,1,6'
FLOW += ' 2700,1900,.04,1,6 2780,1850,.33,1,6 2850,1950,.42,1,6 2790,1765,1,.12,2 2860,1785,1,.3,2 2915,1820,.55,1,3 2960,1846,.8,.55,3'
FLOW += ' 3010,1862,1,.2,2 3030,1920,.05,1,3 2990,1930,0,1,3 3100,1872,1,.25,2 3060,1960,.03,1,3.5 3120,1940,.18,1,3 3168,1888,1,.35,2'
FLOW += ' 3185,1930,.25,1,3 2820,1640,.02,1,3 2880,1730,.35,1,3'
# where the pool begins, below the rocks and the foam
SHORE = '0,2590 60,2585 110,2555 230,2495 280,2455 400,2430 520,2395 620,2375 720,2350 800,2312 900,2265 1000,2215 1060,2190 1100,2160'
SHORE += ' 1200,2125 1300,2100 1400,2060 1500,2052 1600,2035 1700,2012 1800,2010 1900,2006 2000,1998 2300,1998 2450,2004 2540,2032 2700,2064'
SHORE += ' 2800,2062 2960,2042 3150,2016 3230,2010 3300,2070 3450,2100 3700,2104 3800,2098 3900,2068 3950,2040 4100,2048 4150,2062 4250,2077'
SHORE += ' 4400,2087 4450,2097 4536,2100'
# known distances: x, y, metres. The rocks meet the pool in rows that tell how far they are
KNOWN = '60,2540,5.6 300,2400,6.6 620,2330,7.2 1040,2150,9.6 1560,2000,13.2 2500,1600,14.6 2950,1500,14.4 3300,1400,13.6 4000,1950,13 4450,1990,11.6 3250,250,26 3700,650,13'
nums = lambda s: np.array([[float(v) for v in p.split(',')] for p in s.split()], 'f4')
line = nums(SHORE)
shore = np.interp(np.arange(W), line[:, 0], line[:, 1]).astype('f4')
soft = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)


def hold(c, top=1.0):
    """white water and the sky come down softly, as a camera does with its brightest parts"""
    L = np.maximum(c @ LUM, 1e-6)
    return c * (np.where(L > top, top * (1 + np.log(np.maximum(L / top, 1)) * 0.55), L) / L)[..., None].astype('f4')


def grade(c):
    """a little more contrast around the middle and stronger colour: the panorama is flatter than a camera's picture"""
    cold = np.maximum(c[..., 2] - (c[..., 0] + c[..., 1]) / 2, 0)  # deep in the gorge the light is bluer than at its edge
    was = c @ LUM
    c = c - cold[..., None] * np.array([-0.18, 0, 0.45], 'f4')
    c = c * (was / np.maximum(c @ LUM, 1e-5))[..., None]
    L = np.maximum(was, 1e-5)
    k = 0.1 * (L / 0.1) ** (1 + 0.18 * np.clip(1.6 - L / 0.5, 0, 1))
    return np.maximum(k[..., None] + (c * (k / L)[..., None] - k[..., None]) * 1.12, 0).astype('f4')


class Fall:
    """the water that falls, at any shutter time"""

    def __init__(s, c, seed=4):
        x0, y0, x1, y1 = BOX
        s.c = c[y0:y1, x0:x1]
        s.h, s.w = s.c.shape[:2]
        s.rng = np.random.default_rng(seed)
        yy, xx = np.mgrid[y0:y1, x0:x1].astype('f4')
        s.x, s.y = xx - x0, yy - y0
        wet = 0
        for p, b in WATER:
            m = np.zeros((s.h, s.w), 'u1')
            cv2.fillPoly(m, [(nums(p) - [x0, y0]).astype('i4')], 255)
            wet = np.maximum(wet, soft(m.astype('f4') / 255, b))
        s.cover = np.clip(wet * 1.6, 0, 1)
        # the stream
        vx = vy = n = 0
        for x, y, a, b, v in nums(FLOW):
            k = np.exp(-(((xx - x) / 38) ** 2 + ((yy - y) / 70) ** 2) / 2) + 1e-7 / (((xx - x) ** 2 + (yy - y) ** 2) / 1e4 + 1)
            vx, vy, n = vx + k * a / np.hypot(a, b) * v, vy + k * b / np.hypot(a, b) * v, n + k
        s.v = [(q / n * PM).astype('f4') for q in (vx, vy)]
        speed = np.hypot(*s.v)
        s.way = [q / speed for q in s.v]
        # the rock behind the water, filled in from its sides
        L = s.c @ LUM
        dry = ((wet < 0.03) & (yy < 2000)).astype('f4')
        rock = done = 0
        for b in (12, 30, 70, 150):
            d = soft(dry, b)
            k = np.clip(d / 0.05, 0, 1) * (1 - done)
            rock, done = rock + soft(s.c * dry[..., None], b) / np.maximum(d, 1e-4)[..., None] * k[..., None], done + k
        rock = np.minimum(rock / np.maximum(done, 1e-3)[..., None], s.c)
        r = rock @ LUM
        # how much of each point is water in the mean, seen against the white of the water around it
        white = soft(cv2.dilate(soft(L * s.cover, 3), np.ones((41, 41), 'u1')), 22) * 1.45
        white = np.maximum(white, r + 0.12)
        s.part = np.clip((L - r) / (white - r), 0, 1) * s.cover
        s.rock = rock * 0.8 + (s.c - soft(s.c, 7)) * ((1 - s.part) ** 3 * (1 - 0.5 * s.cover))[..., None]
        s.rock = np.maximum(s.rock, 0.01)
        s.white = white - s.rock @ LUM
        s.light = np.maximum(L - s.rock @ LUM, 0) * s.cover
        w = np.maximum(s.c - s.rock, 0)
        s.colour = np.clip(soft(w * s.part[..., None], 10) / np.maximum(soft((w @ LUM) * s.part, 10), 1e-4)[..., None], 0.7, 1.35)
        # the pattern: strands at the lip, drops and clumps further down
        lip = np.clip((1330 - yy) / 300, 0, 1)
        strands = s.even(s.noise(1, 30) * 0.7 + s.noise(2.2, 70) * 0.8 + s.noise(4, 90) * 0.5, 22)
        grains = s.even(s.noise(0.75, 1.3) * 0.7 + s.noise(1.3, 3) * 0.8 + s.noise(2.6, 7) * 0.75 + s.noise(5, 14) * 0.5, 30)
        clumps = s.noise(11, 22)
        p = strands * np.sqrt(lip) + grains * np.sqrt(1 - lip) * 0.85 + clumps * (0.2 + 0.4 * (1 - lip))
        s.pattern = p / np.sqrt(soft(p * p, 60))
        s.body = s.even(s.noise(2, 16) + s.noise(6, 30) * 0.8, 40) * 0.22 + clumps * 0.1
        s.drops = np.zeros((s.h, s.w), 'f4')
        for b, n in ((0.62, 9000), (0.95, 3500), (1.35, 900)):
            d = np.zeros((s.h, s.w), 'f4')
            np.add.at(d, (s.rng.integers(0, s.h, n), s.rng.integers(0, s.w, n)), s.rng.uniform(0.5, 1.4, n).astype('f4'))
            s.drops += soft(d, b) * 2 * np.pi * b * b
        s.spray = np.clip(soft(s.part, 9) * 2.6, 0, 1) * (1 - 0.55 * lip) * (1 - 0.4 * s.part)
        # from which value of the pattern on there is water, so that the mean stays right
        q = s.rng.normal(size=20000)
        t = np.linspace(-6, 4, 201)
        s.level = np.interp(-s.part, [-np.mean(s.ramp(q - i)) for i in t], t).astype('f4')

    @staticmethod
    def ramp(d):
        d = np.maximum(d / 2.2 + 0.35, 0) ** 1.7
        return d / (1 + 0.22 * d)

    def back(s, px, py, v, d):
        """one step against the stream"""
        return px - cv2.remap(v[0], px, py, **EDGE) * d, py - cv2.remap(v[1], px, py, **EDGE) * d

    def noise(s, wide, long_):
        """noise about `wide` px wide, drawn out along the stream"""
        n = soft(s.rng.normal(size=(s.h, s.w)).astype('f4'), wide)
        o, W_ = n.copy(), 1
        k = max(2, int(long_ / max(wide, 1) * 2))
        q = long_ * 2 / k
        for way in (1, -1) if long_ > wide else ():
            px, py = s.x, s.y
            for i in range(1, k + 1):
                px, py = s.back(px, py, s.way, q * way)
                g = np.exp(-((i * q / long_) ** 2) / 2)
                o, W_ = o + cv2.remap(n, px, py, **EDGE) * g, W_ + g
        n = o / W_
        return (n - n.mean()) / n.std()

    @staticmethod
    def even(n, b):
        d = n - soft(n, b)
        return d / np.sqrt(soft(d * d, b))

    def see(s, time, n):
        """the picture after this time in seconds, as the mean of n instants"""
        px, py, o = s.x, s.y, 0
        for i in range(n):
            g = lambda a: cv2.remap(a, px, py, **EDGE)
            o = o + 0.36 * s.part * np.maximum(1 + g(s.body), 0) + 0.64 * s.ramp(g(s.pattern) - s.level) + 0.55 * g(s.drops) * s.spray
            px, py = s.back(px, py, s.v, time / n)
        o = s.colour * (o / n * s.white)[..., None]
        same = soft(s.light, 14) / np.maximum(soft((o @ LUM) * s.cover, 14), 1e-3)
        o = s.rock + o * np.clip(same, 0.5, 2)[..., None]
        a = s.cover[..., None]
        return s.c * (1 - a) + o * a

    def silk(s, time=0.12, n=30):
        """the panorama's own water, a little smoother along the stream"""
        px, py, o = s.x, s.y, 0
        px, py = s.back(px, py, s.v, -time / 2)
        for i in range(n):
            o = o + cv2.remap(s.c, px, py, **EDGE)
            px, py = s.back(px, py, s.v, time / n)
        a = (s.cover * np.clip((2010 - BOX[1] - s.y) / 20, 0, 1) * np.clip((s.y + BOX[1] - 975) / 40, 0, 1))[..., None] * 0.5
        return s.c * (1 - a) + o / n * a


class Pool:
    """the pool, still after many seconds, and with its waves in a short exposure"""

    Y0 = 1980

    def __init__(s, c):
        y0 = s.Y0
        s.y, s.x = np.mgrid[y0:H, 0:W].astype('f4')
        s.wet = np.clip((s.y - shore[None]) / 8, 0, 1)
        q = c[y0:]
        a = s.wet[..., None]

        def smooth(sx, sy):
            k = 0.25
            b, d = [cv2.GaussianBlur(cv2.resize(v, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), (0, 0), sx * k, sigmaY=sy * k) for v in (np.minimum(q, 2.5) * a, s.wet)]
            return cv2.resize(b / np.maximum(d, 1e-3)[..., None], (W, H - y0), interpolation=cv2.INTER_CUBIC)

        near = np.clip((s.y - 2100) / 500, 0, 1)[..., None]
        s.still = smooth(14, 10) * (1 - near) + smooth(60, 55) * near
        s.still = s.still * a + q * (1 - a)
        # what stands above the pool, row by row where it shows in the water
        rows = np.arange(0, 2100, dtype='f4')
        s.rows = rows
        s.image = np.minimum.accumulate(2 * HZ - rows + 2 * EYE * F / np.interp(rows, [650, 950], [26, FAR]))
        s.above = soft(np.minimum(c[:2100], 30), 2)

    def mirror(s, w, t):
        down = (s.y - HZ) / F
        z = EYE / down
        side = (s.x - W / 2) / F
        u, v = [((q / w.l * w.n) % w.n).astype('f4') for q in (side * z, z)]
        steep = np.interp(z, [3.5, 8, 14], [0.75, 1, 1.5]).astype('f4')  # more waves near the fall
        free = np.clip((s.y - shore[None]) / 60, 0, 1) * 0.8 + 0.2
        a, b = [cv2.remap(np.fft.ifft2(1j * k * w.h * np.exp(-1j * w.om * t)).real.astype('f4'), u, v, **WRAP) * steep for k in (w.kx, w.ky)]
        my = s.y + 2 * (b + side * a) * free * F
        my = np.interp(my.ravel(), s.image[::-1], s.rows[::-1]).reshape(my.shape).astype('f4')
        r = cv2.remap(s.above, (s.x - 2 * down * a * F).astype('f4'), my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        at = np.sin(np.clip(down + b, 0.02, 1.5))
        return r * (0.02 + 0.98 * (1 - at) ** 5)[..., None], b  # Fresnel: the flatter one looks, the more the water mirrors

    def waves(s):
        w = harbour.Waves(None, rms=0.035)
        now, b = s.mirror(w, 3.0)
        mean = sum(s.mirror(w, i * 1.7)[0] for i in range(24)) / 24
        mean = cv2.resize(soft(cv2.resize(mean, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA), 6), (W, H - s.Y0))
        o = s.still + (now - mean) * np.minimum(1, 0.8 * s.still / np.maximum(mean, 1e-4)) * s.wet[..., None]
        # the patch of sky at the right: in one instant only the waves that lean the right way show it
        L = s.still @ LUM
        k = np.clip((s.x - 2350) / 1750, 0, 1)
        plain = L[:, 2350:2351] * (1 - k) + L[:, 4100:4101] * k
        sky = np.maximum(L - plain, 0) * np.clip((s.y - 2150) / 200, 0, 1) * ((s.x > 2350) & (s.x < 4100))
        lean = np.clip((b / b.std() - 0.55) / 0.5, 0, 1)
        o = o + (s.still / np.maximum(L, 1e-4)[..., None]) * (sky * (lean / lean.mean() - 1))[..., None]
        return np.maximum(o, s.still * 0.25)


def distances(c, est):
    """1/distance: the pool from its height, the rest from the estimate, set by known distances"""
    w, h = W // 4, H // 4
    small = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)
    d = est(pano.tone(small, 0.16 / np.exp(np.log(np.maximum(small @ LUM, 1e-4)).mean())))
    P = nums(KNOWN)
    a = np.array([np.median(d[int(y) // 4 - 4 : int(y) // 4 + 5, max(0, int(x) // 4 - 4) : int(x) // 4 + 5]) for x, y, z in P])
    o = np.argsort(a)
    print('  known', [(round(float(a[i]), 2), float(P[i][2])) for i in o])
    q = np.interp(d, a[o], np.maximum.accumulate(1 / P[o][:, 2])).astype('f4')
    y = np.mgrid[0:h, 0:w][0].astype('f4') * 4
    q = np.where(y > np.interp(np.arange(w) * 4, np.arange(W), shore)[None], np.maximum(y - HZ, 1) / F / EYE, q).astype('f4')
    x0, y0, x1, y1 = [v // 4 for v in BOX]
    m = np.zeros((h, w), 'u1')
    [cv2.fillPoly(m, [(nums(p) / 4).astype('i4')], 1) for p, _ in WATER[:2]]
    m = soft(cv2.dilate(m, np.ones((9, 9), 'u1')).astype('f4'), 3)
    return soft(q * (1 - m) + m / FAR, 0.7)


def cut(x, t, w, h):
    """the part of a master picture that a tile (middle x, middle y, zoom) shows"""
    k = x.shape[1] / W
    a, b = W * k / t[2], H * k / t[2]
    r = a / w
    x = soft(x, r * 0.42) if r > 1.2 else x
    M = np.array([[w / a, 0, (0.5 - t[0] * W * k / a) * w], [0, h / b, (0.5 - t[1] * H * k / b) * h]])
    M[:, 2] += (M[:, 0] + M[:, 1]) * 0.5 - 0.5
    return cv2.warpAffine(x.astype('f4'), M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


BG = [(0.5, 0.5, 1, 2430), (0.64, 0.495, 2.5, 1620)]
FALL = (0.625, 0.496, 2.45, 1652)
POOL = (0.5, 0.5, 1, 2430)
TIMES = (('fall', 0, 1), ('fallb', 1 / 60, 16), ('fallc', 1 / 8, 90))


def place(folder, est):
    """writes the place with silk and a still pool (bg), the waves of the pool, and the fall in an instant, 1/60 s and 1/8 s"""
    B = [np.array(v) for v in pano.basis(YAW, 0)]
    c = pano.view(pano.load('blue_grotto'), B, F0, W, H, (0, -RISE, 1, 1 - RISE)).astype('f4') * WB * LIGHT
    q = distances(c, est)
    x0, y0, x1, y1 = BOX

    def save(name, k, t, picture, cover=None):
        n = t[3]
        o = dict(q=np.maximum(cut(q, t, n, n * 2 // 3), 1e-5), t=np.array(t[:3]))
        p = np.maximum(cut(hold(grade(picture)), t, n, n * 2 // 3), 0)
        if cover is not None:
            a = np.clip(cut(cover, t, n, n * 2 // 3), 0, 1)
            a[a < 0.004] = 0
            o['a'] = a
            p = p * a[..., None]
        np.savez(f'{folder}{name}_{k}.npz', c=p, **o)

    fall = Fall(c)
    pool = Pool(c)
    base = c.copy()
    base[y0:y1, x0:x1] = fall.silk()
    a = pool.wet[..., None]
    base[Pool.Y0 :] = base[Pool.Y0 :] * (1 - a) + pool.still * a
    foam = np.zeros((H, W), 'f4')
    foam[y0:y1, x0:x1] = fall.cover
    m = foam[Pool.Y0 :][..., None]
    base[Pool.Y0 :] = base[Pool.Y0 :] * (1 - m) + c[Pool.Y0 :] * m  # the foam belongs to the fall
    for k, t in enumerate(BG):
        save('bg', k, t, base)
    full = np.zeros((H, W), 'f4')
    full[Pool.Y0 :] = pool.wet
    p = base.copy()
    p[Pool.Y0 :] = pool.waves()
    save('pool', 0, POOL, p, full)
    for name, time, n in TIMES:
        p = base.copy()
        p[y0:y1, x0:x1] = fall.see(time, n)
        save(name, 0, FALL, p, foam)
    np.save(folder + 'q.npy', q)


def near(folder, load):
    """the stone and the fern in the same light and white balance as the place"""
    for k in (0, 1):
        c, a, z = load(f'{folder}stone_{k}.exr')
        q = np.where(z < 1e3, 1 / np.maximum(z, 1e-3), 0)
        np.savez(f'{folder}near_{k}.npz', c=grade(c * WB * LIGHT), a=a, q=q.astype('f4'), t=np.load(f'{folder}stone_{k}_t.npy'))
