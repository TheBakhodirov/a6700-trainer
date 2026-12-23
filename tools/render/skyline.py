"""Cuts a night panorama along the horizon: the sky with its stars, and the land in front. So the stars can move and the land stays."""

import numpy as np
import cv2
from pictures import enc, lum, K, LK


def spread(c, m, s):
    """the colours of the part m, softened and carried on beyond its edge"""
    k = max(1, int(s // 4))  # a wide blur needs no fine picture
    h, w = m.shape
    small = lambda x: cv2.resize(x, (w // k, h // k), interpolation=cv2.INTER_AREA) if k > 1 else x
    c = cv2.GaussianBlur(small((c * m[..., None]).astype('f4')), (0, 0), s / k)
    c = c / np.maximum(cv2.GaussianBlur(small(m), (0, 0), s / k), 1e-6)[..., None]
    return cv2.resize(c, (w, h), interpolation=cv2.INTER_LINEAR) if k > 1 else c


def fill(c, m):
    """replaces everything outside m, first from nearby, then from further away"""
    o = np.zeros_like(c)
    done = np.zeros(m.shape, 'f4')
    for s in (3, 10, 40, 160, 640):
        w = np.clip(spread(m[..., None] * [1, 1, 1], np.ones_like(m), s)[..., 0] * 8, 0, 1) * (1 - done)
        o += spread(c, m, s) * w[..., None]
        done += w
    return o / np.maximum(done, 1e-4)[..., None]


def heal(c, lines, w):
    """takes satellites and meteors out of the sky: lines are (x0, y0, x1, y1) in pixels, w their width"""
    m = np.zeros(c.shape[:2], 'u1')
    for l in lines:
        cv2.line(m, tuple(int(x) for x in l[:2]), tuple(int(x) for x in l[2:]), 1, w)
    if not m.any():
        return c
    m = cv2.GaussianBlur(m.astype('f4'), (0, 0), 1.5)
    calm = cv2.medianBlur(c.astype('f4'), 5)
    clear = (cv2.dilate((m > 0.01).astype('u1'), np.ones((5, 5))) < 1).astype('f4')
    m = np.clip(m * 2, 0, 1)[..., None]
    return c * (1 - m) + spread(calm, clear, w) * m


def calm_sky(c, t):
    """takes the noise out of the dark between the stars: what is less than t stops brighter goes, and so do black specks"""
    L = np.log2(np.maximum(lum(c), 1e-3))
    base = cv2.GaussianBlur(cv2.medianBlur(L.astype('f4'), 5), (0, 0), 2)
    d = L - base
    k = np.exp2(base + np.maximum(d - t, 0) - L)[..., None]
    grey = lum(c)[..., None]
    tint = cv2.GaussianBlur(cv2.medianBlur((c / np.maximum(grey, 1e-3)).astype('f4'), 5), (0, 0), 2)
    star = np.clip(d / t - 1, 0, 1)[..., None]
    return (k * (c * star + grey * tint * (1 - star))).astype('f4')


def cut(c, edge=0.21):
    """c: the view. edge: the brightness between the darkest sky and the brightest land beside it.
    Returns the sky, filled up behind the land, the land without its noise, and how much of each pixel is land."""
    L = cv2.medianBlur(lum(c).astype('f4'), 5)
    n, lab = cv2.connectedComponents((L > edge).astype('u1'))
    sky = lab == np.bincount(lab[: len(L) // 3].ravel()).argmax()
    n, lab, st, _ = cv2.connectedComponentsWithStats((~sky).astype('u1'))  # dark specks between the stars are sky
    sky |= st[lab, cv2.CC_STAT_AREA] < 40
    a = cv2.GaussianBlur((~sky).astype('f4'), (0, 0), 0.9)
    one = np.ones((3, 3))
    sure = cv2.erode(sky.astype('u1'), one, iterations=5).astype('f4')
    land = cv2.erode((~sky).astype('u1'), one, iterations=2).astype('f4')
    e = (enc(c) * 255 + 0.5).astype('u1')
    e = cv2.fastNlMeansDenoisingColored(e, None, 7, 10, 5, 15).astype('f4') / 255
    calm = (np.exp2(e * LK) - 1) / K
    return (
        np.where(sure[..., None] > 0, c, fill(cv2.medianBlur(c.astype('f4'), 5), sure)).astype('f4'),
        np.where(land[..., None] > 0, calm, fill(calm.astype('f4'), land)).astype('f4'),
        a,
    )
