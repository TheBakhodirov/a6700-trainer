"""Reading renders and writing pictures: the tone curve, WebP, filling the borders of cut-out things."""

import OpenEXR
import numpy as np
import io
import base64
import sys
import json
import glob
import os
from PIL import Image, ImageFilter

K = 60.0
M = 32.0
LK = np.log2(1 + K * M)


def load(f):
    e = OpenEXR.File(f)
    ch = {}
    for p in e.parts:
        for k, v in p.channels.items():
            ch[k] = v.pixels.astype('f4')
    c = [v for k, v in ch.items() if 'Combined' in k or k in ('RGBA', 'RGB')][0]
    z = [v for k, v in ch.items() if 'Depth' in k or k.endswith('Z')]
    a = c[..., 3] if c.shape[2] == 4 else np.ones(c.shape[:2], 'f4')
    z = z[0] if z else None
    if z is not None and z.ndim == 3:
        z = z[..., 0]
    return c[..., :3], np.clip(a, 0, 1), z


def webp(im, q=80, **k):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, method=6, **k)
    return b.getvalue()


uri = lambda b, t='webp': 'data:image/%s;base64,' % t + base64.b64encode(b).decode()


def dilate(c, a, n=7, t=0.02):
    """spread the colours of the solid parts (alpha above t) outwards, so that soft edges never pick up black"""
    c = c.copy()
    w = (a > t).astype('f4')
    c = np.where(a[..., None] > t, c / np.maximum(a, 0.02)[..., None], 0)
    cur = c * w[..., None]
    cw = w
    pyr = [(cur, cw)]
    from PIL import Image as I

    H, W = a.shape
    out = c.copy()
    for k in range(1, n):
        s = 2**k
        h, wi = max(1, H // s), max(1, W // s)
        rs = lambda x: np.asarray(I.fromarray(x).resize((wi, h), I.BOX))
        up = lambda x: np.asarray(I.fromarray(x).resize((W, H), I.BILINEAR))
        lw = rs(w)
        lc = np.stack([rs(cur[..., i]) for i in range(3)], -1)
        uw = up(lw)
        uc = np.stack([up(lc[..., i]) for i in range(3)], -1)
        fill = (w < 0.5) & (uw > 1e-3) & (out.sum(-1) == 0)
        out[fill] = (uc / np.maximum(uw, 1e-3)[..., None])[fill]
    return out


def enc(c):
    return np.clip(np.log2(1 + K * np.clip(c, 0, M)) / LK, 0, 1)


def dec(e):
    """the way back from enc()"""
    return (np.exp2(e * LK) - 1) / K


def lum(c):
    return c @ np.array([0.2126, 0.7152, 0.0722], 'f4')


def tone(x):
    x = np.maximum(x, 0) * 1.25
    y = x * (1 + x / 7.0) / (1 + x)
    y = np.clip(y, 0, 1)
    return y


def srgb(c):
    y = tone(c)
    return np.clip(y, 0, 1) ** (1 / 2.2)


def box3(x, r):
    x = x.astype('f8')
    for _ in range(3):
        for ax in (0, 1):
            p = np.concatenate([np.repeat(x.take([0], ax), r + 1, ax), x, np.repeat(x.take([-1], ax), r, ax)], ax).cumsum(ax)
            n = x.shape[ax]
            k = 2 * r + 1
            x = (p.take(range(k, n + k), ax) - p.take(range(0, n), ax)) / k
    return x
