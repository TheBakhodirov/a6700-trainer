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


def finer(name, t, close):
    """a whole picture twice as large and its cut, with the lines and edges of closer pictures [(picture, its tile)] where they are"""
    rgb, a = picture(name), cut(name)
    h, w = rgb.shape[:2]
    rgb, a = [cv2.resize(v.astype('f4'), (2 * w, 2 * h), interpolation=cv2.INTER_CUBIC) for v in (rgb, a)]
    body = cv2.erode(a, np.ones((9, 9)))
    wide = lambda v: cv2.GaussianBlur(v, (0, 0), 16)
    for near, (x, y, z) in close:
        n, m = [2 * round(v * t[2] / z / 2) for v in (w, h)]
        i, j = 2 * round(((x - 0.5 / z - t[0]) * t[2] + 0.5) * w), 2 * round(((y - 0.5 / z - t[1]) * t[2] + 0.5) * h)
        there = np.s_[j : j + 2 * m, i : i + 2 * n]
        c = cv2.resize(picture(near), (2 * n, 2 * m), interpolation=cv2.INTER_AREA)
        # the model moves things by a few pixels when it draws them again. Move them back
        grey = [cv2.GaussianBlur(cv2.cvtColor(v, cv2.COLOR_RGB2GRAY), (0, 0), 2) for v in (np.clip(rgb[there], 0, 255).astype('u1'), c)]
        flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(*grey, None)
        flow = cv2.GaussianBlur(np.dstack([cv2.medianBlur(flow[..., k], 5) for k in (0, 1)]), (0, 0), 9)
        X, Y = np.meshgrid(np.arange(2 * n, dtype='f4'), np.arange(2 * m, dtype='f4'))
        back = lambda v: cv2.remap(v.astype('f4'), X + flow[..., 0], Y + flow[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        e = [np.clip(np.minimum(np.arange(v), np.arange(v)[::-1]) / 40, 0, 1) for v in (2 * n, 2 * m)]
        soft = (e[1][:, None] * e[0][None]).astype('f4')
        c = back(c)
        rgb[there] += (c - rgb[there] - wide(c) + wide(rgb[there])) * soft[..., None]  # in the colours of the whole one
        if near not in NOT_CUT:
            a[there] += (back(cv2.resize(cut(near), (2 * n, 2 * m), interpolation=cv2.INTER_AREA)) - a[there]) * soft
    return np.clip(rgb + 0.5, 0, 255).astype('u1'), np.clip(np.maximum(a, body), 0, 1)  # close up, the stand of a microphone may count as something else


def layer(folder, name, tiles, place, near, eye, body=0.16, shade=None, close=(), gain=None):
    """write one pose as a layer. tiles: [(picture, (x, y, zoom))], the widest first. place: the view of the place without the person, in light, and 1 / its distance.
    near: distance of the face, eye: where it is in the whole picture. body: how far, in m, a person reaches from front to back.
    shade: gives the shadow that this outline throws on the place, for the same tile. close: [(picture, tile)], which give the whole picture its fine structure. A tile that names the whole picture again is a part of it.
    gain: from the light in the drawn picture to that of the place. Without it, the place around the person tells"""
    c0, q0 = place
    whole = None
    for k, (n, t) in enumerate(tiles):
        if k == 0:
            t0 = t
        u = ((t[0] - t0[0]) * t0[2] + 0.5, (t[1] - t0[1]) * t0[2] + 0.5, t[2] / t0[2])  # the tile as a part of the first one
        if k == 0:
            rgb, a = finer(n, t, close)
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
            gain = gain or float(np.median(there[out].mean(-1) / np.maximum(c[out].mean(-1), 1e-3)))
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
