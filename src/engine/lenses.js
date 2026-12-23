/* Which lens is on the camera: a simple made-up one for the lessons, or a real one from content/lenses.js. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { clamp } from './scales.js';

/* only: a prime has one length, so choosing another means changing the lens. These exist as f/1.4 primes for E-mount.
   blades: an odd number of aperture blades draws twice as many star rays, an even number draws one ray per blade.
   closest: how a lens of this kind does close-ups, see closestOf(). Typical values, not those of one model. */
export const SIMPLE_LENSES = {
  prime: {
    n: 'Primes, f/1.4',
    min: () => 3,
    only: [16, 24, 30, 35, 50, 85, 105, 135],
    blades: 9,
    closest: { f: 50, mag: 0.14, near: 0.45 }
  },
  zoom28: { n: 'f/2.8 zoom', min: () => 9, blades: 9, closest: { f: 50, mag: 0.2, near: 0.3 } },
  kit: { n: 'Kit zoom, f/3.5–5.6', min: f => (f < 20 ? 11 : f < 30 ? 13 : 15), blades: 7, closest: { f: 50, mag: 0.215, near: 0.3 } }
};
/* Real lenses, by id. Filled by src/content/lenses.js: {n: name, f: [shortest, longest], min(f), max(f): third-stops, blades, os: stabilized, near(f): closest focus in metres}. */
export const lensOf = c => SIMPLE_LENSES[c.lens] || REAL_LENSES[c.lens];
export const fitsScene = (id, scene) => {
  const l = REAL_LENSES[id];
  const s = SCENES[scene];
  return !l || isCloseUp(s) || (l.f[0] <= s.fmax && l.f[1] >= s.f0);
}; // can this lens show this scene at all
export const starRaysOf = n => (n % 2 ? n * 2 : n);
/* Close-ups outside the Lens Lab: the photographer goes nearer, and the lens says how near. */
export const isCloseUp = s => !!s.macro && !s.lab;
/* As near as a lens gets: {f: the length at which it shows things largest, mag: how large that is, near: the distance from the sensor in m}. */
export const closestOf = id => {
  const l = REAL_LENSES[id];
  if (!l) {
    return SIMPLE_LENSES[id].closest;
  }
  const f = l.mg[0] > l.mg[1] ? l.f[0] : l.f[1];
  return { f, mag: l.mag(f), near: l.near(f) };
};
/* How large the subject lands on the sensor: 1 is life size, 0.5 half of that. 0 in every scene that is not a close-up. */
export const sizeOf = c => {
  const s = SCENES[c.scene];
  if (!s.macro) {
    return 0;
  }
  return s.lab ? c.mag || 0.1 : clamp(c.mag || s.macro, s.macro, closestOf(c.lens).mag);
};
/* The way from the sensor to a subject of this size, in m. It ends at the closest focus that the maker states. The way there is computed for a lens that moves as a whole, so it is an estimate. */
export const distanceFor = (lens, mag) => {
  const e = closestOf(lens);
  return e.near + (e.f / 1000) * (1 / mag - 1 / e.mag);
};
/* Near a subject the lens stands further from the sensor, so its opening acts as if it were smaller: by two stops at life size. In third-stops. */
export const closeLoss = c => (isCloseUp(SCENES[c.scene]) ? Math.round(6 * Math.log2(1 + sizeOf(c))) : 0);
