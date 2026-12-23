/* The focal lengths offered for a scene and a lens. */

import { ringMarksOf } from '../content/lenses.js';
import { Sim } from '../engine/index.js';

export const FOCALS = [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 55, 60, 70, 75, 85, 90, 105, 120, 135, 150, 180, 200];
export const focalsFor = c => {
  const s = Sim.scenes[c.scene];
  const real = Sim.realLenses[c.lens];
  const only = !real && Sim.simpleLenses[c.lens].only;
  const a = real ? ringMarksOf(real, s.f0, s.fmax) : FOCALS.filter(f => f >= s.f0 && f <= s.fmax && (!only || only.includes(f)));
  if (!a.includes(c.f)) {
    a.push(c.f);
  }
  return a.sort((x, y) => x - y);
};
