"""Real-place backdrops: exact camera views out of a Poly Haven panorama, in the same directions as Blender's world lighting."""

import os

os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import numpy as np
import cv2
import math

H = os.environ.get('TRAINER_RENDER', os.path.abspath('render-work')) + '/ph/h/'


def load(i, res='16k'):
    p = f'{H}{i}_{res}.npy'
    if not os.path.exists(p):
        a = cv2.imread(f'{H}{i}_{res}.hdr', cv2.IMREAD_UNCHANGED)[..., ::-1]
        o = np.lib.format.open_memmap(p, 'w+', 'f2', a.shape)
        for y in range(0, len(a), 256):  # in strips: 24k takes 3.6 GB once, and must not take it twice
            o[y : y + 256] = np.minimum(a[y : y + 256], 60000)
        o.flush()
    return np.load(p, mmap_mode='r')


def basis(yaw, pitch, roll=0):
    """yaw: degrees to the right of the panorama's middle; pitch: up. Returns right, up, forward in Blender's axes."""
    a = -math.radians(yaw)
    p = math.radians(pitch)
    f = np.array([math.cos(a) * math.cos(p), math.sin(a) * math.cos(p), math.sin(p)])
    r = np.cross(f, [0, 0, 1])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    if roll:
        q = math.radians(roll)
        r, u = r * math.cos(q) + u * math.sin(q), u * math.cos(q) - r * math.sin(q)
    return r, u, f


def view(img, B, f, W, H, rect=(0, 0, 1, 1), sw=23.3, ss=1, rays=False):
    """rect: the part of the full frame (u0,v0,u1,v1) at focal length f; ss: supersampling"""
    w, h = W * ss, H * ss
    u0, v0, u1, v1 = rect
    X = ((u0 + (np.arange(w) + 0.5) / w * (u1 - u0)) - 0.5) * sw / f
    Y = (0.5 - (v0 + (np.arange(h) + 0.5) / h * (v1 - v0))) * sw / 1.5 / f
    X, Y = np.meshgrid(X.astype('f4'), Y.astype('f4'))
    d = [B[2][k] + X * B[0][k] + Y * B[1][k] for k in range(3)]
    if rays:
        return d
    ph, pw = img.shape[:2]
    mx = (-np.arctan2(d[1], d[0]) / (2 * np.pi) + 0.5) * pw - 0.5
    my = (0.5 - np.arctan2(d[2], np.hypot(d[0], d[1])) / np.pi) * ph - 0.5
    x0, x1 = mx.min(), mx.max()
    wrap = x1 - x0 > pw * 0.6
    if wrap:
        mx = np.where(mx < pw / 2, mx + pw, mx)
        x0, x1 = mx.min(), mx.max()
    a, b = int(max(0, x0 - 4)), int(x1 + 5)
    y0, y1 = int(max(0, my.min() - 4)), int(min(ph, my.max() + 5))
    idx = np.arange(a, b) % pw
    src = np.asarray(img[y0:y1][:, idx] if wrap or b > pw else img[y0:y1, a:b]).astype('f4')
    o = cv2.remap(
        src,
        (mx - a).astype('f4'),
        (my - y0).astype('f4'),
        cv2.INTER_CUBIC if not ss > 1 else cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REPLICATE,
    )
    if ss > 1:
        o = cv2.resize(o, (W, H), interpolation=cv2.INTER_AREA)
    return np.maximum(o, 0)


def tone(c, g):
    x = np.maximum(c * g, 0) * 1.25
    return (np.clip(x * (1 + x / 7) / (1 + x), 0, 1) ** (1 / 2.2) * 255).astype('u1')


def show(c, p, mid=0.16):
    from PIL import Image

    L = c @ np.array([0.2126, 0.7152, 0.0722], 'f4')
    Image.fromarray(tone(c, mid / np.exp(np.mean(np.log(np.clip(L, 1e-4, None)))))).save(p)
