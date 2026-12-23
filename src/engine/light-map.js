/* How bright every part of a scene is, as a small map that the metering modes measure.
   It is made once, from the pictures of the scene, and stays when the scene itself makes room for another. So measuring needs no graphics chip, and a new scene needs nothing extra. */

import { moves } from './framing.js';

const WIDE = 90;
const HIGH = 60;
const STEP = 3; // how many pixels of the picture, across and down, become one cell of the map
/* The pictures hold light on a scale of stops. The same formula is dec() in shaders.js. */
const LIGHT = Float32Array.from({ length: 256 }, (_, e) => (Math.pow(2, (e / 255) * Math.log2(1 + 60 * 32)) - 1) / 60);
const codeOf = light => Math.round((255 * Math.log2(1 + 60 * light)) / Math.log2(1 + 60 * 32));
const lightMaps = {};

/* rgba: one picture of a layer, 270 × 180. Returns {v: light, a: how much of the cell the layer covers}, both 0 to 255. */
export function lightCells(rgba) {
  const v = new Uint8Array(WIDE * HIGH);
  const a = new Uint8Array(WIDE * HIGH);
  for (let row = 0; row < HIGH; row++) {
    for (let column = 0; column < WIDE; column++) {
      let light = 0;
      let cover = 0;
      for (let i = 0; i < STEP * STEP; i++) {
        const o = ((row * STEP + ((i / STEP) | 0)) * WIDE * STEP + column * STEP + (i % STEP)) * 4;
        light += rgba[o + 3] * (LIGHT[rgba[o]] * 0.2126 + LIGHT[rgba[o + 1]] * 0.7152 + LIGHT[rgba[o + 2]] * 0.0722);
        cover += rgba[o + 3];
      }
      v[row * WIDE + column] = cover ? codeOf(light / cover) : 0;
      a[row * WIDE + column] = cover / (STEP * STEP);
    }
  }
  return { v, a };
}
/* layers: from back to front {n: name, p: poses of tiles {k: place, v, a}}, like the layers of a loaded scene */
export const keepLightMap = (id, layers) => (lightMaps[id] = layers);
export const hasLightMap = id => !!lightMaps[id];

/* The cell of a layer at a place in the picture, from the closest view that shows it. */
function cellAt(c, layer, x, y) {
  const goes = moves(c.scene, layer.n);
  const size = (goes && c.ms) || 1;
  const u0 = goes ? 0.5 + (x - 0.5 - (c.mx || 0)) / size : x;
  const v0 = goes ? 0.5 + (y - 0.5 - (c.my || 0)) / size : y;
  let tile = null;
  let o = 0;
  for (const t of layer.p[(c.pose || 0) % layer.p.length]) {
    const u = (u0 - t.k[0]) * t.k[2] + 0.5;
    const v = (v0 - t.k[1]) * t.k[2] + 0.5;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1 && (!tile || t.k[2] > tile.k[2])) {
      tile = t;
      o = Math.min(HIGH - 1, (v * HIGH) | 0) * WIDE + Math.min(WIDE - 1, (u * WIDE) | 0);
    }
  }
  return tile && { light: LIGHT[tile.v[o]], cover: tile.a[o] / 255 };
}
/* The light at a place in the picture, with everything that stands there from front to back. */
export function lightAt(c, x, y) {
  const layers = lightMaps[c.scene];
  let light = 0;
  let open = 1; // how much of the things behind can still be seen
  for (let i = layers.length - 1; i >= 0 && open > 0.02; i--) {
    const cell = cellAt(c, layers[i], x, y);
    if (cell) {
      const cover = i ? cell.cover : 1;
      light += open * cover * cell.light;
      open *= 1 - cover;
    }
  }
  return light;
}
/* The number of the layer that is in front at this place. 0 is the background. */
export function frontLayer(c, x, y) {
  const layers = lightMaps[c.scene] || [];
  for (let i = layers.length - 1; i > 0; i--) {
    const cell = cellAt(c, layers[i], x, y);
    if (cell && cell.cover > 0.5) {
      return i;
    }
  }
  return 0;
}
