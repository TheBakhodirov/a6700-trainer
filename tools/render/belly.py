"""Covers what no family album needs with the fur of Tibu's belly. python belly.py   Run it once, right after tibu.png is drawn and before his other looks"""

import cv2
import numpy as np

from drawn import DRAWN


def belly(im):
    fur = im[575:665, 590:662]
    there = np.zeros(fur.shape[:2], 'u1')
    cv2.ellipse(there, (36, 44), (31, 40), 0, 0, 360, 255, -1)
    return cv2.seamlessClone(fur, im, there, (642, 652), cv2.NORMAL_CLONE)


if __name__ == '__main__':
    cv2.imwrite(DRAWN + 'tibu.png', belly(cv2.imread(DRAWN + 'tibu.png')))
