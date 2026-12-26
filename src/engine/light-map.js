/* How bright every part of a scene is, as a small map that the metering modes measure.
   It is made once, from the pictures of the scene, and stays when the scene itself makes room for another. So measuring needs no graphics chip, and a new scene needs nothing extra. */

import { moves } from './framing.js';
import { lampMix } from './lamp.js';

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
/* layers: from back to front {n: name, p: poses of tiles {k: place, v, a}}, like the layers of a loaded scene. lamps: the light of the lamp alone in every place, for the first layer of a scene that has one */
export const keepLightMap = (id, layers) => (lightMaps[id] = layers);
export const hasLightMap = id => !!lightMaps[id];

/* A layer as the photo shows it now: its pose, and how far it has moved. */
const layerNow = (c, layer) => ({
  goes: moves(c.scene, layer.n),
  size: c.ms || 1,
  mx: c.mx || 0,
  my: c.my || 0,
  tiles: layer.p[(c.pose || 0) % layer.p.length]
});
/* The cell of such a layer at a place in the picture, from the closest view that shows it. The answer is in foundTile and foundCell, because this runs thousands of times for one photo. */
let foundTile = null;
let foundCell = 0;
function findCell(layer, x, y) {
  const u0 = layer.goes ? 0.5 + (x - 0.5 - layer.mx) / layer.size : x;
  const v0 = layer.goes ? 0.5 + (y - 0.5 - layer.my) / layer.size : y;
  foundTile = null;
  for (const t of layer.tiles) {
    const k = t.k;
    const u = (u0 - k[0]) * k[2] + 0.5;
    const v = (v0 - k[1]) * k[2] + 0.5;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1 && (!foundTile || k[2] > foundTile.k[2])) {
      foundTile = t;
      foundCell = Math.min(HIGH - 1, (v * HIGH) | 0) * WIDE + Math.min(WIDE - 1, (u * WIDE) | 0);
    }
  }
  return foundTile;
}
/* mix.more: the light of the other lamps, {n: picture, much} */
const lit = ({ parts, lamp, card, more }, tile, cell) =>
  more.reduce((sum, l) => sum + l.much * LIGHT[tile.lamps[l.n][cell]], 0) +
  parts[0] * LIGHT[tile.v[cell]] +
  parts[1] * LIGHT[tile.lamps[lamp][cell]] +
  parts[2] * LIGHT[tile.lamps[card][cell]];
/* Returns a function (x, y) for the light at a place in the picture, with everything that stands there from front to back.
   A metering mode asks for hundreds of places, so what is the same for all of them is worked out once. */
export function lightReader(c) {
  const layers = lightMaps[c.scene].map(l => layerNow(c, l));
  const found = lampMix(c);
  const mix = found && { ...found, more: found.more.map(({ n, w }) => ({ n, much: w[0] * 0.2126 + w[1] * 0.7152 + w[2] * 0.0722 })) };
  return (x, y) => {
    let light = 0;
    let open = 1; // how much of the things behind can still be seen
    for (let i = layers.length - 1; i >= 0 && open > 0.02; i--) {
      if (findCell(layers[i], x, y)) {
        const cover = i ? foundTile.a[foundCell] / 255 : 1;
        light += open * cover * (mix && foundTile.lamps ? lit(mix, foundTile, foundCell) : LIGHT[foundTile.v[foundCell]]);
        open *= 1 - cover;
      }
    }
    return light;
  };
}
/* The number of the layer that is in front at this place. 0 is the background. */
export function frontLayer(c, x, y) {
  const layers = lightMaps[c.scene] || [];
  for (let i = layers.length - 1; i > 0; i--) {
    if (findCell(layerNow(c, layers[i]), x, y) && foundTile.a[foundCell] / 255 > 0.5) {
      return i;
    }
  }
  return 0;
}
