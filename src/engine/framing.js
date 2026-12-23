/* Which part of the picture the lens shows, and what is at a given place in it. */

import { SCENES } from '../content/scenes.js';
import { sizeOf } from './lenses.js';
import { loadedScenes } from './loaded.js';
import { clamp } from './scales.js';

/* Does this layer go along with the main subject? A cyclist has several: shadow, wheels, rider. */
export const moves = (id, layer) => [].concat(SCENES[id].mover || []).includes(layer);
/* A photographer who pans turns with a subject that passes, so the frame goes along with it by this much. */
export const follow = c => (c.pan && SCENES[c.scene].passes && c.mx) || 0;
export function cropOf(c) {
  // where the zoomed frame sits inside the full picture
  const s = SCENES[c.scene];
  const z = s.macro ? Math.max(1, sizeOf(c) / s.macro) : s.fix ? 1 : c.f / s.f0;
  const h = 0.5 / z;
  let cx = 0.5;
  let cy = 0.5;
  if (z > 1.02 && c.cx != null) {
    cx = clamp(c.cx + follow(c), h, 1 - h);
    cy = clamp(c.cy, h, 1 - h);
  } // framed by hand
  else if (z > 1.02) {
    const o = c.subj && s.subs && thingsOf(c)[c.subj];
    const u = o || s.subj;
    const e = s.lab || s.whole ? Math.min(0.06, 0.13 / z) : 0.06;
    let x = u.x;
    let y = u.y + (s.lab ? s.aim || 0 : 0.02);
    if (!o && s.whole) {
      const near = clamp((z / s.whole.zoom - 1) / 0.6, 0, 1);
      x = s.whole.x + (x - s.whole.x) * near;
      y = s.whole.y + (y - s.whole.y) * near;
    } // all of it as long as it fits, then closer to the main subject
    cx = clamp(x + e * (u.x < 0.5 ? 1 : -1) + follow(c), h, 1 - h);
    cy = clamp(y, h, 1 - h);
    if (!o && (s.water === 1 || s.cars)) {
      cy = clamp(0.5, h, 1 - h);
    }
  }
  return { z, cx, cy };
}
export const viewToPicture = (c, x, y) => {
  const k = cropOf(c);
  return [k.cx + (x - 0.5) / k.z, k.cy + (y - 0.5) / k.z];
};
export const pictureToView = (c, x, y) => {
  const k = cropOf(c);
  return [(x - k.cx) * k.z + 0.5, (y - k.cy) * k.z + 0.5];
};
/* A layer may exist in several poses (a dog that looks up), and every pose in several tiles: the whole picture first, then closer views of a part.
   A tile is {c, d: textures, k: [centre x, centre y, zoom] in the whole picture, lo, hi: the inverse distances that black and white stand for, whole: it holds the complete object, free: the sides (left, top, right, bottom) beyond which there is nothing more of it}. */
const tilesOfPose = (l, p) => l.p[(p || 0) % l.p.length];
export function tileFor(l, k, p) {
  const h = 0.5 / k.z;
  const P = tilesOfPose(l, p);
  let b = P[0];
  for (const t of P) {
    const H = 0.5 / t.k[2] + 1e-4;
    const e = t.free || [];
    const dx = k.cx - t.k[0];
    const dy = k.cy - t.k[1];
    const inside = (e[0] || h - dx <= H) && (e[1] || h - dy <= H) && (e[2] || h + dx <= H) && (e[3] || h + dy <= H);
    if ((inside || t.whole) && t.k[2] > b.k[2] && (inside || t.k[2] < k.z * 6)) {
      b = t;
    }
  }
  return b;
}
export function layerAt(id, x, y, pose, m) {
  // the nearest layer at this point: its name, its inverse distance, and whether it is the background. m: how the mover moved, [mx, my, ms]
  const L = loadedScenes[id];
  if (!L) {
    return null;
  }
  for (let i = L.layers.length - 1; i >= 0; i--) {
    const l = L.layers[i];
    const P = tilesOfPose(l, pose);
    const [dx, dy, size = 1] = m && moves(id, l.n) ? m : [0, 0];
    const x0 = 0.5 + (x - 0.5 - dx) / size;
    const y0 = 0.5 + (y - 0.5 - dy) / size;
    let g = null;
    let o = 0;
    for (const t of P) {
      const u = (x0 - t.k[0]) * t.k[2] + 0.5;
      const v = (y0 - t.k[1]) * t.k[2] + 0.5;
      if (u < 0 || u > 1 || v < 0 || v > 1) {
        continue;
      }
      if (!g || t.k[2] > g.k[2]) {
        g = t;
        o = Math.round(v * (L.gh - 1)) * L.gw + Math.round(u * (L.gw - 1));
      }
    }
    if (g && (i === 0 || g.a[o] > 120)) {
      return { n: l.n, q: Math.max((g.lo + (g.q[o] / 255) * (g.hi - g.lo)) * size, 0.0008), back: !i };
    }
  }
  return null;
}
export const depthAt = (id, x, y, p, m) => {
  const l = layerAt(id, x, y, p, m);
  return l && l.q;
};
export const clampToView = (c, x, y) => {
  const k = cropOf(c);
  const e = 0.48 / k.z;
  return [clamp(x, k.cx - e, k.cx + e), clamp(y, k.cy - e, k.cy + e)];
};
/* A thing after the mover went a little (mx, my) and came nearer (ms). */
const moved = (c, u) => {
  const size = c.ms || 1;
  return c.mx || c.my || size !== 1
    ? Object.assign({}, u, { x: 0.5 + (u.x - 0.5) * size + c.mx, y: 0.5 + (u.y - 0.5) * size + c.my, z: u.z / size })
    : u;
};
/* The main subject where it is right now: some scenes have several poses, each with its own place. */
export const mainSubject = c => {
  const s = SCENES[c.scene];
  const p = s.poses && s.poses[(c.pose || 0) % s.poses.length];
  const u = p ? p._ || (p._ = Object.assign({}, s.subj, p)) : s.subj;
  return moved(c, u);
};
/* Is this thing inside the frame? */
export const inFrame = (c, u) => pictureToView(c, u.x, u.y).every(p => p > 0 && p < 1);
/* Is at least a part of it in the photo? An eye has to be there itself. Of a tower, a waterfall or a row of posts much is still there when their middle is a little outside, and stars are everywhere in the sky. */
export const inPhoto = (c, u) => {
  if (u.points) {
    return true;
  }
  const s = SCENES[c.scene];
  const [x, y] = pictureToView(c, u.x, u.y);
  if (s.place && u.n === s.subj.n) {
    return x > -0.3 && x < 1.3 && y > -0.3 && y < 1.3;
  }
  const r = (u.of ? 0 : u.r || 0.035) * cropOf(c).z;
  return x > -r && x < 1 + r && y > -1.5 * r && y < 1 + 1.5 * r;
};
/* Someone who passes is not there yet, or already gone. */
export const isGone = c => {
  const s = SCENES[c.scene];
  const size = c.ms || 1;
  const w = s.whole && { x: 0.5 + (s.whole.x - 0.5) * size + (c.mx || 0), y: 0.5 + (s.whole.y - 0.5) * size + (c.my || 0) };
  return !!s.passes && !inFrame(c, mainSubject(c)) && !(w && inFrame(c, w));
};
/* The other named things of the scene, where they are right now: what is marked as goes moves along with the subject, and a pose may keep them at another distance. */
export const thingsOf = c => {
  const s = SCENES[c.scene];
  const p = s.poses && s.poses[(c.pose || 0) % s.poses.length].subs;
  if (!s.subs || !Object.values(s.subs).some(u => u.goes)) {
    return s.subs || {};
  }
  return Object.fromEntries(Object.entries(s.subs).map(([k, u]) => [k, u.goes ? moved(c, Object.assign({}, u, p && p[k])) : u]));
};
