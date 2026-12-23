/* Looks at a photo the way a teacher would, and says what worked and what to change. */

import { SCENES } from '../content/scenes.js';
import { blursOf } from './blur.js';
import { resolveExposure } from './exposure.js';
import { nearLimit, subjectOf } from './focus.js';
import { mainSubject, pictureToView } from './framing.js';
import { lensOf } from './lenses.js';
import { lampRays } from './renderer.js';
import { SHUTTERS } from './scales.js';

/* The exposure as seen by the thing the photo is judged on. A named thing may be brighter than the main subject by ev third-stops,
   like a view through a window; then off is the error for that thing. The meter, zebra and warnings still show the whole scene, as on the camera. */
function judgeSubject(c) {
  const r = resolveExposure(c);
  const sub = subjectOf(c);
  return { sub, r: sub.ev ? Object.assign({}, r, { off: r.off + sub.ev }) : r };
}
/* judge a photo: list of {k, v: 1 good, .5 so-so, 0 bad, m: message, fix} */
export function reviewPhoto(c) {
  const s = SCENES[c.scene];
  const { r, sub } = judgeSubject(c);
  const b = blursOf(c, r);
  const out = [];
  const add = (k, v, m, fix) => out.push({ k, v, m, fix });
  const e = r.off / 3;
  const S = sub.n;
  const who = s.who || 'the subject';
  const Who = who[0].toUpperCase() + who.slice(1);
  const hand = c.mode === 'M' && !c.auto;
  const end = r.warn && e > 0 === /bright/.test(r.warn); // end: no setting is left in this direction
  const light =
    e > 0
      ? hand
        ? 'Use a faster shutter, a higher f-number or a lower ISO.'
        : !end
          ? 'Turn exposure compensation down.'
          : {
              A: 'The shutter cannot go any faster. Use a higher f-number' + (c.auto ? '' : ', a lower ISO') + ' or an ND filter.',
              S: 'The aperture cannot close any further. Use a faster shutter or an ND filter.',
              P: 'The camera ran out of range. Use ' + (c.auto ? '' : 'a lower ISO or ') + 'an ND filter.',
              M: 'ISO cannot go any lower. Use a faster shutter or a higher f-number.'
            }[c.mode]
      : hand
        ? 'Use a slower shutter, a lower f-number or a higher ISO.'
        : !end
          ? 'Turn exposure compensation up.'
          : {
              A: 'The shutter cannot go any slower. Use a lower f-number' + (c.auto ? '.' : ' or a higher ISO.'),
              S: c.auto
                ? 'The aperture and ISO are at their limits. Use a slower shutter.'
                : 'The aperture cannot open any wider. Use a slower shutter or a higher ISO.',
              P: 'The camera ran out of range. ' + (c.auto ? 'Look for more light.' : 'Use a higher ISO.'),
              M: 'ISO cannot go any higher. Use a slower shutter or a lower f-number.'
            }[c.mode];
  add(
    'Brightness',
    Math.abs(e) <= 0.7 ? 1 : Math.abs(e) <= 1.4 ? 0.5 : 0,
    Math.abs(e) <= 0.7 ? 'Exposure looks right.' : `About ${Math.abs(e).toFixed(1)} stops too ${e > 0 ? 'bright' : 'dark'}.`,
    Math.abs(e) <= 0.7 ? '' : light
  );
  const df = b.defocus * 1080;
  const f = b.fo;
  const me = mainSubject(c);
  const main = sub === me || Math.hypot(sub.x - me.x, sub.y - me.y) < 0.02;
  add(
    'Focus',
    df < 3 ? 1 : df < 8 ? 0.5 : 0,
    df < 3 ? `Sharp on ${S}.` : `Focus missed ${S}.`,
    df < 3
      ? ''
      : f.close
        ? `This lens cannot focus nearer than ${nearLimit(c) < 1 ? Math.round(nearLimit(c) * 100) + ' cm' : nearLimit(c).toFixed(1) + ' m'}. Step back, or use one that can.`
        : f.manual
          ? `The ring is set too ${f.q > b.qs ? 'near. Turn it to a longer' : 'far. Turn it to a shorter'} distance. Peaking outlines what is sharp.`
          : f.moved && main
            ? `AF-S locked, then ${who} moved. Use AF-C for anything that moves.`
            : c.area === 'wide' && !c.eye
              ? `The camera guessed. ${main ? 'Turn on subject recognition, or place a Spot yourself.' : `Place a Spot on ${S}.`}`
              : c.area === 'wide' && !main
                ? `Recognition chose ${s.subj.n}. Place a Spot on ${S}.`
                : `Put the focus point on ${S}.`
  );
  const inside = (x, y) => pictureToView(c, x, y).every(p => p > 0 && p < 1);
  const gone = s.passes && !inside(me.x, me.y) && !(s.whole && inside(s.whole.x + (c.mx || 0), s.whole.y)); // not there yet, or already past
  if (gone && main) {
    out.pop(); // nothing to say about focus then
    add('Timing', 0, `${Who} is not in the photo.`, `Press while ${who} is in the frame${c.pan ? '' : ', or pan along'}.`);
  }
  if (s.move && !gone) {
    const m = b.motion * 1080;
    const t = SHUTTERS.find(x => (m / r.Tv) * x.v < 5) || SHUTTERS[SHUTTERS.length - 1];
    add(
      'Motion',
      m < 5 ? 1 : m < 14 ? 0.5 : 0,
      m < 5
        ? c.pan && b.bgMotion > 0.02
          ? `Lovely pan: ${who} sharp, background streaked.`
          : 'Movement frozen.'
        : `${Who} is smeared by ${c.pan ? 'the long exposure, even while you pan' : (s.own || 'its') + ' own movement'}.`,
      m < 5 ? '' : `Use a faster shutter: ${t.s}${t.s.includes('"') ? '' : ' s'} or quicker at ${c.f} mm. Stabilization cannot fix this.`
    );
  }
  const k = b.shake * 1080;
  const safe = SHUTTERS.find(x => (k / r.Tv) * x.v < 1.6);
  add(
    'Steadiness',
    k < 1.6 ? 1 : k < 4 ? 0.5 : 0,
    k < 1.6 ? 'No camera shake.' : 'The whole frame is shaken.',
    k < 1.6
      ? ''
      : `At ${c.f} mm your hands need about ${safe ? safe.s.replace('"', '') : '1/4000'} s or faster${c.stab ? '' : ' without SteadyShot. Turn it on'}. Or use a tripod.`
  );
  const g = r.Sv;
  add(
    'Noise',
    g <= 3300 ? 1 : g <= 13000 ? 0.5 : 0,
    g <= 1700
      ? 'Clean file.'
      : g <= 3300
        ? 'A little grain, nothing to worry about.'
        : g <= 13000
          ? 'Noticeable grain. Fine if it saved the shot.'
          : 'Heavy grain and weak colour.',
    g <= 3300 ? '' : 'Give the sensor more light: wider aperture or slower shutter.'
  );
  if (b.star >= 0.5 && k < 4 && lampRays(c, b).some(l => l.blur < 3)) {
    const n = lensOf(c).blades;
    const odd = n % 2;
    add(
      'Star rays',
      1,
      `The small aperture turned each lamp into a star with ${b.rays} rays: ${odd ? 'two' : 'one'} for each of the ${n} blades in this lens. An ${odd ? 'even' : 'odd'} number of blades gives ${odd ? 'one ray' : 'two rays'} per blade.`
    );
  }
  const v = out.reduce((a, x) => a * (x.k === 'Noise' ? 0.7 + 0.3 * x.v : 0.25 + 0.75 * x.v), 1);
  return { list: out, stars: v > 0.85 ? 3 : v > 0.5 ? 2 : v > 0.2 ? 1 : 0, r, b };
}
/* Everything a goal check may look at. at(key) is the blur of a named thing in pixels on a 1080 px wide photo; under 1 is truly sharp, under 3 looks sharp.
   seen(key): the middle of a named thing is inside the photo, not at its very edge. across(key): where it stands in the photo, from 0 at the left to 1 at the right.
   goal: a brief or lesson is about the main subject unless it names another in cam.subj, wherever the focus point is. */
export function lookAt(c, goal) {
  if (goal && !c.subj) {
    c = Object.assign({}, c, { subj: 'main' });
  }
  const { r, sub } = judgeSubject(c);
  const b = blursOf(c, r);
  const s = SCENES[c.scene];
  const named = k => (s.subs || {})[k] || mainSubject(c);
  return {
    c,
    r,
    b,
    s,
    rev: reviewPhoto(c),
    sub,
    at: k => Math.abs(s.zmin / named(k).z - b.fo.q) * b.k * 1080,
    across: k => pictureToView(c, named(k).x, named(k).y)[0],
    seen: k => pictureToView(c, named(k).x, named(k).y).every(p => p > 0.03 && p < 0.97)
  };
}
