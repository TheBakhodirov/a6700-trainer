/* Settings in, exposure out. Settings are whole third-stops, so exposure is simple addition:
   aperture + shutter = light in the scene + ISO. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { DRIVES, isDrive } from './drive.js';
import { MORE_LIGHTS, isLampPlace, lampStops, lightsToMend } from './lamp.js';
import { SIMPLE_LENSES, closeLoss, closestOf, fitsScene, isCloseUp, lensOf, sizeOf } from './lenses.js';
import { isMeter, readMeter } from './metering.js';
import { beyondReach } from './night.js';
import { apertureAt, clamp, isoAt, shutterAt } from './scales.js';

const START_SETTINGS = {
  pose: 0,
  mx: 0,
  my: 0,
  ms: 1,
  lt: 0,
  ct: 0,
  lamp: null,
  ...MORE_LIGHTS,
  soft: false,
  card: false,
  cx: null,
  cy: null,
  scene: 'portrait',
  mode: 'A',
  N: 9,
  T: 21,
  S: 0,
  auto: true,
  isoMax: 18,
  minT: null,
  ec: 0,
  meter: 'multi',
  read: null,
  wb: 0,
  f: null,
  mag: null,
  lens: 'prime',
  af: 'S',
  area: 'wide',
  eye: true,
  fx: null,
  fy: null,
  track: null,
  tx: null,
  ty: null,
  drive: 'single',
  joined: false,
  locked: null,
  mf: null,
  stab: true,
  tripod: false,
  nd: 0,
  pan: false,
  eshut: false,
  bias: null,
  subj: null,
  asks: null,
  zebra: false,
  peak: false,
  loupe: false,
  seed: 1
};
/* What changes by itself in the studio: pose (which position the subject is in), mx, my (how far it moved in the picture), ms (how much larger it became, because it came nearer), lt (light gained or lost, in third-stops), ct (seconds the traffic has driven).
   What Tracking remembers: track (what it follows, see focus.js), tx, ty (the place on the subject where it began). locked: a later photo of a burst with AF-S keeps the focus of the first one: [mx, my, ms, pose, seconds since then].
   joined: the photos of a bracket in one picture. The settings are those of the middle photo, and drive says which bracket it was.
   lamp, soft, card: in a scene with a lamp the place where it stands (0 in front, then to the right around the table, −1 off), whether it is large, and a white card opposite. null in every other scene.
   In a product studio also lamp2, soft2 and film2 for a second lamp, pow2 how many stops stronger or weaker it is than the first, back the light on the backdrop, 0 is off, and film its colour. See lamp.js.
   What a task brings along: subj (what the photo is judged on), asks (what it wants although it would be a fault in any other photo: tone, the brightness from and to, in third-stops, or trails, stars that are lines). */
export const makeSettings = o => {
  const c = Object.assign({}, START_SETTINGS, o || {});
  if (!SCENES[c.scene]) {
    c.scene = START_SETTINGS.scene;
  }
  if (!(o && o.lens) || !lensOf(c)) {
    c.lens = SCENES[c.scene].lens || START_SETTINGS.lens;
  }
  if (!isMeter(c.meter)) {
    c.meter = START_SETTINGS.meter;
  }
  if (!isDrive(c.drive)) {
    c.drive = START_SETTINGS.drive;
  }
  if (!DRIVES[c.drive].steps) {
    c.joined = false;
  }
  const s = SCENES[c.scene];
  if (!s.rig) {
    c.lamp = null;
  } else if (!isLampPlace(c.lamp)) {
    c.lamp = 0;
  }
  Object.assign(c, lightsToMend(c));
  if (REAL_LENSES[c.lens] && (!s.lab || s.studio) && !fitsScene(c.lens, c.scene)) {
    c.lens = START_SETTINGS.lens;
  }
  if (isCloseUp(s)) {
    c.f = closestOf(c.lens).f;
    c.mag = c.mag ? sizeOf(c) : Math.min(0.2, closestOf(c.lens).mag);
    return c;
  }
  const l = REAL_LENSES[c.lens];
  const p = !l && SIMPLE_LENSES[c.lens].only;
  if (!c.f) {
    c.f = (p && p.find(f => f >= s.f0 && f <= s.fmax)) || s.f0;
  }
  if (l) {
    c.f = clamp(s.lab ? c.f : clamp(c.f, s.f0, s.fmax), l.f[0], l.f[1]);
  }
  return c;
};
/* A long lens sees only the dark hillside, not the bright sky, so the meter there asks for more light. In third-stops. */
export const sceneLift = c => {
  const s = SCENES[c.scene];
  return s.lift ? Math.round(s.lift(c.f)) : 0;
};
export function resolveExposure(c) {
  const s = SCENES[c.scene];
  const E = s.ev * 3 + (c.lt || 0) + lampStops(c) - c.nd * 3 - sceneLift(c) - closeLoss(c);
  const ln = lensOf(c);
  const nmin = ln.min(c.f);
  const nmax = ln.max ? ln.max(c.f) : 27;
  const tmin = -15;
  const tmax = c.eshut ? 39 : 36;
  const smax = c.isoMax;
  const want = c.ec; // what the camera aims for on its own meter
  const minT = c.minT != null ? c.minT : Math.ceil(3 * Math.log2(c.f * 1.5));
  let n = clamp(c.N, nmin, nmax);
  let t = clamp(c.T, tmin, tmax);
  let S = c.S;
  let warn = '';
  const multi = c.bias != null ? c.bias : s.bias; // how far Multi metering is fooled by this scene
  const read = readMeter(c, multi, sceneLift(c)); // the same for the other metering modes, measured in the frame
  const blind = beyondReach(c); // too dark for the meter: it takes the light for the darkest it knows, and automatic exposure stops there
  const b = (read == null ? multi : read) + blind;
  const need = E + b - want; // n + t - S must equal this for the meter to read 0
  const autoS = () => {
    S = clamp(n + t - need, 0, smax);
  };
  if (c.mode === 'A') {
    t = need + S - n;
    if (c.auto) {
      S = 0;
      t = need - n;
      if (t < minT) {
        t = minT;
        autoS();
        t = Math.min(minT, need + S - n);
      }
    }
    t = clamp(t, tmin, tmax);
  } else if (c.mode === 'S') {
    if (c.auto) {
      S = 0;
      n = clamp(need - t, nmin, nmax);
      autoS();
    }
    n = clamp(need + S - t, nmin, nmax);
  } else if (c.mode === 'P') {
    S = c.auto ? 0 : S;
    const tot = need + S;
    n = clamp(Math.round(tot * 0.42), nmin, 21);
    t = clamp(tot - n, tmin, tmax);
    n = clamp(tot - t, nmin, nmax);
    if (c.auto && t < minT) {
      n = nmin;
      t = Math.max(need - n, minT);
      autoS();
      t = clamp(need + S - n, tmin, tmax);
    }
  } else if (c.auto) {
    autoS();
  }
  n = Math.round(n);
  t = Math.round(t);
  S = Math.round(S);
  const off = E + S - n - t; // real brightness error, third-stops (+ = too bright)
  const meter = off + b; // what the camera's meter shows
  let blink = ''; // the values that blink because they cannot go any further: T, N, S
  if ((c.mode !== 'M' || c.auto) && Math.abs(meter - want) > 0.9) {
    warn = meter - want > 0 ? 'Too bright: out of range' : 'Too dark: out of range';
    blink = { A: 'T', S: 'N', P: 'TN', M: 'S' }[c.mode];
  }
  return {
    N: n,
    T: t,
    S,
    off,
    meter,
    read,
    multi,
    blind,
    warn,
    blink,
    fN: (ln.say && ln.say(n, c.f)) || apertureAt(n).s,
    fT: shutterAt(t).s,
    fS: isoAt(S).s,
    Nv: Math.pow(2, n / 6),
    Tv: Math.pow(2, -t / 3),
    Sv: 100 * Math.pow(2, S / 3),
    nmin
  };
}
