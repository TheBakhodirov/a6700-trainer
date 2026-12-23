"""The harbour at the blue hour, out of the panorama golden_bay: lamps without their star rays (the trainer draws its own), a clean sky,
and water in three states: a short exposure with every ripple, a third of a second, and many seconds.

The panorama itself was a long exposure. So the ripples are computed: a field of small waves tilts the mirror, and every point of the water
shows what the real mirror image in the panorama shows a little higher or lower. Averaged over time this gives the long exposure as well.
scenes.py calls place() and rail(). All sizes are pixels of a master picture W wide."""

import os
import numpy as np
import cv2
import pano

W, H = 5400, 3600
F0 = 16
YAW = 112.3
RISE = 0.085  # the camera is level and the picture is taken from a little higher up, like a cut from a wider photo: upright lines stay upright
F = W * F0 / 23.3
HZ = H * (0.5 + RISE)  # the horizon
EYE = 3.7  # eye above the water, in m: from the lamp posts on the quay and their mirror images
TOP = 0.55  # eye above the wooden rail
EXTRA = 300  # more rows of water below the picture, because a wave can show them
Y0 = 2380  # above this row there is no water
LUM = np.array([0.2126, 0.7152, 0.0722], 'f4')
# the lamps and how far their rays reach; the lamps in the water: middle and half size of what they light up
LAMPS = '1408,1817,420 3269,1822,420 2345,1823,420 614,1869,360 590,2045,170 1729,1998,260 917,1824,280 2010,1823,260 3122,1824,260 787,2019,170'
LAMPS += ' 303,1943,140 370,1945,140 251,2045,170 347,2152,120 935,2078,120 2846,1969,220 3907,1936,220 547,1941,110 2137,1997,90'
WET = '575,2710,122,215 1729,2771,75,130 1410,2670,60,150 3903,2850,60,140 917,2695,55,140 2841,2700,60,140 2131,2595,45,130 2011,2697,55,130'
WET += ' 3125,2700,50,150 3270,2675,50,120 3300,3430,90,60 2340,2735,45,70'
# where the water begins below the quay, the pontoons and the boats
LINE = '0,2655 112,2655 116,2585 300,2570 510,2550 745,2550 760,2545 850,2560 950,2575 955,2530 1060,2510 1400,2500 1600,2558 1605,2515 1700,2500'
LINE += ' 1800,2490 1900,2478 2085,2470 2110,2470 2200,2480 2215,2440 2480,2440 2510,2450 2700,2460 2760,2475 2830,2490 2990,2480 2995,2500'
LINE += ' 3070,2520 3130,2510 3220,2480 3222,2520 3350,2540 3500,2510 3553,2500 3555,2555 3735,2575 3800,2575 3815,2585 3970,2600 4100,2590'
LINE += ' 4200,2570 4205,2610 4400,2645 4590,2640 4600,2650 4820,2685 4930,2660 4990,2630 5160,2660 5165,2700 5400,2745'
nums = lambda s: [[int(v) for v in p.split(',')] for p in s.split()]
line = np.array(nums(LINE), 'f4')
shore = np.interp(np.arange(W), line[:, 0], line[:, 1]).astype('f4')
edge = lambda x: 2690 + 0.4642 * x  # the upper edge of the wooden rail


def unray(c, x, y, R):
    """take the star rays of one lamp away: narrow bright lines that go on along the whole radius. The post below the lamp stays."""
    s = c[y - 25 : y + 25, x - 25 : x + 25] @ LUM
    w = s > s.max() * 0.3
    v, u = np.mgrid[-25:25, -25:25]
    x += int(round(u[w].mean()))
    y += int(round(v[w].mean()))
    n = 1440
    pad = n // 8
    a = int(R * 1.45) + 4
    y0, y1, x0, x1 = max(0, y - a), min(c.shape[0], y + a), max(0, x - a), min(c.shape[1], x + a)
    s = c[y0:y1, x0:x1]
    r = np.arange(4, R * 1.4, 1.0, 'f4')
    A, D = np.meshgrid(np.arange(n, dtype='f4') * 2 * np.pi / n, r)
    P = cv2.remap(s, x - x0 + D * np.cos(A), y - y0 + D * np.sin(A), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    P = np.concatenate([P[:, -pad:], P, P[:, :pad]], 1)
    P = np.minimum(P, np.maximum(np.median(P, 1, keepdims=True) * 40, 0.5))
    k = cv2.getStructuringElement(cv2.MORPH_RECT, (int(n * 16 / 360) | 1, 1))
    o = cv2.GaussianBlur(np.stack([cv2.morphologyEx(P[..., i], cv2.MORPH_OPEN, k) for i in range(3)], -1), (0, 0), 6, sigmaY=0.1)
    q = np.maximum(P - o, 0)
    lr = np.log(r)
    g = np.linspace(lr[0], lr[-1], 220)
    X, Y = np.meshgrid(np.arange(P.shape[1], dtype='f4'), np.interp(g, lr, np.arange(len(r))).astype('f4'))
    w = r[:, None, None] ** 2
    qq = cv2.remap(q * w, X, Y, cv2.INTER_LINEAR)
    all_ = np.percentile(qq[60:], 45, axis=0)
    near = np.lib.stride_tricks.sliding_window_view(np.pad(qq, ((40, 40), (0, 0), (0, 0)), mode='edge'), 81, axis=0)
    qm = cv2.GaussianBlur(np.minimum(np.percentile(near, 50, axis=-1).astype('f4'), all_[None] * 3), (0, 0), 0.1, sigmaY=6)
    X, Y = np.meshgrid(np.arange(P.shape[1], dtype='f4'), np.interp(lr, g, np.arange(220)).astype('f4'))
    q = np.minimum(cv2.remap(qm, X, Y, cv2.INTER_LINEAR) / w, q)
    deg = (np.arange(P.shape[1]) - pad) * 360 / n
    q = q * np.clip((np.abs(deg - 90) - 3.5) / 2.5, 0, 1)[None, :, None] * np.clip((R * 1.4 - r) / (R * 0.3), 0, 1)[:, None, None]
    q = q[:, pad:-pad]
    q = np.concatenate([q, q[:, :2]], 1)
    v, u = np.mgrid[y0:y1, x0:x1].astype('f4')
    A = (np.arctan2(v - y, u - x) % (2 * np.pi)) * n / (2 * np.pi)
    d = cv2.remap(q, A.astype('f4'), np.hypot(u - x, v - y) - 4, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    c[y0:y1, x0:x1] = np.maximum(s - d, s * 0.08)


def sky(c, raw):
    """the sky without noise. Clouds and the glow around the lamps stay"""
    s = cv2.GaussianBlur(raw, (0, 0), 1.6)
    m = ((s[..., 2] > 2.6 * np.maximum(s[..., 0], 1e-4)) & (np.arange(H)[:, None] < 1960)).astype('u1')
    lab = cv2.connectedComponents(m)[1]
    m = (lab == lab[50, 2000]).astype('u1')
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m)  # holes are noise, but not the weathercock
    m[np.isin(lab, [i for i in range(1, n) if st[i][4] < 1500 and not (2400 < st[i][0] < 2560 and st[i][1] < 420)])] = 1
    sure = cv2.erode(m, np.ones((19, 19), 'u1')).astype('f4')
    sure[:1450, 2200:2700] = cv2.erode(m[:1450, 2200:2700], np.ones((51, 51), 'u1'), borderValue=1)  # the spire has a faint purple seam

    def smooth(sg):
        k = 0.25
        a, b = [cv2.GaussianBlur(cv2.resize(x, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), (0, 0), sg * k) for x in (c * sure[..., None], sure)]
        return cv2.resize(a / np.maximum(b, 1e-4)[..., None], (W, H), interpolation=cv2.INTER_CUBIC), cv2.resize(b, (W, H))

    f, w = smooth(14)
    f = np.where((w > 0.02)[..., None], f, smooth(60)[0])
    a = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), 'u1')).astype('f4'), (0, 0), 1.5)[..., None]
    return c * (1 - a) + f * a, m


def mirror(c):
    """the water as a perfect mirror: the panorama's own water, with each lamp as one small spot instead of a broken streak, and without the rail"""
    y, x = np.mgrid[Y0 : H + EXTRA, 0:W].astype('f4')
    s = c[Y0:].copy()
    spots = []

    def keep(e, over, cx, cy):
        spots.append((cx, cy, over.sum((0, 1))) if e is None else e)

    g = cv2.GaussianBlur(s, (0, 0), 3)
    for i, (mx, my, a, b) in enumerate(nums(WET)):
        ya, yb, xa, xb = max(0, my - Y0 - b), min(len(s), my - Y0 + b), mx - a, mx + a
        L, R = [cv2.GaussianBlur(q.mean(1, keepdims=True), (0, 0), 0.1, sigmaY=8) for q in (g[ya:yb, xa - 26 : xa - 4], g[ya:yb, xb + 4 : xb + 26])]
        t = np.linspace(0, 1, 2 * a)[None, :, None]
        fill = L * (1 - t) + R * t
        old = s[ya:yb, xa:xb].copy()
        ramp = lambda n, k: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / k, 0, 1)
        m = (ramp(2 * a, 14)[None] * ramp(yb - ya, 25)[:, None])[..., None]
        over = np.maximum((old - fill) * m, 0)
        s[ya:yb, xa:xb] = old * (1 - m) + fill * m
        if i == 0:  # two lamps in one streak
            spots += [(543, 2743, over[:, : 580 - xa].sum((0, 1))), (612, 2623, over[:, 580 - xa :].sum((0, 1)))]
        elif my < 3000:  # the last but one is a floating leaf
            l = over @ LUM
            spots.append(((l.sum(0) * np.arange(xa, xb)).sum() / l.sum(), (l.sum(1) * np.arange(ya, yb)).sum() / l.sum() + Y0, over.sum((0, 1))))
    rail = y > edge(x) - 42
    wet = ((y > shore[None]) & ~rail).astype('f4')
    a, b = [cv2.GaussianBlur(q, (0, 0), 3, sigmaY=1.2) for q in (s * wet[..., None], wet)]
    s = np.where((wet > 0)[..., None], a / np.maximum(b, 1e-4)[..., None], s)
    e = np.clip((np.arange(len(s)) + Y0 - 2648) / 0.4675, 0, None).astype(int)
    side = np.stack([np.median(s[i, e[i] + 50 : e[i] + 260], 0) for i in range(len(s))]).astype('f4')
    m = np.clip(cv2.GaussianBlur(rail.astype('f4'), (0, 0), 4) * 2, 0, 1)[..., None]
    s = s * (1 - m) + cv2.GaussianBlur(side[:, None], (0, 0), 0.1, sigmaY=25) * m
    for cx, cy, e in spots:
        q = np.exp(-(((x - cx) / 9) ** 2 + ((y - cy) / 7) ** 2) / 2)[..., None]
        s += (q / q.sum() * e).astype('f4')
    return s


class Waves:
    """small waves on 12.8 m of water that repeat: ripples of 17 and 42 cm and a slow heave of 1.6 m. rms: how steep they are"""

    def __init__(s, M, rms=0.017, seed=11):
        s.M = M
        s.n, s.l = 2048, 12.8
        s.rng = np.random.default_rng(seed)
        k = np.fft.fftfreq(s.n, s.l / s.n) * 2 * np.pi
        s.kx, s.ky = np.meshgrid(k, k)
        s.k = np.hypot(s.kx, s.ky)
        s.k[0, 0] = 1e-6
        s.h = s.band(0.42, 0.42, 68, 2, rms) + s.band(0.17, 0.4, 100, 1, rms * 0.55) + s.band(1.6, 0.35, 55, 4, rms * 0.45)
        s.om = np.sqrt(9.81 * s.k + 7.4e-5 * s.k**3)
        f = np.fft.fftfreq(512)
        p = np.fft.ifft2(np.fft.fft2(s.rng.normal(size=(512, 512))) * np.exp(-((np.hypot(*np.meshgrid(f, f)) * 2 * np.pi * 22) ** 2) / 2)).real
        s.calm = np.clip(1 + 0.42 * p / p.std(), 0.25, 1.9).astype('f4')  # some patches are smoother than others

    def band(s, length, width, way, narrow, rms):
        d = np.cos(np.arctan2(s.ky, s.kx) - np.radians(way))
        S = np.exp(-((np.log(s.k * length / 2 / np.pi) / width) ** 2) / 2) * np.where(d > 0, d, 0) ** narrow
        S[(s.k > 2 * np.pi / 0.035) | (s.k < 1e-3)] = 0
        h = np.sqrt(S) * (s.rng.normal(size=S.shape) + 1j * s.rng.normal(size=S.shape)) / s.k
        steep = sum((np.fft.ifft2(1j * k * h).real ** 2).mean() for k in (s.kx, s.ky))
        return h * rms / np.sqrt(steep)

    def see(s, rect, w, h, times, ssx=1, ssy=3):
        """what the water shows in this part of the master picture (x0, y0, x1, y1), averaged over the times"""
        x0, y0, x1, y1 = rect
        X, Y = np.meshgrid(
            (x0 + (np.arange(w * ssx) + 0.5) / (w * ssx) * (x1 - x0)).astype('f4'), (y0 + (np.arange(h * ssy) + 0.5) / (h * ssy) * (y1 - y0)).astype('f4')
        )
        e = np.interp(X[0], np.arange(W), shore).astype('f4')[None]
        down = np.maximum((Y - HZ) / F, 0.05)
        side = (X - W / 2) / F
        z = EYE / down
        free = np.clip(1 - (e - HZ) / F / down, 0, 1)  # close to the thing that is mirrored, a wave moves its image only a little
        wrap = dict(interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        u, v = [((q / s.l * s.n) % s.n).astype('f4') for q in (side * z, z)]
        calm = cv2.remap(s.calm, *[((q * 0.015 * 512) % 512).astype('f4') for q in (side * z + 44, z)], **wrap)
        red = (x1 - x0) / w / ssx
        M = s.M if red < 1.3 else cv2.GaussianBlur(s.M, (0, 0), red * 0.45)
        o = 0
        for t in times:
            sl = [cv2.remap(np.fft.ifft2(1j * k * s.h * np.exp(-1j * s.om * t)).real.astype('f4'), u, v, **wrap) * calm for k in (s.kx, s.ky)]
            mx = X - 2 * down * sl[0] * free * F - 0.5
            my = np.maximum(Y + 2 * (sl[1] + side * sl[0]) * free * F, e + 2) - Y0 - 0.5
            o = o + cv2.remap(M, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return np.maximum(cv2.resize(o / len(times), (w, h), interpolation=cv2.INTER_AREA), 0)


def master():
    """the place with the smoothest water, the mirror for the waves, and what is sky"""
    p = pano.load('golden_bay', '24k')
    B = [np.array(v) for v in pano.basis(YAW, 0)]
    raw = pano.view(p, B, F0, W, H + EXTRA, (0, -RISE, 1, 1 - RISE + EXTRA / H)).astype('f4')
    c = raw.copy()
    for x, y, R in nums(LAMPS):
        unray(c, x, y, R)
    c[:H], m = sky(c[:H], raw[:H])
    return c, mirror(c), m


def distances(c, m, est):
    """1/distance: water like the thing it mirrors, the rest from the estimate, set by known distances (x, y, metres)"""
    known = '4000,2560,24 5000,2600,20 2400,2400,39 1000,2430,45 4200,1900,55 3400,2100,75 1150,1950,80 2550,1500,240 2000,1700,240'
    w, h = W // 4, H // 4
    d = est(pano.tone(cv2.resize(c[:H], (w, h), interpolation=cv2.INTER_AREA), 1.6))
    P = nums(known)
    a = np.array([np.median(d[y // 4 - 4 : y // 4 + 5, x // 4 - 4 : x // 4 + 5]) for x, y, z in P])
    b = np.array([1 / z for x, y, z in P])
    o = np.argsort(a)
    print('  known', [(round(float(a[i]), 2), P[i][2]) for i in o])
    q = np.interp(d, a[o], np.maximum.accumulate(b[o]))
    q[: 1850 // 4, 1620 // 4 : 2660 // 4] = 1 / 240  # the church
    q = np.where(cv2.resize(m, (w, h), interpolation=cv2.INTER_NEAREST) > 0, 1e-5, q).astype('f4')
    y, x = np.mgrid[0:h, 0:w].astype('f4')
    e = np.interp(np.arange(w) * 4, np.arange(W), shore)[None] / 4
    r = np.full_like(q, 0.02)
    for _ in range(6):  # the mirror image of a thing at distance z is lower than the thing by twice the eye height
        up = 2 * HZ / 4 - y + 2 * EYE * r * F / 4
        r = cv2.remap(q, x, np.clip(up, 0, e - 2).astype('f4'), cv2.INTER_LINEAR)
    q = np.where(y > e, r, q)
    return cv2.GaussianBlur(q, (0, 0), 0.7)


def rail(c):
    """the wooden rail in front, cut out: colour, cover, 1/distance"""
    y, x = np.mgrid[0:H, 0:W].astype('f4')
    lum = cv2.GaussianBlur(c[:H], (0, 0), 1.2)
    red = lum[..., 0] / np.maximum(lum[..., 2], 1e-4)  # warm wood against blue water
    e = np.full(W, np.nan)
    for i in range(125, 1960):
        a = int(edge(i)) - 14
        t = red[a : a + 28, i]
        if len(t) == 28:
            e[i] = a + int(np.argmax(np.diff(t[::1], prepend=t[0]) * (t > 0)))
    ok = np.isfinite(e)
    k = np.convolve(np.pad(e[ok] - edge(np.arange(W)[ok]), 80, mode='edge'), np.ones(161) / 161, 'valid')
    fix = np.interp(np.arange(W), np.arange(W)[ok], k)
    top = edge(np.arange(W)) + fix
    a = np.clip((y - top[None] - 1) / 2.0, 0, 1)
    down = np.maximum((y - HZ) / F, 1e-3)
    side = (x - W / 2) / F
    # the near edge of its upper side, and the upright front below it
    P, Q = [np.array([(px - W / 2) / F, 1]) * TOP / ((py - HZ) / F) for px, py in ((0, 2905), (1000, 3560))]
    d = Q - P
    t = (P[0] - side * P[1]) / (side * d[1] - d[0])
    front = P[1] + t * d[1]
    z = np.maximum(TOP / down, np.where(y > 2905 + 0.655 * x, front, 0))
    A, B = [np.array([(px - W / 2) / F, 1]) * TOP / ((edge(px) - HZ) / F) for px in (0, 1960)]
    n = np.array([-d[1], d[0]]) / np.hypot(*d)
    print('  rail', z[a > 0.5].min().round(2), 'to', z[a > 0.5].max().round(2), 'm away, wide', abs((A - P) @ n).round(3), abs((B - P) @ n).round(3))
    return c[:H] * a[..., None], a.astype('f4'), (1 / np.minimum(z, 20)).astype('f4')


def cut(x, t, w, h):
    """the part of a master picture that a tile (middle x, middle y, zoom) shows"""
    k = x.shape[1] / W
    a, b = 1 / t[2] * W * k, 1 / t[2] * H * k
    M = np.array([[w / a, 0, (0.5 - t[0] * W * k / a) * w], [0, h / b, (0.5 - t[1] * H * k / b) * h]])
    r = a / w
    x = cv2.GaussianBlur(x, (0, 0), r * 0.42) if r > 1.2 else x
    M[:, 2] += (M[:, 0] + M[:, 1]) * 0.5 - 0.5
    return cv2.warpAffine(x.astype('f4'), M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def lights(c, q):
    """the lamps for the star rays: place, 1/distance, light. The picture itself cannot hold how much brighter than a window a lamp is"""
    o = []
    for x, y, R in nums(LAMPS):
        s = c[y - 30 : y + 30, x - 30 : x + 30]
        l = s @ LUM
        w = l > l.max() * 0.3
        v, u = np.mgrid[-30:30, -30:30]
        o.append([(x + u[w].mean()) / W, (y + v[w].mean()) / H, float(np.median(q[y // 4 - 2 : y // 4 + 3, x // 4 - 2 : x // 4 + 3])), *s[l > l.max() * 0.02].sum(0)])
    return np.array(o)


BG = [(0.5, 0.5, 1, 3240), (0.455, 0.42, 2.8, 1620), (0.8, 0.66, 2.6, 1620)]
WATER = [(0.5, 0.5, 1, 2700)]
RAIL = [(0.5, 0.5, 1, 1620), (0.19, 0.853, 3.4, 1620)]


def place(folder, est):
    """writes the place and the water: bg_*.npz, water_0.npz (every ripple), waterb_0.npz (a third of a second)"""
    c, M, m = master()
    c0 = c[:H]
    w = Waves(M)
    y, x = np.mgrid[0:H, 0:W].astype('f4')
    wet = np.clip((y - shore[None]) / 3, 0, 1) * np.clip((edge(x) - y) / 2 + 4, 0, 1)
    q = distances(c, m, est)
    np.save(folder + 'lights.npy', lights(c, q))
    box = (0, 2400, W, H)
    long_ = cv2.resize(w.see(box, W // 2, 600, np.arange(64) * 0.63 + 3, 1, 2), (W, 1200), interpolation=cv2.INTER_CUBIC)
    c = c[:H].copy()
    full = np.clip((y - shore[None]) / 3, 0, 1)[2400:, :, None]  # also behind the rail
    c[2400:] = c[2400:] * (1 - full) + long_ * full
    np.savez(folder + 'rail.npz', **dict(zip('caq', rail(c0))))
    for k, (u, v, z, n) in enumerate(BG):
        np.savez(f'{folder}bg_{k}.npz', c=np.maximum(cut(c, (u, v, z), n, n * 2 // 3), 0), q=np.maximum(cut(q, (u, v, z), n, n * 2 // 3), 1e-5), t=np.array((u, v, z)))
    for name, times in (('water', [0.0]), ('waterb', np.linspace(0, 0.33, 12))):
        for k, (u, v, z, n) in enumerate(WATER):
            h = n * 2 // 3
            y0 = (v - 0.5 / z) * H
            top = max(0, int((2400 - y0) / H * z * h))
            o = np.zeros((h, n, 3), 'f4')
            o[top:] = w.see(((u - 0.5 / z) * W, y0 + top / h * H / z, (u + 0.5 / z) * W, y0 + H / z), n, h - top, times, 2 if len(times) == 1 else 1, 4)
            a = cut(wet, (u, v, z), n, h)
            np.savez(f'{folder}{name}_{k}.npz', c=o * a[..., None], a=a, q=np.maximum(cut(q, (u, v, z), n, h), 1e-5), t=np.array((u, v, z)))


def join(folder, load):
    """puts the binoculars and their shadow on the rail: rail_*.npz"""
    r = np.load(folder + 'rail.npz')
    c, a, q = [r[k].astype('f4') for k in 'caq']
    for k, (u, v, z, n) in enumerate(RAIL):
        h = n * 2 // 3
        C, A, Q_ = [cut(x, (u, v, z), n, h) for x in (c, a, q)]
        g, b, d = load(f'{folder}glass_{k}.exr')
        if g.shape[1] != n:
            g, b, d = [cv2.resize(x, (n, h), interpolation=cv2.INTER_NEAREST if x is d else cv2.INTER_LINEAR) for x in (g, b, d)]
        thing = (b > 0.5) & (d < 1e3)
        C = g + (1 - b[..., None]) * C
        A = b + (1 - b) * A
        Q_ = np.where(thing, 1 / np.maximum(d, 1e-3), Q_)
        np.savez(f'{folder}rail_{k}.npz', c=np.maximum(C, 0), a=np.clip(A, 0, 1), q=Q_, t=np.array((u, v, z)))
