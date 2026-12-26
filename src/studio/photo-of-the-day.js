/* A new small assignment every day: an idea, a scene and a limit. */

import { GOALS } from '../content/goals.js';
import { Sim } from '../engine/index.js';
import { dayKey } from '../lib/dates.js';
import { reducedMotion } from '../lib/motion.js';
import { progress } from '../progress/store.js';

const exposureWithin =
  ([a, b]) =>
  x =>
    x.r.off >= a && x.r.off <= b;
const DARK = [-6.5, -2.5];
const AIRY = [1.6, 4.6];
export const frameAt = x => {
  const [u, v] = Sim.toView(x.c, x.sub.x, x.sub.y);
  return { u, v };
};
export const onThird = x => {
  const { u } = frameAt(x);
  return Math.min(Math.abs(u - 1 / 3), Math.abs(u - 2 / 3)) < 0.06;
};
/* idea: [title, what to do, [check], what it asks for that would be a fault in any other photo, see reviewPhoto()] */
export const IDEAS = {
  melt: [
    'Let the background go',
    s => `Make everything behind ${s.who || s.subj.short || s.subj.n} melt away.`,
    ['Very soft background', x => x.b.bg > 0.026]
  ],
  deep: ['Everything counts', () => 'Keep it all sharp, from the nearest thing to the far end.', ['f/11 or smaller', x => x.r.N >= 21]],
  close: [
    'Fill the frame',
    s => `Get close to ${s.subj.short || s.subj.n}. Leave the rest out.`,
    ['Zoomed all the way in on the subject', x => x.c.f >= x.s.fmax * 0.82 && x.seen('main')]
  ],
  third: [
    'Off centre',
    s => `Zoom in, then move the frame until ${s.subj.short || s.subj.n} is a third of the way in.`,
    ['Subject on a third', x => Sim.crop(x.c).z > 1.25 && x.c.cx != null && x.seen('main') && onThird(x)]
  ],
  dark: [
    'Let the shadows stay dark',
    () => 'Make a photo with mood: clearly darker than the camera wants.',
    ['One to two stops darker', exposureWithin(DARK)],
    { tone: DARK }
  ],
  airy: [
    'Bright and airy',
    () => 'Make it lighter than life, without losing the subject.',
    ['Two thirds to a stop and a half brighter', exposureWithin(AIRY)],
    { tone: AIRY }
  ],
  warm: [
    'Warmer than life',
    () => 'Give the photo the light of a late afternoon.',
    ['Warm colours', x => (x.s.wbm ? x.s.wbm[x.c.wb] : x.c.wb) >= 2]
  ],
  look: ['Wait for the look', s => `Do not press until ${s.who || 'the subject'} looks at you.`, ['Looking at you', x => x.c.pose === 2]],
  freeze: [
    'Not one blurred line',
    s => `Freeze ${s.who} in the middle of the movement.`,
    ['Nothing smeared', x => x.b.motion * 1080 < 4 && !x.c.pan]
  ],
  pan: [
    'Follow along',
    s => `Follow ${s.who} with the camera, so that everything behind turns into streaks.`,
    ['Streaked background', x => x.c.pan && x.b.bgMotion > 0.03]
  ],
  glass: ['Turn water to glass', () => 'Hold the shutter open until the waves disappear.', ['6 seconds or longer', x => x.r.Tv >= 5.9]],
  river: ['Draw with headlights', () => 'Let the cars paint their way through the street.', ['8 seconds or longer', x => x.r.Tv >= 7.9]],
  stars: ['Lamps into stars', () => 'Close the aperture until every street lamp grows rays.', ['f/16 or smaller', x => x.r.N >= 24]],
  points: [
    'Points, not lines',
    () => 'Photograph the Milky Way before the sky has turned too far. Every star stays a point.',
    ['Stars are points', GOALS.points]
  ],
  trails: [
    'Let the sky turn',
    () => 'Zoom in and hold the shutter open until every star draws a short line.',
    ['Stars are lines', x => x.b.trail * 1080 > 2.4],
    { trails: true }
  ]
};
/* Where a scene has better words for an idea than the general ones: scene: {idea: [title, what to do, a check of its own]} */
const OWN_WORDS = {
  fox: {
    freeze: ['Stop the wings', 'Freeze the gull so that every feather is drawn.'],
    pan: ['Fly along', 'Follow the gull with the camera, so that the harbour streaks behind it.']
  },
  bike: {
    freeze: ['Every spoke', 'Freeze the cyclist so well that one could count the spokes.'],
    pan: ['Ride along', 'Follow the cyclist with the camera, so that the street behind turns into streaks.']
  },
  bloom: {
    close: ['Nose to nose', 'Go so near that the butterfly fills the photo.', ['Half life size or larger', x => Sim.sizeOf(x.c) >= 0.5]],
    third: ['Off centre', 'Go near, then move the frame until the butterfly is a third of the way in.'],
    deep: [
      'From head to wing',
      'Keep the whole butterfly sharp, from the head to the wing.',
      ['Head and wing sharp, at 1:3 or larger', x => x.at('eye') < 3 && x.at('wing') < 3 && Sim.sizeOf(x.c) >= 0.33]
    ],
    melt: ['As near as it gets', 'Even the kit zoom makes the meadow melt away, if you go as near as it can focus.']
  },
  singer: {
    look: [
      'Arms wide open',
      'Do not press until Malik lets go of the microphone and opens both arms.',
      ['Both arms open', x => x.c.pose === 2]
    ],
    warm: ['By candlelight', 'Give the stage the warm light of candles.']
  },
  falls: {
    glass: ['Silk by daylight', 'Hold the shutter open for six seconds, although it is day.']
  }
};
export const DAILY_LIMITS = {
  hand: ['No tripod.', ['Handheld', x => !x.c.tripod]],
  clean: ['ISO 400 is the most you may use.', ['ISO 400 or lower', x => x.r.S <= 6]],
  night: ['ISO 1600 is the most you may use.', ['ISO 1600 or lower', x => x.r.S <= 12]],
  man: ['Mode M only, with the ISO set by hand.', ['Mode M, fixed ISO', x => x.c.mode === 'M' && !x.c.auto]],
  kit: ['You only have the kit zoom with you.', ['Kit zoom', x => ['kit', 'p1650'].includes(x.c.lens)]],
  wide: ['Stay zoomed out.', ['Widest view', x => x.c.f <= x.s.f0 * 1.1]],
  fast: ['The shutter stays at 1/500 or faster.', ['1/500 or faster', x => x.r.T >= 27]],
  stop: ['The aperture stays at f/8 or smaller.', ['f/8 or smaller', x => x.r.N >= 18]]
};
/* Which pairs are possible in which scene. tests/daily.js proves that every one can be reached, and that none is reached by the settings you start with. */
export const DAILY_PLAN = {
  cafe: 'melt-hand deep-clean close-man dark-hand warm-night third-hand melt-kit dark-clean warm-man',
  portrait: 'look-hand melt-man close-hand third-clean airy-hand deep-hand warm-man look-fast melt-kit third-man',
  fox: 'freeze-hand pan-hand close-fast third-fast warm-fast pan-man freeze-clean close-kit third-hand',
  sea: 'glass-wide deep-hand warm-hand dark-hand glass-man deep-clean warm-man glass-kit',
  night: 'river-wide stars-clean dark-hand warm-night river-man stars-man dark-man',
  birthday: 'melt-hand close-night dark-hand warm-hand third-night melt-man dark-man close-man',
  window: 'airy-hand airy-clean melt-hand deep-clean third-hand airy-man warm-hand close-clean',
  pet: 'third-hand close-hand airy-hand melt-man warm-hand close-fast third-clean melt-hand',
  lookout: 'dark-hand third-hand deep-clean warm-man',
  lounge: 'warm-night melt-hand third-hand deep-clean dark-man',
  bedroom: 'deep-clean dark-hand third-clean warm-man',
  camp: 'deep-hand warm-man third-hand dark-clean',
  snow: 'third-hand look-man deep-clean warm-hand melt-clean',
  bike: 'pan-hand freeze-clean warm-fast pan-man freeze-kit',
  breakfast: 'deep-clean dark-man warm-hand deep-man',
  blackcam: 'deep-clean dark-man third-hand melt-man',
  goldwatch: 'dark-clean deep-man third-hand warm-man',
  perfume: 'third-clean dark-hand warm-hand deep-man',
  harbour: 'glass-wide stars-clean dark-hand third-man close-clean',
  bloom: 'close-fast third-hand melt-kit deep-fast warm-man',
  campnoon: 'deep-fast third-clean close-stop',
  falls: 'glass-wide deep-hand third-man dark-hand close-clean glass-man',
  stars: 'points-wide trails-man points-kit points-man trails-night',
  campblue: 'dark-hand deep-clean third-man',
  atelier: 'look-hand melt-hand airy-hand close-man warm-man third-hand',
  singer: 'look-night third-hand close-man look-hand warm-hand'
};
/* A day finds its photo by counting through the whole plan, and only the day is saved. So a longer plan would give today another photo, even to someone who has taken it already.
   That is why a new scene gets its first day here, a little after the day it goes online. Every day before that keeps the photo it always had. */
export const DAILY_FROM = {
  lookout: '2027-01-01',
  lounge: '2027-01-01',
  bedroom: '2027-01-08',
  snow: '2027-01-01',
  bike: '2027-01-01',
  harbour: '2027-01-01',
  bloom: '2027-01-01',
  falls: '2027-01-01',
  stars: '2027-01-01',
  breakfast: '2027-01-15',
  camp: '2027-01-15',
  campnoon: '2027-01-15',
  campblue: '2027-01-15',
  atelier: '2027-01-22',
  singer: '2027-01-22',
  blackcam: '2027-01-29',
  goldwatch: '2027-01-29',
  perfume: '2027-01-29'
};
export const dailyList = day => {
  const L = Object.entries(DAILY_PLAN)
    .filter(([s]) => !(DAILY_FROM[s] > day))
    .map(([s, t]) =>
      t
        .split(' ')
        .filter(Boolean)
        .map(p => [s, ...p.split('-')])
    );
  const o = [];
  for (let i = 0; L.some(l => i < l.length); i++) {
    for (const l of L) {
      if (i < l.length) {
        o.push(l[i]);
      }
    }
  }
  return o;
}; // one scene after the other, so the same place never comes twice in a row
export function dailyPhoto(d = dayKey()) {
  const L = dailyList(d);
  if (!L.length) {
    return null;
  }
  const [y, m, dd] = d.split('-').map(Number);
  const [s, i, l] = L[((Math.round(Date.UTC(y, m - 1, dd) / 864e5) % L.length) + L.length) % L.length];
  const S0 = Sim.scenes[s];
  const I = IDEAS[i];
  const K = DAILY_LIMITS[l];
  const [t, what, own] = (OWN_WORDS[s] || {})[i] || [I[0], I[1](S0)];
  const sharp = x => GOALS.sharp(x) && (!S0.move || GOALS.frozen(x)); // smeared is not sharp either
  const k = [own || I[2], K[1], [`Sharp ${S0.subj.of || 'subject'}`, sharp], ['No camera shake', GOALS.steady]];
  const cam = { mode: 'P', subj: 'main', asks: I[3] };
  if (!I[3]?.tone) {
    k.push(['Correct brightness', GOALS.bright]);
  }
  if (S0.passes) {
    k.push([`${S0.who[0].toUpperCase() + S0.who.slice(1)} in the photo`, x => x.seen('main')]);
  }
  if (i === 'look' && reducedMotion) {
    cam.pose = 2; // with less movement the subject never turns by itself, so the photo of the day begins with the look
  }
  return { id: s + '-' + i + '-' + l, s, t, d: what, lim: K[0], k, i, l, cam };
}
export const dailyDone = () => !!(progress.chk.photo && progress.chk.photo.d === dayKey() && progress.chk.photo.v);
