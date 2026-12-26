/* The photos you took in the simulator. */

import { drawInto } from '../camera/draw-into.js';
import { Sim } from '../engine/index.js';
import { isObject } from '../progress/record.js';
import { STORE_KEY, disk } from '../progress/storage.js';
import { whenForgotten } from '../progress/store.js';

/* A photo is {c: settings, i: small picture, e: settings as text, s: stars, t: time, id, f: favourite, v}. The full picture is made again from the settings whenever it is needed.
   v 3 marks photos of the present scenes. Older ones get a new small picture the first time the album opens. */
export const ROLL_MAX = 48;
const photoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export let photoRoll = [];
export function setPhotoRoll(value) {
  return (photoRoll = value);
}
export const keepsakes = { first: {}, best: {} };
export const isPhoto = x =>
  x && x.c && typeof x.c === 'object' && Object.hasOwn(Sim.scenes, x.c.scene) && typeof x.i === 'string' && x.i.startsWith('data:image/');
/* Settings that are a number or not there. All others have a value in every photo, see makeSettings(). */
const MAY_BE_EMPTY = ['cx', 'cy', 'minT', 'read', 'f', 'mag', 'fx', 'fy', 'tx', 'ty', 'mf', 'bias'];
/* A damaged number would stop the album from opening the photo, so the one that every camera starts with takes its place. */
function cleanNumbers(c) {
  const start = Sim.make({ scene: c.scene });
  const o = {};
  for (const k in start) {
    if (MAY_BE_EMPTY.includes(k)) {
      if (c[k] != null && !Number.isFinite(c[k])) {
        o[k] = k === 'f' ? start.f : null;
      }
    } else if (typeof start[k] === 'number' && c[k] !== undefined && !Number.isFinite(c[k])) {
      o[k] = start[k];
    }
  }
  if (c.pose !== undefined && !(Number.isInteger(c.pose) && c.pose >= 0)) {
    o.pose = 0;
  }
  return o;
}
/* Older photos have no metering mode, no drive mode and no Tracking: they were taken with Multi, Single and nothing to follow. What does not exist becomes that, too. */
const cleanSettings = c => {
  const o = cleanNumbers(c);
  if (c.meter !== undefined && !Sim.isMeter(c.meter)) {
    Object.assign(o, { meter: 'multi', read: null });
  }
  if (c.drive !== undefined && !Sim.isDrive(c.drive)) {
    o.drive = 'single';
  }
  if (c.joined && !(c.joined === true && Sim.isDrive(c.drive) && Sim.drives[c.drive].steps)) {
    o.joined = false; // only the photos of a bracket can be joined
  }
  if (c.soft !== undefined && typeof c.soft !== 'boolean') {
    o.soft = false;
  }
  if (c.card !== undefined && typeof c.card !== 'boolean') {
    o.card = false;
  }
  Object.assign(o, Sim.lightsToMend(c));
  if (c.lamp != null && !Sim.isLampPlace(c.lamp)) {
    o.lamp = Sim.make({ scene: c.scene }).lamp;
  }
  if (c.locked && !(Array.isArray(c.locked) && c.locked.length === 5 && c.locked.every(Number.isFinite))) {
    o.locked = null;
  }
  if (c.asks) {
    const { tone, trails } = c.asks;
    o.asks = Array.isArray(tone) && tone.length === 2 && tone.every(Number.isFinite) ? { tone } : trails ? { trails: true } : null;
  }
  const known =
    c.track === 'main' ? Number.isFinite(c.tx) && Number.isFinite(c.ty) : Object.hasOwn(Sim.scenes[c.scene].subs || {}, c.track);
  if (c.track && c.track !== 'lost' && !known) {
    o.track = null;
  }
  return Object.keys(o).length ? Object.assign({}, c, o) : c;
};
export const cleanPhoto = x => ({
  c: cleanSettings(x.c),
  i: x.i,
  e: String(x.e || '')
    .split(' · ')
    .join(', '),
  s: Math.max(0, Math.min(3, +x.s || 0)),
  t: +x.t || 0,
  id: typeof x.id === 'string' ? x.id.replace(/\W/g, '').slice(0, 24) || photoId() : photoId(),
  f: x.f ? 1 : 0,
  v: +x.v || 0
});
try {
  const a = JSON.parse(disk.get(STORE_KEY + '.roll') || '[]');
  if (Array.isArray(a)) {
    photoRoll = a.filter(isPhoto).map(cleanPhoto);
  }
} catch (e) {}
try {
  const k = JSON.parse(disk.get(STORE_KEY + '.keep') || 'null');
  if (isObject(k)) {
    for (const w of ['first', 'best']) {
      if (isObject(k[w])) {
        for (const s in k[w]) {
          if (Sim.scenes[s] && isPhoto(k[w][s])) {
            keepsakes[w][s] = cleanPhoto(k[w][s]);
          }
        }
      }
    }
  }
} catch (e) {}
whenForgotten(() => {
  photoRoll = [];
});
const trimRoll = n => {
  while (photoRoll.length > n) {
    let i = photoRoll.length - 1;
    while (i > 0 && photoRoll[i].f) {
      i--;
    }
    photoRoll.splice(photoRoll[i].f ? photoRoll.length - 1 : i, 1);
  }
}; // favourites go last
export function saveRoll() {
  trimRoll(ROLL_MAX);
  for (let n = photoRoll.length; ; n -= 4) {
    if (disk.set(STORE_KEY + '.roll', JSON.stringify(photoRoll)) || n < 4) {
      break;
    }
    trimRoll(n - 4);
  }
  disk.set(STORE_KEY + '.keep', JSON.stringify(keepsakes));
}
export const makePhoto = sh => ({ c: sh.cfg, i: sh.img, e: sh.exif, s: sh.stars, t: Date.now(), id: photoId(), f: 0, v: 3 });
export const addPhoto = sh => keepPhoto(makePhoto(sh));
export function keepPhoto(p) {
  const k = p.c.scene;
  photoRoll.unshift(p);
  if (!keepsakes.first[k]) {
    keepsakes.first[k] = p;
  }
  if (!keepsakes.best[k] || p.s >= keepsakes.best[k].s) {
    keepsakes.best[k] = p;
  }
  saveRoll();
  return p;
}
export async function redevelop() {
  // photos taken before the scenes became photographs
  const old = photoRoll.concat(Object.values(keepsakes.first), Object.values(keepsakes.best)).filter(x => x.v !== 3);
  if (!old.length) {
    return false;
  }
  const c = document.createElement('canvas');
  const d = document.createElement('canvas');
  d.width = 360;
  d.height = 240;
  for (const x of old) {
    try {
      await drawInto(c, Sim.make(x.c));
      d.getContext('2d').drawImage(c, 0, 0, 360, 240);
      x.i = d.toDataURL('image/jpeg', 0.72);
    } catch (e) {}
    x.v = 3;
  }
  saveRoll();
  return true;
}
