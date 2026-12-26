"""Shadows of a thing that is only a picture. Its parts are rebuilt as rods and discs in metres, and for every point of the place this file counts how much of a lamp they hide.
A rod is ('rod', from, to, radius), a disc lies flat: ('disc', middle, radius). A lamp is a point and its size: the larger it is, the softer the shadow."""

import numpy as np

SPOTS = ((0, 0, 0), (1, 0, 0.5), (-1, 0, -0.5), (0, 1, -0.5), (0, -1, 0.5), (0.5, 0.5, 1), (-0.5, -0.5, -1))  # the lamp in seven points


def rod(p, way, a, b, r):
    """1 where the straight way from the point p to the lamp meets the rod"""
    d = np.asarray(b, 'f4') - np.asarray(a, 'f4')
    w = p - np.asarray(a, 'f4')
    A, B, C = (way * way).sum(-1), way @ d, float(d @ d)
    D, E = (way * w).sum(-1), w @ d
    s = np.clip((B * E - C * D) / np.maximum(A * C - B * B, 1e-9), 0, 1)
    t = np.clip((B * s + E) / C, 0, 1)
    s = np.clip((B * t - D) / A, 0, 1)
    off = np.sqrt(((w + way * s[..., None] - d * t[..., None]) ** 2).sum(-1))
    return np.clip((r - off) / (r * 0.5) + 0.5, 0, 1)


def disc(p, way, m, r):
    k = (m[2] - p[..., 2]) / np.where(np.abs(way[..., 2]) < 1e-4, 1e-4, way[..., 2])
    off = np.hypot(p[..., 0] + k * way[..., 0] - m[0], p[..., 1] + k * way[..., 1] - m[1])
    return np.clip((r - off) / (r * 0.06) + 0.5, 0, 1) * ((k > 0.002) & (k < 1))


def reach(p, lamp, size, parts):
    """how much of the lamp's light comes to each point of p (n, 3): 1 all, 0 nothing"""
    p = p.astype('f4')
    total = np.zeros(len(p), 'f4')
    for spot in SPOTS:
        way = np.asarray(lamp, 'f4') + np.asarray(spot, 'f4') * np.asarray(size, 'f4') - p
        free = np.ones(len(p), 'f4')
        for kind, *q in parts:
            free *= 1 - (rod if kind == 'rod' else disc)(p, way, *q)
        total += free
    return total / len(SPOTS)


def near(p, parts):
    """the dark line where feet touch the ground: 1 at the foot, nothing 10 cm away"""
    dark = np.zeros(len(p), 'f4')
    for _, a, _, r in parts:
        off = np.sqrt(((p - np.asarray(a, 'f4')) ** 2).sum(-1))
        dark = np.maximum(dark, np.exp(-np.maximum(off - r, 0) / 0.035))
    return dark
