/* Draws a finished photo into a canvas. */

import { Sim } from '../engine/index.js';

export async function drawInto(cv, c) {
  await Sim.load(c.scene);
  cv.width = 1080;
  cv.height = 720;
  Sim.draw(cv, c, { w: 1080, shot: true, q: 'full' });
}
