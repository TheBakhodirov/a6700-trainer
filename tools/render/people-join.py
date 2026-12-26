"""Puts Vera's close pictures into the whole one, so that all three looks share one body. python people-join.py   Run it between people-draw.py and scenes.py atelier
python people-join.py tibu   covers what no family album needs with the fur of his belly. Run it right after tibu.png is drawn, before his other looks"""

import sys

import cv2
import numpy as np

from people import DRAWN

W, H = 1248, 832
X, Y, ZOOM = 0.19, 0.115, 2.6  # where the close pictures sit in the whole one


def read(name):
    return cv2.imread(f'{DRAWN}{name}.png')


def narrower(im):
    """facing us, she was drawn with wider shoulders than the body below: the one on the right moves in, more the lower it is"""
    h, w = im.shape[:2]
    x, y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4'))
    k = np.clip((y / h - 0.60) / 0.34, 0, 1)
    start, edge, to = 870.0, 1262.0, 1090.0
    m = (edge - to) * k * k * (3 - 2 * k)
    s = np.clip((x - start) / (edge - m - start), 0, None)
    return cv2.remap(im, x + m * np.where(s < 1, s * s * (1.6 - 0.6 * s), 1), y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def join(whole, close):
    """the close picture on the whole one. At its lower edge both change a little towards each other, so no line is left on the shirt"""
    w, h, x = round(W / ZOOM), round(H / ZOOM), round(X * W)
    o = whole.copy()
    o[round(Y * H) : round(Y * H) + h, x : x + w] = cv2.resize(close, (w, h), interpolation=cv2.INTER_AREA)
    o = o.astype('f4')
    seam = round(Y * H) + h
    for soft, reach in ((14, 110), (3, 14)):
        step = np.median(o[seam + 1 : seam + 7], 0) - np.median(o[seam - 7 : seam - 1], 0)
        step = cv2.GaussianBlur(step[None], (0, 0), soft, sigmaY=0.1)[0]
        step[:x] = step[x + w :] = 0
        rows = np.arange(H)
        k = np.clip(1 - np.abs(rows - seam + 0.5) / reach, 0, 1)
        o += (k * k * (3 - 2 * k) * np.where(rows < seam, 0.5, -0.5))[:, None, None] * step[None]
    o[seam - 1 : seam + 1] = (o[seam - 2] + o[seam + 1]) / 2
    return np.clip(o + 0.5, 0, 255).astype('u1')


def belly(im):
    fur = im[575:665, 590:662]
    there = np.zeros(fur.shape[:2], 'u1')
    cv2.ellipse(there, (36, 44), (31, 40), 0, 0, 360, 255, -1)
    return cv2.seamlessClone(fur, im, there, (642, 652), cv2.NORMAL_CLONE)


if __name__ == '__main__' and sys.argv[1:] == ['tibu']:
    cv2.imwrite(DRAWN + 'tibu.png', belly(read('tibu')))
elif __name__ == '__main__':
    body = read('vera-body')
    cv2.imwrite(DRAWN + 'verac-close.png', narrower(read('verac-wide')))
    for name in ('vera', 'verab', 'verac'):
        cv2.imwrite(f'{DRAWN}{name}.png', join(body, read(name + '-close')))
