/* The things that can go wrong with a photo. */

import { Sim } from '../engine/index.js';
import { pick } from '../lib/random.js';

export const FAULTS = {
  // each photo must have exactly one thing wrong
  'Missed focus': () =>
    pick([
      { scene: 'portrait', eye: false, N: 3, bias: 0, f: 50 },
      { scene: 'cafe', area: 'spot', fx: 0.78, fy: 0.21, N: 3, isoMax: 12, f: 24, subj: 'camera' },
      { scene: 'cafe', area: 'spot', fx: 0.72, fy: 0.8, N: 3, isoMax: 12, f: 35, subj: 'camera' },
      { scene: 'fox', mode: 'S', T: 33, af: 'S', eye: false, area: 'spot', fx: 0.5, fy: 0.92, N: 3, f: 85 }
    ]),
  'Camera shake': () =>
    pick([
      { scene: 'cafe', mode: 'M', auto: false, N: 15, T: 0, S: 0, stab: false },
      { scene: 'night', mode: 'M', auto: false, N: 9, T: 3, S: 0, stab: false },
      { scene: 'cafe', mode: 'M', auto: false, N: 12, T: 3, S: 0, stab: false }
    ]),
  'Subject moved': () => ({ scene: pick(['fox', 'bike']), mode: 'S', T: pick([12, 15, 18]), f: 50, af: 'C', bias: 0, tripod: true }),
  'Too bright': () => misExposed(pick([6, 7, 8])),
  'Too dark': () => misExposed(-pick([6, 7, 8])),
  'Too much noise': () => ({ scene: pick(['cafe', 'night']), mode: 'M', auto: false, N: 18, T: 21, S: 25, bias: 0 }),
  'Wrong white balance': () =>
    Object.assign(
      { mode: 'A', N: 9, bias: 0, isoMax: 12, tripod: true },
      pick([
        { scene: 'cafe', wb: 7 },
        { scene: 'portrait', wb: -7 },
        { scene: 'portrait', wb: 7 }
      ])
    )
};
const misExposed = ec => {
  const s = pick(['portrait', 'cafe', 'fox']);
  const o = { scene: s, bias: 0, ec, af: 'C', isoMax: 12, tripod: true };
  return Object.assign(o, s === 'fox' ? { mode: 'S', T: 33 } : { mode: 'A', N: ec > 0 ? 12 : 9 });
};
const FAULT_FIXES = {
  'Missed focus': 'Something else is sharp. Place the focus point or use recognition.',
  'Camera shake': 'Everything is smeared equally. Faster shutter, SteadyShot or tripod.',
  'Subject moved': who => `The background is sharp and ${who} is smeared. Use a faster shutter.`,
  'Too bright': 'Highlights are gone. Turn compensation down.',
  'Too dark': 'Shadows are blocked. Turn compensation up.',
  'Too much noise': 'Grain everywhere from high ISO. Give the sensor more light.',
  'Wrong white balance': 'One colour covers everything. Choose a preset that matches the light.'
};
/* What to do about the fault k in the photo c. */
export const fixFor = (k, c) => (typeof FAULT_FIXES[k] === 'string' ? FAULT_FIXES[k] : FAULT_FIXES[k](Sim.scenes[c.scene].who));
export const BLUR_KINDS = ['Missed focus', 'Camera shake', 'Subject moved'];
