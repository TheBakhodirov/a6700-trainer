/* Where the camera focuses. */

import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { resolveExposure } from './exposure.js';
import { clampToView, cropOf, depthAt, inFrame, layerAt, mainSubject, moves, thingsOf, viewToPicture } from './framing.js';
import { sizeOf } from './lenses.js';
import { beyondReach } from './night.js';

/* Where autofocus looks: {x, y, q: inverse distance, eye: recognition took over, k: the named thing it landed on}.
   Like the camera, it prefers an object to the gaps around it, unless something else stands in front. */
function aimAutofocus(c) {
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
  const zone = c.area !== 'spot';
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
  const a = aimAutofocus(c);
  if (beyondReach(c)) {
    return { x: a.x, y: a.y, q: 1, lost: true };
  } // too dark: it searches from far to near and gives up at the near end
  const on = a.eye || a.k ? null : layerAt(c.scene, a.x, a.y, c.pose, [c.mx, c.my, c.ms]);
  if (
    s.move &&
    !mainSubject(c).still &&
    c.af === 'S' &&
    (a.eye || (!a.k && (on ? moves(c.scene, on.n) : Math.abs(a.q - s.zmin / mainSubject(c).z) < 0.01)))
  ) {
    a.q = s.zmin / (s.zmin / a.q + (s.drift || s.move * 0.43));
    a.moved = true;
  } // it kept moving for 0.43 s after the focus locked. Who rides past stays almost equally far away: that is drift, in m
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
    const a = aimAutofocus(c);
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
