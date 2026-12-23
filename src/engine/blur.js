/* How large every kind of blur is: out of focus, camera shake, subject movement. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { blurScale, focusOf, subjectOf } from './focus.js';
import { inPhoto, isGone, mainSubject } from './framing.js';
import { isCloseUp, lensOf, sizeOf, starRaysOf } from './lenses.js';
import { skyTurn } from './night.js';
import { clamp } from './scales.js';

/* Hand shake grows with time and focal length. The number is set so that 1.6 px on a 1080 px wide photo, the limit for "no shake",
   is reached at 1/(1.5 x focal length), and three stops later with SteadyShot: the same rule as the calculator in the pocket guide. */
const HAND_SHAKE = 1.59 / 1080;
const STABILIZER_STOPS = 3;
/* With a real lens: the camera's own stabilizer helps less and less on long lenses, a stabilized lens keeps its help. Typical values, not measured ones. */
const stabilizerOf = c => {
  const l = REAL_LENSES[c.lens];
  return !l ? STABILIZER_STOPS : l.os ? 4 : clamp(STABILIZER_STOPS - Math.log2(c.f / 100) * 0.8, 1, STABILIZER_STOPS);
};
/* Close to a subject every tremble shows more: the picture turns with the camera by 1 + size, and now it also counts how far the hands sway, about as much again at life size.
   A stabilizer calms the turning better than the swaying. Canon states 4 stops for its macro lens far away, 3 at half life size and 2 at life size. */
const closeShake = c => (isCloseUp(SCENES[c.scene]) ? (1 + sizeOf(c)) ** 2 : 1);
const closeHelp = c => (isCloseUp(SCENES[c.scene]) ? 1 - sizeOf(c) / 2 : 1);
export function blursOf(c, r) {
  const s = SCENES[c.scene];
  const fo = focusOf(c);
  const sub = subjectOf(c);
  const qs = s.zmin / sub.z;
  const k = blurScale(c, r, fo.q);
  const me = mainSubject(c);
  // a photo for a task needs its subject. Who shoots freely may also leave it out
  const gone = (sub.n === me.n && isGone(c)) || (!!c.subj && !s.place && !inPhoto(c, sub));
  const across = s.macro ? (s.move * 1000 * r.Tv * sizeOf(c)) / 23.3 : (s.move * r.Tv * c.f) / (me.z * 23.3);
  const mv = s.move && !me.still ? across : 0;
  const turn = skyTurn(c, r.Tv);
  const shake = c.tripod ? 0 : (HAND_SHAKE * r.Tv * c.f * 1.5 * closeShake(c)) / Math.pow(2, c.stab ? stabilizerOf(c) * closeHelp(c) : 0);
  return {
    fo,
    qs,
    k,
    Nv: r.Nv,
    gone,
    defocus: gone ? 1 : Math.abs(qs - fo.q) * k,
    bg: fo.q * k * 0.92,
    star: clamp((r.N - 18) / 6, 0, 1),
    rays: starRaysOf(lensOf(c).blades),
    blades: lensOf(c).blades,
    open: (r.N - r.nmin) / 3,
    motion: s.move ? (c.pan ? mv * 0.035 : mv) : 0,
    bgMotion: s.move && c.pan ? mv : 0,
    shake,
    mv,
    turn, // how far the sky turned during the photo, in radians
    trail: (turn * c.f) / 23.3 // how long that makes a star, far from the pole where the sky moves fastest
  };
}
