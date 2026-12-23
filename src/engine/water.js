/* What moving water looks like after a shutter time: which of a layer's pictures to mix, and how much of the layer is left.
   A layer of water lies on a place whose water is smooth already. The longer the exposure, the less of the layer remains. */

import { clamp } from './scales.js';

/* Ripples and waves after a shutter time: from single waves to half smoothed, and from there to glass. lt: the time as a power of two in seconds. */
export function smoothed(lt) {
  const half = clamp((lt + 5) / 3.6, 0, 1);
  return { w: [1 - half, half, 0], left: 1 - clamp((lt + 1.4) / 4.2, 0, 1) };
}
/* s: the scene, layer: its name, lt: the shutter time as a power of two in seconds.
   Returns null for a layer without water, otherwise {w: how much of the pictures 0, 1 and 2, left: 1 all of the layer to 0 nothing}. */
export function waterIn(s, layer, lt) {
  if (s.water === layer) {
    return smoothed(lt);
  }
  const times = Object(s.water)[layer]; // the time of each picture, and the time when the layer is gone
  if (!times) {
    return null;
  }
  const w = [0, 0, 0];
  const last = times.length - 2;
  const i = clamp(times.filter(t => t <= lt).length - 1, 0, last);
  const on = clamp((lt - times[i]) / (times[i + 1] - times[i]), 0, 1);
  if (i === last) {
    w[i] = 1;
    return { w, left: 1 - on };
  }
  w[i] = 1 - on;
  w[i + 1] = on;
  return { w, left: 1 };
}
