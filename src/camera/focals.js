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

/* What the zoom dial turns: the focal length. In a close-up scene it is the distance instead: how near you go, as far as the lens allows. */
export const reachKey = c => (Sim.isCloseUp(Sim.scenes[c.scene]) ? 'mag' : 'f');
const SIZES = [10, 8, 7, 6, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.7, 1.4, 1.2, 1].map(x => 1 / x);
export const reachFor = c => {
  if (reachKey(c) === 'f') {
    return focalsFor(c);
  }
  const most = Sim.closestOf(c.lens).mag;
  return SIZES.filter(m => m < most * 0.97).concat(most);
};
const metres = m => (m < 0.995 ? `${Math.round(m * 100)} cm` : `${m.toFixed(1)} m`);
export const reachText = (c, v) => (reachKey(c) === 'f' ? v + ' mm' : metres(Sim.distanceFor(c.lens, v)));
/* 1:2 is half life size: 2 mm of the subject are 1 mm on the sensor. */
export const sizeText = c => `1:${+(1 / Sim.sizeOf(c)).toFixed(1)}`;
/* Where the focus ring can stand, from near to far, as values for c.mf. Close up the sharp zone is a few millimetres deep, so there the ring goes in half millimetres around the subject. */
const MILLIMETRES = [];
for (let mm = -15; mm <= 15; mm += Math.abs(mm + 0.25) < 5 ? 0.5 : 1) {
  MILLIMETRES.push(mm);
}
MILLIMETRES.push(20, 30, 50, 100, 150);
export const ringFor = c => {
  const s = Sim.scenes[c.scene];
  if (!Sim.isCloseUp(s)) {
    return Array.from({ length: 41 }, (_, i) => {
      const v = 1 - i / 40;
      const m = Sim.toMetres(c.scene, v * v);
      return { i: v, s: m > 90 ? '∞' : m > 9.9 ? m.toFixed(0) + ' m' : m.toFixed(m < 1 ? 2 : 1) + ' m' };
    });
  }
  const from = Math.round(Sim.distanceFor(c.lens, Sim.sizeOf(c)) * 1000);
  return MILLIMETRES.map(mm => ({ i: Math.sqrt(s.zmin / (s.subj.z + mm / 1000)), s: `${from + mm} mm` }));
};
export const nearestIndex = (L, v) => L.reduce((p, x, i) => (Math.abs(x.i - v) < Math.abs(L[p].i - v) ? i : p), 0);
