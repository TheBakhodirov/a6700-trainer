/* Numbers about lenses as words. */

import { Sim } from '../engine/index.js';

export const CAMERA_GRAMS = 493;
export const CAN_GRAMS = 350; // grams: the a6700 with battery and card, a full 330 ml can
export const lengthText = l => (l.f[0] === l.f[1] ? l.f[0] + ' mm' : `${l.f[0]}-${l.f[1]} mm`);
export const isZoom = l => l.f[1] > l.f[0];
export const stopText = i => Sim.apertureAt(i).s;
export const apertureText = l => {
  const a = l.min(l.f[0]);
  const b = l.min(l.f[1]);
  return a === b ? stopText(a) : `${stopText(a)} to ${l.say(b, l.f[1]) || stopText(b)}`;
};
export const distanceText = m =>
  m < 0.995 ? Math.round(m * 100) + ' cm' : m < 9.95 ? m.toFixed(1).replace('.0', '') + ' m' : Math.round(m) + ' m';
export const weightText = g => (g < 1000 ? g + ' g' : (g / 1000).toFixed(2).replace(/0$/, '') + ' kg');
export const timesText = x => (x < 9.5 ? x.toFixed(1).replace('.0', '') : Math.round(x)) + ' times';
export const nearText = l =>
  isZoom(l) && l.nr[0] !== l.nr[1]
    ? `${distanceText(l.nr[0])} at ${l.f[0]} mm, ${distanceText(l.nr[1])} at ${l.f[1]} mm`
    : distanceText(l.nr[0]);
export const lowerFirst = t => (/^(f\/|ISO|\d)/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
