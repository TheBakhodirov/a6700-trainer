/* Tilting the camera up makes a building lean. One wide picture, turned as the camera would turn. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { slider } from '../ui/controls.js';
import { pictureFailed } from '../ui/pictures.js';

/* What the picture `upright` shows, as tangents of the angle from the middle of a level view: half its width, and its top. Made in tools/render/pack_sets.py. */
const SIDE = 1.22;
const TOP = 1.1;
const TIP = 0.53; // the weathercock
const SENSOR = 23.3;
const W = 720;
const H = 480;

export function uprightExercise(w, c, ok) {
  const e = fromHtml(
    '<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" style="cursor:default" role="img" aria-label="A church by the harbour, as the camera sees it"></canvas></div><b class="nm" role="status"></b></div>'
  );
  const x = $('canvas', e).getContext('2d');
  let im = null;
  let done = false;
  let tilt = 0;
  let f = 24;
  const draw = () => {
    const half = SENSOR / 2 / f;
    const a = (tilt / 180) * Math.PI;
    const top = (half / 1.5 - Math.tan(Math.atan(TIP) - a)) / ((half / 1.5) * 2); // where the tip is, from the upper edge
    const all = top > 0.02;
    $('.nm', e).textContent = done
      ? 'Upright, and all of it. Crop the empty foreground later.'
      : !all
        ? 'The top of the tower is missing.'
        : tilt
          ? 'All of it, but the walls lean inwards.'
          : 'Upright, and all of it.';
    if (!im) {
      return;
    }
    /* A camera that only tilts turns every row of the new photo into one row of the level picture, just wider or narrower. */
    const k = im.width / (2 * SIDE);
    for (let j = 0; j < H; j++) {
      const y = (0.5 - (j + 0.5) / H) * 2 * (half / 1.5);
      const z = Math.cos(a) - y * Math.sin(a);
      const v = (TOP - (Math.sin(a) + y * Math.cos(a)) / z) * k;
      const s = (half / z) * k;
      x.drawImage(im, im.width / 2 - s, Math.min(im.height - 1, Math.max(0, v - 0.5)), s * 2, 1, 0, j, W, 1);
    }
    if (all && !tilt && !done) {
      done = true;
      playSound('yes');
      draw();
      ok();
    }
  };
  e.append(
    slider('Tilt up', 0, 15, 0, (v, o) => {
      tilt = v;
      o.textContent = v ? v + '°' : 'level';
      draw();
    }),
    slider('Focal length', 12, 35, 24, (v, o) => {
      f = v;
      o.textContent = v + ' mm';
      draw();
    })
  );
  w.append(e);
  $('label span', e).textContent = 'level';
  e.lastChild.go();
  Sim.pictures('series')
    .then(async P => {
      im = await Sim.image(P.upright);
      draw();
    })
    .catch(pictureFailed(e));
}
