"""Distances from a picture, with Depth Anything V2 Small."""

import os
import numpy as np
import cv2
import onnxruntime as ort

_s = None


def est(rgb, size=770):
    """rgb: display-toned uint8. Returns relative inverse distance (0..1, large = near) at the picture's size."""
    global _s
    if _s is None:
        o = ort.SessionOptions()
        o.intra_op_num_threads = int(os.environ.get('THREADS', '4'))
        _s = ort.InferenceSession(os.environ.get('TRAINER_RENDER', os.path.abspath('render-work')) + '/depth/model.onnx', o)
    h, w = rgb.shape[:2]
    H = size // 14 * 14
    W = int(round(w / h * size / 14)) * 14
    x = cv2.resize(rgb, (W, H), interpolation=cv2.INTER_AREA).astype('f4') / 255
    x = (x - np.array([0.485, 0.456, 0.406], 'f4')) / np.array([0.229, 0.224, 0.225], 'f4')
    d = _s.run(None, {_s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0].squeeze()
    return cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)
