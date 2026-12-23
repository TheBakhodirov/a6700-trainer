/* Which lens is on the camera: a simple made-up one for the lessons, or a real one from content/lenses.js. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';

/* only: a prime has one length, so choosing another means changing the lens. These exist as f/1.4 primes for E-mount.
   blades: an odd number of aperture blades draws twice as many star rays, an even number draws one ray per blade. */
export const SIMPLE_LENSES = {
  prime: { n: 'Primes, f/1.4', min: () => 3, only: [16, 24, 30, 35, 50, 85, 105, 135], blades: 9 },
  zoom28: { n: 'f/2.8 zoom', min: () => 9, blades: 9 },
  kit: { n: 'Kit zoom, f/3.5–5.6', min: f => (f < 20 ? 11 : f < 30 ? 13 : 15), blades: 7 }
};
/* Real lenses, by id. Filled by src/content/lenses.js: {n: name, f: [shortest, longest], min(f), max(f): third-stops, blades, os: stabilized, near(f): closest focus in metres}. */
export const lensOf = c => SIMPLE_LENSES[c.lens] || REAL_LENSES[c.lens];
export const fitsScene = (id, scene) => {
  const l = REAL_LENSES[id];
  const s = SCENES[scene];
  return !l || (l.f[0] <= s.fmax && l.f[1] >= s.f0);
}; // can this lens show this scene at all
export const starRaysOf = n => (n % 2 ? n * 2 : n);
