"""People who do not exist. An image model draws them into a view of the real place, so that they stand in its light. This file cuts them out again, takes the tone curve back and gives every pixel its distance.
What the model was asked is in people.json, and people-draw.py asks it. The place itself stays the panorama: only the person is taken from the drawn picture."""

import os

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

import depth
import pano

S = os.environ.get('TRAINER_RENDER', os.path.abspath('render-work'))
DRAWN = S + '/people/'
NOT_CUT = ('vera-hands',)  # without a head in the picture, BiRefNet does not know what to look for
_cutter = None


def picture(name):
    return np.asarray(Image.open(f'{DRAWN}{name}.png').convert('RGB'))


def light(rgb):
    """back from display to light: the reverse of pano.tone with gain 1"""
    x = np.linspace(0, 60, 60001)
    y = np.clip(x * 1.25 * (1 + x * 1.25 / 7) / (1 + x * 1.25), 0, 1) ** (1 / 2.2)
    n = int(np.argmax(y >= 1)) + 1
    return np.interp(np.arange(256) / 255, y[:n], x[:n]).astype('f4')[rgb]


def cut(name):
    """how much of each pixel belongs to the person, with BiRefNet. It takes a minute and 8 GB, so the answer is kept"""
    global _cutter
    rgb, kept = picture(name), f'{DRAWN}cut/{name}.npy'
    if os.path.exists(kept) and os.path.getmtime(kept) > os.path.getmtime(f'{DRAWN}{name}.png'):
        return np.load(kept)
    if _cutter is None:
        o = ort.SessionOptions()
        o.enable_cpu_mem_arena = o.enable_mem_pattern = False  # or it keeps 10 GB
        _cutter = ort.InferenceSession(S + '/biref/onnx/model.onnx', o)
    x = cv2.resize(rgb, (1024, 1024), interpolation=cv2.INTER_AREA).astype('f4') / 255
    x = (x - np.array([0.485, 0.456, 0.406], 'f4')) / np.array([0.229, 0.224, 0.225], 'f4')
    a = _cutter.run(None, {_cutter.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0].squeeze()
    if a.min() < 0 or a.max() > 1:
        a = 1 / (1 + np.exp(-a))
    a = np.clip(cv2.resize(a, rgb.shape[1::-1], interpolation=cv2.INTER_CUBIC), 0, 1)
    a = np.clip((a - 0.04) / 0.92, 0, 1).astype('f4')
    os.makedirs(DRAWN + 'cut', exist_ok=True)
    np.save(kept, a)
    return a


def pure(c, a, r):
    """the colour of the person alone where hair mixes with the wall behind: both sides are estimated from their neighbours"""
    b = lambda x: cv2.blur(x, (r, r))
    w = a[..., None]
    F = b(c * w) / (b(a)[..., None] + 1e-5)
    B = b(c * (1 - w)) / (b(1 - a)[..., None] + 1e-5)
    return np.maximum(F + w * (c - w * F - (1 - w) * B), 0)


def fit(x, y):
    """the straight line through most of the pairs"""
    for _ in range(8):
        A = np.polyfit(x, y, 1)
        e = np.abs(np.polyval(A, x) - y)
        g = e <= np.percentile(e, 80)
        x, y = x[g], y[g]
    return A


def part(im, t, w, h):
    """what tile t shows of the whole picture"""
    H, W = im.shape[:2]
    x, y, z = t
    M = np.array([[W / z / w, 0, (x - 0.5 / z) * W], [0, H / z / h, (y - 0.5 / z) * H]], 'f4')
    return cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)


def finer(im, t, close):
    """the picture of tile t twice as large, with the fine structure of closer pictures [(picture, its tile)] added where they are"""
    h, w = im.shape[:2]
    out = cv2.resize(im.astype('f4'), (2 * w, 2 * h), interpolation=cv2.INTER_CUBIC)
    for c, (x, y, z) in close:
        n, m = [2 * round(v * t[2] / z / 2) for v in (w, h)]
        i, j = 2 * round(((x - 0.5 / z - t[0]) * t[2] + 0.5) * w), 2 * round(((y - 0.5 / z - t[1]) * t[2] + 0.5) * h)
        c = cv2.resize(c.astype('f4'), (2 * n, 2 * m), interpolation=cv2.INTER_AREA)
        fine = c - cv2.resize(cv2.resize(c, (n, m), interpolation=cv2.INTER_AREA), (2 * n, 2 * m), interpolation=cv2.INTER_CUBIC)
        e = [np.clip(np.minimum(np.arange(v), np.arange(v)[::-1]) / 40, 0, 1) for v in (2 * n, 2 * m)]
        soft = (e[1][:, None] * e[0][None]).astype('f4')
        out[j : j + 2 * m, i : i + 2 * n] += fine * (soft[..., None] if c.ndim == 3 else soft)
    return out


def layer(folder, name, tiles, place, near, eye, body=0.16, shade=None, close=()):
    """write one pose as a layer. tiles: [(picture, (x, y, zoom))], the widest first. place: the view of the place without the person, in light, and 1 / its distance.
    near: distance of the face, eye: where it is in the whole picture. body: how far, in m, a person reaches from front to back.
    shade: gives the shadow that this outline throws on the place, for the same tile. close: [(picture, tile)], which give the whole picture its fine structure. A tile that names the whole picture again is a part of it"""
    c0, q0 = place
    whole = None
    for k, (n, t) in enumerate(tiles):
        if k == 0:
            t0 = t
        u = ((t[0] - t0[0]) * t0[2] + 0.5, (t[1] - t0[1]) * t0[2] + 0.5, t[2] / t0[2])  # the tile as a part of the first one
        if k == 0:
            rgb = np.clip(finer(picture(n), t, [(picture(m), u) for m, u in close]) + 0.5, 0, 255).astype('u1')
            a = np.clip(finer(cut(n), t, [(cut(m), u) for m, u in close if m not in NOT_CUT]), 0, 1)
            full = rgb, a
        elif n == tiles[0][0]:
            w = 1700
            rgb, a = [part(v, u, w, round(w / 1.5)) for v in full]
        else:
            rgb, a = picture(n), cut(n)
        h, w = rgb.shape[:2]
        c = light(rgb)
        there = part(c0, t, w, h)
        out = cv2.erode((a < 0.01).astype('u1'), np.ones((51, 51))) > 0
        if whole is None:
            gain = float(np.median(there[out].mean(-1) / np.maximum(c[out].mean(-1), 1e-3)))
            whole = c * gain, None
        else:  # the close picture gets the brightness and colour that the person has in the whole one
            wide = part(whole[0], u, w, h)
            m = cv2.erode((a > 0.99).astype('u1'), np.ones((15, 15))) > 0
            gain = np.median(wide[m], 0) / np.maximum(np.median(c[m], 0), 1e-3)
        c = pure(c * gain, a, int(w / 40) | 1)
        d = depth.est(rgb, 770)
        if k == 0:
            q = np.polyval(fit(d[out][::29].astype('f8'), part(q0, t, w, h)[out][::29].astype('f8')), d)
        else:
            q = np.polyval(fit(d[a > 0.95][::29].astype('f8'), part(whole[1], u, w, h)[a > 0.95][::29].astype('f8')), d)
        if k == 0:  # distances from one picture are only relative. The face gets its true one, and the body the thickness of a body
            x, y = int(((eye[0] - t[0]) * t[2] + 0.5) * w), int(((eye[1] - t[1]) * t[2] + 0.5) * h)
            z = 1 / np.maximum(q, 1e-3)
            face = float(np.median(z[y - 5 : y + 6, x - 5 : x + 6]))
            s = z[a > 0.95]
            z = near + np.clip((z - face) * body * 2 / max(np.ptp(np.percentile(s, [4, 96])), 1e-3), -0.45, 0.3)
            q = 1 / z
            whole = whole[0], q.astype('f4')
        print(folder, name, k, 'gain', gain, 'z', [round(float(v), 3) for v in np.percentile(1 / q[a > 0.95], [2, 50, 98])])
        c = c * a[..., None]
        if shade:
            q = np.where(a > 0.3, q, part(q0, t, w, h))
            a = a + (1 - a) * shade(a, t)
        os.makedirs(f'{S}/rs/{folder}', exist_ok=True)
        np.savez(f'{S}/rs/{folder}/{name}_{k}.npz', c=c.astype('f4'), a=a.astype('f4'), q=q.astype('f4'), t=np.array(t, 'f8'))
