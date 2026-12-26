/* The metering modes: which part of the frame the camera measures, and what it reads there. */

import { clampToView, cropOf, mainSubject, thingsOf, viewToPicture } from './framing.js';
import { frontLayer, hasLightMap, lightReader } from './light-map.js';

/* The names and the order of the a6700. */
export const METERS = { multi: 'Multi', center: 'Center', spot: 'Spot', average: 'Entire Screen Avg.', highlight: 'Highlight' };
export const isMeter = k => Object.hasOwn(METERS, k);

/* The radius of the measured spot, as a part of the photo's width. */
export const SPOT_RADIUS = 0.04;
/* Light in a scene that is correctly exposed: GREY lands in the middle of the histogram, WHITE is just short of pure white. */
const GREY = 0.21;
const WHITE = 1.6;
/* The brightest part of the frame that Highlight keeps. The rest above it may be lamps and glints. */
const BRIGHT_PART = 0.02;
const COLUMNS = 36;
const ROWS = 24;
const BLACK = 0.003; // nothing counts as darker than this
const thirds = x => 3 * Math.log2(Math.max(x, BLACK));

/* Where Spot measures, as a place in the picture. With Spot as the focus area it follows the focus point, like Spot Metering Point on Focus Point Link. With Tracking it stays where that began. With Wide and Zone the camera keeps it in the middle. */
export const spotPoint = c =>
  (c.area === 'spot' || c.area === 'track') && c.fx != null ? clampToView(c, c.fx, c.fy) : viewToPicture(c, 0.5, 0.5);

/* The places that are measured. Center counts the middle of the frame most. */
const GRID = [];
for (let i = 0; i < COLUMNS; i++) {
  for (let j = 0; j < ROWS; j++) {
    const u = (i + 0.5) / COLUMNS;
    const v = (j + 0.5) / ROWS;
    const far = Math.hypot(u - 0.5, (v - 0.5) / 1.5) / 0.2;
    GRID.push([u - 0.5, v - 0.5, 0.35 + 4 * Math.exp(-far * far)]);
  }
}
const DISC = [];
for (let i = -5; i <= 5; i++) {
  for (let j = -5; j <= 5; j++) {
    if (i * i + j * j <= 27) {
      DISC.push([i / 5, j / 5]);
    }
  }
}
/* The average is taken in stops, so a small lamp does not decide about the whole frame.
   In the small circle of Spot, a little dark hair would then count as much as all the skin beside it. So there it is taken from the square roots of the light: more like a real cell, which adds up light. */
function measure(c) {
  const light = lightReader(c);
  const { z, cx, cy } = cropOf(c);
  if (c.meter === 'highlight') {
    const all = Float64Array.from(GRID, ([u, v]) => light(cx + u / z, cy + v / z)).sort();
    return thirds(all[all.length - 1 - Math.round(all.length * BRIGHT_PART)]) - thirds(WHITE);
  }
  let sum = 0;
  let weight = 0;
  if (c.meter === 'spot') {
    const [x, y] = spotPoint(c);
    const r = SPOT_RADIUS / z;
    for (const [i, j] of DISC) {
      sum += Math.sqrt(light(x + i * r, y + j * r * 1.5));
      weight++;
    }
    return thirds((sum / weight) ** 2) - thirds(GREY);
  } else {
    for (const [u, v, middle] of GRID) {
      const w = c.meter === 'center' ? middle : 1;
      sum += w * thirds(light(cx + u / z, cy + v / z));
      weight += w;
    }
  }
  return sum / weight - thirds(GREY);
}
/* One photo asks many times, so the last answer is remembered. */
let lastKey = '';
let lastValue = 0;
/* What the chosen mode reads: how many third-stops this part of the frame is brighter than the camera wants it, so that much darker the photo becomes.
   null for Multi, which works with the bias of the scene, and as long as the pictures of the scene are not there.
   multi: that bias. lift: see sceneLift() in exposure.js. A photo that was taken carries its reading in c.read. */
export function readMeter(c, multi, lift) {
  if (!isMeter(c.meter) || c.meter === 'multi') {
    return null;
  }
  if (Number.isFinite(c.read)) {
    return c.read;
  }
  if (!hasLightMap(c.scene)) {
    return null;
  }
  const { z, cx, cy } = cropOf(c);
  const key = [
    c.scene,
    c.meter,
    z,
    cx,
    cy,
    c.pose,
    c.mx,
    c.my,
    c.ms,
    c.lamp,
    c.soft,
    c.card,
    ...(c.meter === 'spot' ? spotPoint(c) : [])
  ].join();
  if (key !== lastKey) {
    lastKey = key;
    lastValue = measure(c);
  }
  const read = Math.round(lastValue + lift);
  return c.meter === 'highlight' ? Math.max(read, multi) : read; // Highlight protects. It never makes a photo brighter than Multi does
}
/* The named thing that the spot reads, or null. */
export function thingInSpot(c) {
  const [x, y] = spotPoint(c);
  const layer = frontLayer(c, x, y);
  let best = null;
  let near = Infinity;
  for (const u of [mainSubject(c), ...Object.values(thingsOf(c))]) {
    const d = Math.hypot(u.x - x, (u.y - y) / 1.5);
    if (d < near && frontLayer(c, u.x, u.y) === layer && (layer || d < (u.r || 0.07))) {
      best = u;
      near = d;
    }
  }
  return best;
}
