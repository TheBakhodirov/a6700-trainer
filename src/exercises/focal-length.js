/* The same portrait from 16 to 300 mm. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { slider } from '../ui/controls.js';
import { pictureFailed } from '../ui/pictures.js';

export function focalExercise(w) {
  const F = [16, 24, 35, 50, 85, 135, 200, 300];
  const e = fromHtml(
    '<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" style="cursor:default" role="img" aria-label="The same subject at different focal lengths"></canvas></div><b class="nm"></b></div>'
  );
  const x = $('canvas', e).getContext('2d');
  let im = [];
  const s = slider('Focal length', 0, 7, 0, v => {
    $('.nm', e).textContent =
      `${F[v]} mm from about ${(F[v] * 0.036).toFixed(1)} m away${v < 2 ? ': stretched, busy' : v < 4 ? ': natural and open' : v < 6 ? ': flattering for faces' : ': the background looms'}`;
    if (im[v]) {
      x.drawImage(im[v], 0, 0, 720, 480);
    }
  });
  e.append(s);
  w.append(e);
  Sim.pictures('series')
    .then(async P => {
      im = await Promise.all(F.map(f => Sim.image(P['focal_' + f])));
      s.go();
    })
    .catch(pictureFailed(e));
  s.go();
}
