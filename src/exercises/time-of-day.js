/* The same place from midday to night. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { slider } from '../ui/controls.js';
import { pictureFailed } from '../ui/pictures.js';

export function timeExercise(w) {
  const L = [
    'Midday: hard and neutral',
    'Late afternoon: warmer, longer shadows',
    'Golden hour: low, warm and soft',
    'Sunset: the sky becomes the subject',
    'Blue hour: cool and even'
  ];
  const e = fromHtml(
    '<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" style="cursor:default" role="img" aria-label="The bay at the chosen time"></canvas></div><b class="nm"></b></div>'
  );
  const x = $('canvas', e).getContext('2d');
  let im = [];
  const s = slider('Time', 0, 400, 0, v => {
    v /= 100;
    const a = Math.floor(v);
    const f = v - a;
    $('.nm', e).textContent = L[Math.round(v)];
    if (!im.length) {
      return;
    }
    x.globalAlpha = 1;
    x.drawImage(im[a], 0, 0, 720, 480);
    if (f > 0.01) {
      x.globalAlpha = f;
      x.drawImage(im[a + 1], 0, 0, 720, 480);
    }
  });
  e.append(s);
  w.append(e);
  Sim.pictures('series')
    .then(async P => {
      im = await Promise.all([0, 1, 2, 3, 4].map(i => Sim.image(P['time_' + i])));
      s.go();
    })
    .catch(pictureFailed(e));
  s.go();
}
