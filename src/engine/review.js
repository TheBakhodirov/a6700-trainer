/* Looks at a photo the way a teacher would, and says what worked and what to change. */

import { SCENES } from '../content/scenes.js';
import { blursOf } from './blur.js';
import { photosOf } from './drive.js';
import { resolveExposure } from './exposure.js';
import { isTracking, nearLimit, subjectOf } from './focus.js';
import { inPhoto, isGone, mainSubject, pictureToView, thingsOf } from './framing.js';
import { lampEffect } from './lamp.js';
import { isCloseUp, lensOf } from './lenses.js';
import { thingInSpot } from './metering.js';
import { lampRays } from './renderer.js';
import { SHUTTERS } from './scales.js';

/* The exposure as seen by the thing the photo is judged on. A named thing may be brighter than the main subject by ev third-stops,
   like a view through a window; then off is the error for that thing. The meter, zebra and warnings still show the whole scene, as on the camera.
   Joined photos count with the grainiest ISO and the slowest shutter among them, so that a goal such as “1/500 or faster” holds for each of them. */
function judgeSubject(c) {
  const r = resolveExposure(c);
  const sub = subjectOf(c);
  if (!sub.ev && !c.joined) {
    return { sub, r };
  }
  const seen = Object.assign({}, r, { off: lightOn(c, sub) });
  if (c.joined) {
    const { T, Tv } = slowest(c);
    Object.assign(seen, { S: grainiest(c), T, Tv });
  }
  return { sub, r: seen };
}
/* How much too bright (+) or too dark (−) a thing is in this photo, in third-stops. When photos were joined, a thing between the darkest and the brightest of them is right. */
function lightOn(c, thing) {
  const all = photosOf(c).map(p => resolveExposure(p).off + (thing.ev || 0));
  const least = Math.min(...all);
  const most = Math.max(...all);
  return least > 0 ? least : most < 0 ? most : all.length > 1 ? 0 : least;
}
const grainiest = c => Math.max(...photosOf(c).map(p => resolveExposure(p).S));
const slowest = c =>
  photosOf(c)
    .map(resolveExposure)
    .reduce((a, b) => (b.Tv > a.Tv ? b : a));
/* Joined photos are as steady as the one that took longest. */
const blursIn = (c, r) => blursOf(c, c.joined ? slowest(c) : r);
/* What the metering mode has to do with the brightness of this photo: {m: what it did, fix}, or null when it is not the reason.
   r: the exposure as the subject sees it. */
function meterWords(c, r, sub) {
  if (r.read == null || c.joined || (c.mode === 'M' && !c.auto)) {
    return null;
  }
  const name = u => u.short || u.n;
  const are = sub.pl && !sub.short ? 'are' : 'is';
  const fooled = r.read - (sub.ev || 0); // how much too bright (+) or too dark (−) the camera believed the subject to be
  const multi = r.multi - (sub.ev || 0); // the same in Multi
  const seen = c.meter === 'spot' ? thingInSpot(c) : null;
  const hit = seen && seen.n === sub.n;
  if (Math.abs(r.off) <= 2) {
    // Right, where Multi would have been wrong
    if (Math.abs(c.ec - multi) <= 2) {
      return null;
    }
    return hit
      ? { m: `Spot metering read ${name(sub)} and left out the rest.` }
      : c.meter === 'highlight'
        ? { m: 'Highlight metering kept the brightest parts from turning white.' }
        : null;
  }
  const dark = r.off < 0;
  if (dark !== fooled > 0 || Math.abs(fooled) <= Math.max(2, Math.abs(c.ec), Math.abs(multi) + 1)) {
    return null;
  }
  const comp = `Turn exposure compensation ${dark ? 'up' : 'down'}`;
  if (hit) {
    return {
      m: `Spot metering turns whatever it reads into middle grey, and ${name(sub)} ${are} ${dark ? 'brighter' : 'darker'} than that.`,
      fix: comp + '.'
    };
  }
  return {
    spot: {
      m: `Spot metering read ${seen ? name(seen) : `something ${dark ? 'bright' : 'dark'}`}, not ${name(sub)}.`,
      fix: `Put the spot on ${name(sub)}.`
    },
    center: {
      m: `Center metering counts the middle of the frame most, and it is ${dark ? 'bright' : 'dark'} there.`,
      fix: comp + ', or use Multi.'
    },
    average: {
      m: `Entire Screen Avg. counts everything the same, and most of this frame is ${dark ? 'bright' : 'dark'}.`,
      fix: comp + '.'
    },
    highlight: {
      m: `Highlight metering looked after the brightest parts, not ${name(sub)}.`,
      fix: comp + `, or put Spot metering on ${name(sub)}.`
    }
  }[c.meter];
}
/* Tracking looked at something else, or at nothing. */
const trackingWords = (c, sub) =>
  c.track === 'lost'
    ? `Tracking lost its subject at the edge of the photo. Start again on ${sub.n}.`
    : isTracking(c)
      ? `Tracking follows something else. Start it on ${sub.n}.`
      : `Tracking had not begun. Start it on ${sub.n}.`;
/* How far the brightness may be off, from and to, in third-stops. A task that asks for a dark or a bright photo brings its own two numbers, see asks in exposure.js. */
const USUAL = [-2.1, 2.1];
const stopsWords = n => (n.toFixed(1) === '1.0' ? 'one stop' : `about ${n.toFixed(1)} stops`);
/* The subject of a task is outside the photo. */
export const notThere = sub => `${sub.n[0].toUpperCase() + sub.n.slice(1)} ${sub.pl ? 'are' : 'is'} not in the photo.`;
/* judge a photo: list of {k, v: 1 good, .5 so-so, 0 bad, m: message, fix, why: what the metering mode did well} */
export function reviewPhoto(c) {
  const s = SCENES[c.scene];
  const { r, sub } = judgeSubject(c);
  const b = blursIn(c, r);
  const out = [];
  const add = (k, v, m, fix, why) => out.push({ k, v, m, fix, why });
  const { tone, trails } = c.asks || {};
  const [from, to] = tone || USUAL;
  const e = (r.off - (from + to) / 2) / 3;
  const S = sub.n;
  const who = s.who || 'the subject';
  const Who = who[0].toUpperCase() + who.slice(1);
  const hand = c.mode === 'M' && !c.auto;
  const end = r.warn && e > 0 === /bright/.test(r.warn); // end: no setting is left in this direction
  const light =
    r.blind && !hand
      ? 'The light meter does not reach this far down. Use M mode with a fixed ISO and judge the photo itself.'
      : e > 0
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
  const beyond = Math.max(from - r.off, r.off - to);
  const right = beyond <= 0;
  const by = end || r.blind || tone ? null : meterWords(c, r, sub);
  add(
    'Brightness',
    right ? 1 : beyond <= 2.1 ? 0.5 : 0,
    (right
      ? tone
        ? `The mood is right: ${stopsWords(Math.abs(r.off) / 3)} ${r.off < 0 ? 'darker' : 'brighter'} than usual.`
        : c.joined
          ? 'Joined, the photos hold the brightness of this place.'
          : 'Exposure looks right.'
      : `About ${Math.abs(e).toFixed(1)} stops too ${e > 0 ? 'bright' : 'dark'}${tone ? ' for this photo' : ''}.`) + (by ? ' ' + by.m : ''),
    right ? '' : by ? by.fix : light,
    right && by ? by.m : undefined
  );
  const df = b.defocus * 1080;
  const f = b.fo;
  const me = mainSubject(c);
  const main = sub === me || Math.hypot(sub.x - me.x, sub.y - me.y) < 0.02;
  const limit = sub.points ? 1.5 : 3; // a star shows it sooner than anything else
  add(
    'Focus',
    df < limit ? 1 : df < limit + 5 ? 0.5 : 0,
    df < limit ? `Sharp on ${S}.` : `Focus missed ${S}${sub.points && sub.pl ? ', so each of them is a soft disc' : ''}.`,
    df < limit
      ? ''
      : f.lost
        ? 'Autofocus found nothing to hold on to in the dark. Focus by hand on a bright star.'
        : f.close
          ? `This lens cannot focus nearer than ${nearLimit(c) < 1 ? Math.round(nearLimit(c) * 100) + ' cm' : nearLimit(c).toFixed(1) + ' m'}. Step back, or use one that can.`
          : f.manual
            ? `The ring is set too ${f.q > b.qs ? 'near. Turn it to a longer' : 'far. Turn it to a shorter'} distance. Peaking outlines what is sharp.`
            : f.moved && main
              ? `AF-S locked, then ${who} moved. Use AF-C for anything that moves.`
              : c.locked && main && c.af === 'S'
                ? 'AF-S locked on the first photo of the burst. With AF-C the focus follows.'
                : c.area === 'track' && c.af === 'C'
                  ? trackingWords(c, sub)
                  : c.area === 'wide' && !c.eye
                    ? `The camera guessed. ${main ? 'Turn on subject recognition, or place a Spot yourself.' : `Place a Spot on ${S}.`}`
                    : c.area === 'wide' && !main
                      ? `Recognition chose ${s.subj.n}. Place a Spot on ${S}.`
                      : `Put the focus point on ${S}.`
  );
  const here = !b.gone && inPhoto(c, sub);
  if (!here) {
    out.pop(); // nothing to say about focus then
    if (main && isGone(c)) {
      add('Timing', 0, `${Who} is not in the photo.`, `Press while ${who} is in the frame${c.pan ? '' : ', or pan along'}.`);
    } else if (b.gone) {
      // asked for: in a free photo, whoever points the camera elsewhere wanted that place
      add('Framing', 0, notThere(sub), `Zoom out, or move the frame until you see ${sub.pl ? 'them' : 'it'}.`);
    }
  }
  if (s.move && main && here) {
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
      m < 5
        ? ''
        : `Use a faster shutter: ${t.s}${t.s.includes('"') ? '' : ' s'} or quicker ${isCloseUp(s) ? 'this close' : `at ${c.f} mm`}. Stabilization cannot fix this.`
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
      : `${isCloseUp(s) ? 'This close' : `At ${c.f} mm`} your hands need about ${safe ? safe.s.replace('"', '') : '1/4000'} s or faster${c.stab ? '' : ' without SteadyShot. Turn it on'}. Or use a tripod.`
  );
  if (s.sky) {
    const l = b.trail * 1080;
    const t = SHUTTERS.find(x => (l / r.Tv) * x.v < 1.2);
    if (trails) {
      add(
        'Stars',
        l > 2.4 ? 1 : 0.5,
        l > 2.4 ? 'Every star drew a line.' : 'The stars are still points.',
        l > 2.4 ? '' : 'Zoom in, or use a longer time.'
      );
    } else {
      add(
        'Stars',
        l < 1.2 ? 1 : l < 2.4 ? 0.5 : 0,
        l < 1.2 ? 'The sky had no time to move.' : 'The sky turned while the shutter was open, and the stars became short lines.',
        l < 1.2 ? '' : `At ${c.f} mm use ${t.s} or less. A tripod does not help here.`
      );
    }
  }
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
/* Everything a goal check may look at. at(key) is the blur of a named thing in pixels on a 1080 px wide photo; under 1 is truly sharp, under 3 looks sharp, and what is not in the photo is never sharp.
   here: what the photo is judged on is in it.
   light(key): how much too bright (+) or too dark (−) a named thing is, in third-stops.
   seen(key): the middle of a named thing is inside the photo, not at its very edge. across(key) and down(key): where it stands in the photo, from 0 at the left or the top to 1 at the right or the bottom.
   lamp: what the lamp does to the things on the table, see lampEffect() in src/engine/lamp.js. null where there is none.
   goal: a brief or lesson is about the main subject unless it names another in cam.subj, wherever the focus point is. */
export function lookAt(c, goal) {
  if (goal && !c.subj) {
    c = Object.assign({}, c, { subj: 'main' });
  }
  const { r, sub } = judgeSubject(c);
  const b = blursIn(c, r);
  const here = !b.gone && inPhoto(c, sub);
  if (!here) {
    b.defocus = 1; // what is not in the photo cannot be sharp in it
  }
  const s = SCENES[c.scene];
  const named = k => thingsOf(c)[k] || mainSubject(c);
  const missing = k => (b.gone && !(s.subs || {})[k]) || !inPhoto(c, named(k));
  return {
    c,
    r,
    b,
    s,
    rev: reviewPhoto(c),
    sub,
    here,
    lamp: lampEffect(c),
    at: k => (missing(k) ? 1 : Math.abs(s.zmin / named(k).z - b.fo.q) * b.k) * 1080,
    light: k => lightOn(c, named(k)),
    across: k => pictureToView(c, named(k).x, named(k).y)[0],
    down: k => pictureToView(c, named(k).x, named(k).y)[1],
    seen: k => pictureToView(c, named(k).x, named(k).y).every(p => p > 0.03 && p < 0.97)
  };
}
