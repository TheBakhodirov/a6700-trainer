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
  // the nearest layer at this point: its name and inverse distance
  const L = loadedScenes[id];
  if (!L) {
    return null;
  }
  for (let i = L.layers.length - 1; i >= 0; i--) {
    const l = L.layers[i];
    const P = tilesOfPose(l, pose);
    const [dx, dy] = m && moves(id, l.n) ? m : [0, 0];
    let g = null;
    let o = 0;
    for (const t of P) {
      const u = (x - dx - t.k[0]) * t.k[2] + 0.5;
      const v = (y - dy - t.k[1]) * t.k[2] + 0.5;
      if (u < 0 || u > 1 || v < 0 || v > 1) {
        continue;
      }
      if (!g || t.k[2] > g.k[2]) {
        g = t;
        o = Math.round(v * (L.gh - 1)) * L.gw + Math.round(u * (L.gw - 1));
      }
    }
    if (g && (i === 0 || g.a[o] > 120)) {
      return { n: l.n, q: Math.max(g.lo + (g.q[o] / 255) * (g.hi - g.lo), 0.0008) };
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
/* The main subject where it is right now: some scenes have several poses, each with its own place. */
export const mainSubject = c => {
  const s = SCENES[c.scene];
  const p = s.poses && s.poses[(c.pose || 0) % s.poses.length];
  const u = p ? p._ || (p._ = Object.assign({}, s.subj, p)) : s.subj;
  return c.mx || c.my ? Object.assign({}, u, { x: u.x + c.mx, y: u.y + c.my }) : u;
};
/* The other named things of the scene, where they are right now: what is marked as goes moves along with the subject, and a pose may keep them at another distance. */
export const thingsOf = c => {
  const s = SCENES[c.scene];
  const p = s.poses && s.poses[(c.pose || 0) % s.poses.length].subs;
  const m = c.mx || c.my;
  if (!s.subs || (!p && !m)) {
    return s.subs || {};
  }
  return Object.fromEntries(
    Object.entries(s.subs).map(([k, u]) => {
      const v = Object.assign({}, u, p && p[k]);
      return [k, m && u.goes ? Object.assign(v, { x: v.x + c.mx, y: v.y + c.my }) : v];
    })
  );
};
