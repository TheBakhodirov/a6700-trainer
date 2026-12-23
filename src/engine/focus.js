/* Where the camera focuses. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { resolveExposure } from './exposure.js';
import { clampToView, cropOf, depthAt, inFrame, isGone, layerAt, mainSubject, moves, thingsOf, viewToPicture } from './framing.js';
import { sizeOf } from './lenses.js';
import { beyondReach } from './night.js';

const LOCK_TIME = 0.43; // seconds between the moment AF-S locks and the photo

/* Where autofocus looks: {x, y, q: inverse distance, eye: recognition took over, k: the named thing it landed on}.
   Like the camera, it prefers an object to the gaps around it, unless something else stands in front. */
function aimAutofocus(c) {
  const followed = trackedPlace(c);
  if (followed) {
    return followed;
  }
  const s = SCENES[c.scene];
  const M = thingsOf(c);
  const su = mainSubject(c);
  const main = s.zmin / su.z;
  const eye = { x: su.x, y: su.y, q: main, eye: true };
  const found = c.eye && inFrame(c, su);
  if (c.area === 'wide') {
    if (found) {
      return eye;
    }
    const t = s.trap || { x: 0.5, y: 0.5 };
    const [x, y] = clampToView(c, t.x, t.y);
    return { x, y, q: t.z && x === t.x && y === t.y ? s.zmin / t.z : depthAt(c.scene, x, y, c.pose, [c.mx, c.my, c.ms]) || main };
  }
  const v = cropOf(c);
  const [x, y] = c.fx == null ? viewToPicture(c, 0.5, 0.5) : clampToView(c, c.fx, c.fy);
  const zone = c.area !== 'spot' && c.area !== 'track'; // Tracking that has not begun is a Spot
  const d = depthAt(c.scene, x, y, c.pose, [c.mx, c.my, c.ms]);
  const away = u => Math.hypot(u.x - x, (u.y - y) / 1.5);
  const boxed = u => zone && Math.abs(u.x - x) < 0.17 / v.z && Math.abs(u.y - y) < 0.21 / v.z;
  if (zone && found && boxed(su)) {
    return eye;
  }
  let k = null;
  let best = 9;
  for (const i in M) {
    const u = M[i];
    const e = away(u);
    const r = u.r || 0.07;
    const q = s.zmin / u.z;
    const on = boxed(u) || (e < r && !(d > q + 0.1)) || (e < r * 2.2 && d != null && d > q * 0.6 && Math.abs(d - q) < 0.04);
    if (on && e / r < best) {
      best = e / r;
      k = i;
    }
  }
  return { x, y, k, q: k && (zone || away(M[k]) < (M[k].r || 0.07)) ? s.zmin / M[k].z : d || main };
}
/* Tracking. c.track: null as long as it waits for a start, 'main' while it follows the main subject, the key of another named thing, or 'lost'.
   It works in AF-C only. When the thing leaves the frame, or something nearer hides it, the answer is null. */
function trackedPlace(c) {
  const s = SCENES[c.scene];
  const other = thingsOf(c)[c.track];
  if (c.area !== 'track' || c.af !== 'C' || !(other || c.track === 'main') || beyondReach(c)) {
    return null;
  }
  if (other) {
    return inFrame(c, other) ? { x: other.x, y: other.y, q: s.zmin / other.z, k: c.track } : null;
  }
  const su = mainSubject(c);
  const q = s.zmin / su.z;
  const move = [c.mx, c.my, c.ms];
  const eye = c.eye && inFrame(c, su);
  const x = eye ? su.x : 0.5 + (c.tx - 0.5) * c.ms + c.mx;
  const y = eye ? su.y : 0.5 + (c.ty - 0.5) * c.ms + c.my;
  const front = layerAt(c.scene, x, y, c.pose, move);
  const goes = front && moves(c.scene, front.n);
  if (!inFrame(c, { x, y }) || isGone(c) || (s.mover && front && !goes && front.q > q * 1.15)) {
    return null;
  }
  return eye ? { x, y, q, eye } : { x, y, q: goes ? front.q : q };
}
export const isTracking = c => !!trackedPlace(c);
/* Half-press or tap: Tracking begins with what is in the frame at this place. On nothing in particular it goes on waiting there. */
export function startTracking(c, x, y) {
  Object.assign(c, { fx: x, fy: y, track: null, tx: null, ty: null });
  const s = SCENES[c.scene];
  const move = [c.mx, c.my, c.ms];
  const at = (u, v) => layerAt(c.scene, u, v, c.pose, move);
  const su = mainSubject(c);
  const own = at(su.x, su.y);
  if (beyondReach(c)) {
    return false;
  }
  const near = 0.03 / cropOf(c).z; // a finger on something that moves lands a little beside it
  const on = (u, v, exact) => {
    const l = at(u, v);
    return l && (moves(c.scene, l.n) || (own && !own.back && l.n === own.n && exact));
  };
  const beside = [-1, 1].find(i => on(x + i * near, y));
  const hit = on(x, y, true) ? x : beside && x + beside * near;
  const k = hit ? null : aimAutofocus(c).k;
  if (k) {
    c.track = k;
  } else if (hit || Math.hypot(x - su.x, (y - su.y) / 1.5) < (s.subj.r || 0.07) / 2) {
    c.track = 'main';
    const edge = i => {
      let u = hit;
      while (Math.abs(u - hit) < 0.3 && on(u + i, y)) {
        u += i;
      }
      return u;
    };
    const middle = hit ? (edge(-0.01) + edge(0.01)) / 2 : x; // the frame lies on who moves, not beside them
    c.tx = 0.5 + (middle - 0.5 - c.mx) / c.ms;
    c.ty = 0.5 + (y - 0.5 - c.my) / c.ms;
  }
  return !!c.track;
}
/* Looks after Tracking when something has moved: what is out of the frame is lost, also when it comes back later. Returns true at that moment. */
export function watchTracking(c) {
  if (!c.track || c.track === 'lost' || c.area !== 'track' || trackedPlace(c)) {
    return false;
  }
  c.track = 'lost';
  return true;
}
/* With AF-S, the later photos of a burst have the focus of the first. So the camera looked for it where everything was at that moment. */
const whenLocked = c => {
  if (c.af !== 'S' || !c.locked) {
    return c;
  }
  const [mx, my, ms, pose] = c.locked;
  return Object.assign({}, c, { mx, my, ms, pose, locked: null });
};
export function focusOf(c) {
  // returns {q: inverse distance, x,y in picture, eye, k, moved, lost}
  const s = SCENES[c.scene];
  if (c.af === 'M') {
    const m = c.mf == null ? 0.5 : c.mf;
    const n = nearLimit(c);
    const q = m * m;
    const stop = n && q > s.zmin / n;
    return { q: stop ? s.zmin / n : q, manual: true, close: stop };
  }
  const then = whenLocked(c);
  const a = aimAutofocus(then);
  if (beyondReach(c)) {
    return { x: a.x, y: a.y, q: 1, lost: true };
  } // too dark: it searches from far to near and gives up at the near end
  const on = a.eye || a.k ? null : layerAt(c.scene, a.x, a.y, then.pose, [then.mx, then.my, then.ms]);
  const was = mainSubject(then);
  if (s.move && c.af === 'S' && (a.eye || (!a.k && (on ? moves(c.scene, on.n) : Math.abs(a.q - s.zmin / was.z) < 0.01)))) {
    const now = mainSubject(c);
    const drift = s.drift || s.move * LOCK_TIME;
    let nearer = was.still ? 0 : drift;
    if (then !== c && !now.still && now.z === was.z) {
      nearer += (drift / LOCK_TIME) * c.locked[4]; // a picture that does not show how it came nearer during the burst
    }
    if (nearer || now.z !== was.z) {
      a.q = s.zmin / (s.zmin / a.q + nearer);
      a.moved = true;
    }
  } // it kept moving after the focus locked. Who rides past stays almost equally far away: that is drift, in m
  if (nearLimit(c) && a.q > s.zmin / nearLimit(c)) {
    a.q = s.zmin / nearLimit(c);
    a.close = true;
  } // nearer than this lens can focus
  return a;
}
/* The nearest distance a real lens can focus on, in metres. Scenes measure from the lens, makers from the sensor, so its length is taken off. */
export const nearLimit = c => {
  const l = REAL_LENSES[c.lens];
  return l && !SCENES[c.scene].macro ? Math.max(0.04, l.near(c.f) - (l.l / 1000) * 0.7) : 0;
};
/* The thing a photo is judged on. A scene has one main subject (subj) and may name others (subs).
   c.subj fixes it (any word that is not in subs means the main subject). Otherwise it is the named thing under the focus point,
   or, when focusing by hand, a named thing that came out sharp. */
export function subjectOf(c) {
  const s = SCENES[c.scene];
  const M = thingsOf(c);
  if (c.subj) {
    return M[c.subj] || mainSubject(c);
  }
  if (c.af !== 'M') {
    const a = aimAutofocus(whenLocked(c));
    return a.k ? M[a.k] : mainSubject(c);
  }
  const q = focusOf(c).q;
  const k = blurScale(c, resolveExposure(c), q) * 1080;
  const off = u => Math.abs(s.zmin / u.z - q) * k;
  let best = mainSubject(c);
  if (off(best) >= 3) {
    for (const i in M) {
      if (off(M[i]) < Math.min(3, off(best))) {
        best = M[i];
      }
    }
  }
  return best;
}
export const toMetres = (id, q) => SCENES[id].zmin / Math.max(q, 1e-4);
// blur sizes, in fractions of the frame width
/* fix: the photographer walks so far that the subject fills the same part of the frame, so the distance grows with the focal length. */
/* Thin lens: a point at distance z blurs to f²/N · |1/z − 1/s| · s/(s − f), with s the focus distance. The last factor grows close up. */
export const blurScale = (c, r, q) => {
  const s = SCENES[c.scene];
  if (s.macro) {
    const m = sizeOf(c);
    return ((((c.f / r.Nv) * m) / ((c.f * (1 + 1 / m)) / 1000)) * s.subj.z * s.subj.z) / s.zmin / 23.3;
  }
  return (c.f * (s.fix ? s.f0 : c.f)) / r.Nv / (s.zmin * 1000) / 23.3 / (q && s.lab ? Math.max(0.25, 1 - ((c.f / 1000) * q) / s.zmin) : 1);
};
