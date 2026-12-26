"""People who do not exist, and Tibu in his living room and the table in the night street. An image model draws them into a view of the real place, so that they stand in its light. This file cuts them out again, takes the tone curve back and gives every pixel its distance.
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
ANY = ('cafe', 'tibu')  # names that begin like this show no person. The general BiRefNet cuts them out, not the one for portraits
ONLY = {'tibu-ball': (0.03, 0.6, 0.35, 0.98)}  # left, top, right, bottom: where to look for a small thing beside a large one
_cutter = {}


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
    rgb, kept = picture(name), f'{DRAWN}cut/{name}.npy'
    if os.path.exists(kept) and os.path.getmtime(kept) > os.path.getmtime(f'{DRAWN}{name}.png'):
        return np.load(kept)
    kind = 'biref-any' if name.startswith(ANY) else 'biref'
    if kind not in _cutter:
        _cutter.clear()
        o = ort.SessionOptions()
        o.enable_cpu_mem_arena = o.enable_mem_pattern = False  # or it keeps 10 GB
        _cutter[kind] = ort.InferenceSession(f'{S}/{kind}/onnx/model.onnx', o)
    h, w = rgb.shape[:2]
    l, t, r, b = [round(v * n) for v, n in zip(ONLY.get(name, (0, 0, 1, 1)), (w, h, w, h))]
    x = cv2.resize(rgb[t:b, l:r], (1024, 1024), interpolation=cv2.INTER_AREA).astype('f4') / 255
    x = (x - np.array([0.485, 0.456, 0.406], 'f4')) / np.array([0.229, 0.224, 0.225], 'f4')
    a = _cutter[kind].run(None, {_cutter[kind].get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0].squeeze()
    if a.min() < 0 or a.max() > 1:
        a = 1 / (1 + np.exp(-a))
    a = np.clip(cv2.resize(a, (r - l, b - t), interpolation=cv2.INTER_CUBIC), 0, 1)
    a = np.pad(np.clip((a - 0.04) / 0.92, 0, 1), ((t, h - b), (l, w - r))).astype('f4')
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


def lit(name, place, soft=8):
    """what the drawn thing does to the light of the place: for every pixel of the place how many times as bright it is, for red, green and blue. More than 1 beside a lamp, less in a shadow.
    Only the light is taken from the drawn picture. The place keeps its own fine structure"""
    c, a = light(picture(name)), cut(name)
    h, w = a.shape
    p = cv2.resize(place, (w, h), interpolation=cv2.INTER_AREA)
    clean = cv2.erode((a < 0.01).astype('f4'), np.ones((5, 5)))
    # what is too bright or too dark in one of the two tells nothing
    clean *= ((c.max(-1) < 1.5) & (p.max(-1) < 1.5) & (p.min(-1) > 0.002)).astype('f4')
    b = lambda v, s: cv2.GaussianBlur(v * (clean if v.ndim == 2 else clean[..., None]), (0, 0), s)
    k = cv2.GaussianBlur(clean, (0, 0), soft)[..., None]
    near, wide = [b(c, s) / np.maximum(b(p, s), 1e-4) for s in (soft, soft * 5)]
    k = np.clip(k * 3, 0, 1)
    return near * k + wide * (1 - k), a


def put(at, to, size):
    """the tile that a drawn picture fills when it becomes smaller (size below 1), so that its point at comes to the point to of the place"""
    return tuple(b + (0.5 - a) * size for a, b in zip(at, to)) + (1 / size,)


def shadow(name, place, whole, reach=0.12, most=0.75):
    """the shadow that the model drew under an animal or a thing, as shade for layer(). It moves and shrinks with the thing. reach: how far from it, as a part of the picture's width. most: how dark it may be, and 0 leaves only the line where it touches the floor"""
    l, a = lit(name, place)
    h, w = a.shape
    l = cv2.GaussianBlur(l.mean(-1), (0, 0), 3)
    far = cv2.distanceTransform((a < 0.5).astype('u1'), cv2.DIST_L2, 5) / w
    level = np.median(l[(far > reach) & (far < reach * 2) & (np.arange(h)[:, None] > h * 0.6)])
    s = np.clip(1 - l / level - 0.04, 0, most) * np.clip(1.5 - 1.5 * far / reach, 0, 1)
    s = (s * np.clip((np.arange(h)[:, None] / h - 0.6) / 0.1, 0, 1)).astype('f4')  # it lies on the floor, not on the wall
    for k in range(1, 16):  # and a narrow dark line where it touches the floor, which the drawn picture has only under the thing itself
        s[k:] = np.maximum(s[k:], a[:-k] * 0.6 * np.exp(-k / 5) * (np.arange(k, h)[:, None] > h * 0.75))
    s = cv2.GaussianBlur(s, (0, 0), 1.5)
    s *= np.clip((np.minimum(np.arange(w), np.arange(w)[::-1])[None] - 2) / (w * 0.05), 0, 1) * np.clip((h - 3 - np.arange(h)[:, None]) / (h * 0.04), 0, 1)  # nothing at the border
    s = s.astype('f4')

    def shade(a, t):
        u = ((t[0] - whole[0]) * whole[2] + 0.5, (t[1] - whole[1]) * whole[2] + 0.5, t[2] / whole[2])
        return part(s, u, *a.shape[::-1])

    return shade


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


def layer(folder, name, tiles, place, near, eye, body=0.16, shade=None, close=(), gain=None, shine=1, alike=0, grow=1):
    """write one pose as a layer. tiles: [(picture, (x, y, zoom))], the widest first. place: the view of the place without the person, in light, and 1 / its distance.
    near: distance of the face, eye: where it is in the whole picture. body: how far, in m, a person reaches from front to back.
    shade: gives the shadow that this outline throws on the place, for the same tile. close: [(picture, tile)], which give the whole picture its fine structure. A tile that names the whole picture again is a part of it.
    gain: from the light in the drawn picture to that of the place. Without it, the place around the person tells. shine: how many times as bright a flame is that is plain white in the drawn picture.
    alike: the model likes to give a close picture more contrast. With a number of pixels, light and colour of areas larger than that come from the whole picture.
    grow: a close tile becomes larger by this factor, downwards and to both sides, and what is new in it comes from the whole picture. A long lens needs a tile that holds more than the face"""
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
        if shine > 1:
            c = c * (1 + (shine - 1) * np.clip((c.min(-1) - 0.5) / 0.8, 0, 1))[..., None]
        there = part(c0, t, w, h)
        out = cv2.erode((a < 0.01).astype('u1'), np.ones((51, 51))) > 0
        if whole is None:
            gain = gain or float(np.median(there[out].mean(-1) / np.maximum(c[out].mean(-1), 1e-3)))
            whole = c * gain, None
        else:  # the close picture gets the brightness and colour that the person has in the whole one
            wide = part(whole[0], u, w, h)
            m = cv2.erode((a > 0.99).astype('u1'), np.ones((15, 15))) > 0
            gain = np.median(wide[m], 0) / np.maximum(np.median(c[m], 0), 1e-3)
            if alike:
                soft = lambda v: cv2.GaussianBlur(v * (a > 0.95).astype('f4')[..., None], (0, 0), alike)
                more = np.clip(soft(wide) / np.maximum(soft(c * gain), 1e-4), 0.3, 4)
                body = cv2.GaussianBlur((a > 0.95).astype('f4'), (0, 0), alike)[..., None]
                c = c * (1 + (more - 1) * np.clip(body * 4, 0, 1))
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
        if k == 0:
            kept = c, a, q
        elif grow > 1:
            W, H, x = round(w * grow), round(h * grow), round(w * (grow - 1) / 2)
            t = (t[0] + ((W / 2 - x) / w - 0.5) / t[2], t[1] + (H / h - 1) / 2 / t[2], t[2] * w / W)
            u = ((t[0] - t0[0]) * t0[2] + 0.5, (t[1] - t0[1]) * t0[2] + 0.5, t[2] / t0[2])
            soft = lambda n, far: np.clip((np.arange(n) - 2) / far, 0, 1)
            k_ = np.minimum(soft(h, 40), soft(h, 120)[::-1])[:, None] * np.minimum(soft(w, 40), soft(w, 40)[::-1])[None]
            k_ = np.pad(k_ * k_ * (3 - 2 * k_), ((0, H - h), (x, W - w - x))).astype('f4')
            wide = lambda v: np.pad(v, ((0, H - h), (x, W - w - x), (0, 0))[: v.ndim])
            c, a, q = [part(b, u, W, H) * (1 - (k_[..., None] if b.ndim == 3 else k_)) + wide(v) * (k_[..., None] if b.ndim == 3 else k_) for b, v in zip(kept, (c, a, q))]
            w, h = W, H
        print(folder, name, k, 'gain', gain, 'z', [round(float(v), 3) for v in np.percentile(1 / q[a > 0.95], [2, 50, 98])])
        c = c * a[..., None]
        if shade:
            q = np.where(a > 0.3, q, part(q0, t, w, h))
            a = a + (1 - a) * shade(a, t)
        os.makedirs(f'{S}/rs/{folder}', exist_ok=True)
        np.savez(f'{S}/rs/{folder}/{name}_{k}.npz', c=c.astype('f4'), a=a.astype('f4'), q=q.astype('f4'), t=np.array(t, 'f8'))
