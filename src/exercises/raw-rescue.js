/* What a RAW file can bring back. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { slider } from '../ui/controls.js';
import { pictureFailed } from '../ui/pictures.js';

export function rescueExercise(w) {
  const e = fromHtml(
    '<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" style="cursor:default" role="img" aria-label="JPEG on the left, RAW on the right"></canvas><div class="osd"><div class="t"><span>JPEG</span><span>RAW</span></div></div></div></div>'
  );
  const x = $('canvas', e).getContext('2d');
  let J;
  let R;
  const s = slider('Brighten', 0, 40, 0, (v, t) => {
    t.textContent = `+${(v / 10).toFixed(1)} stops`;
    if (!J) {
      return;
    }
    const g = Math.pow(2, v / 10 / 2.2);
    const o = x.createImageData(720, 480);
    const d = o.data;
    for (let i = 0; i < d.length; i += 4) {
      const L = (i / 4) % 720 < 359;
      for (let c = 0; c < 3; c++) {
        d[i + c] = L ? J[i + c] * g : R[i + c] * g;
      }
      if ((i / 4) % 720 >= 359 && (i / 4) % 720 <= 360) {
        d[i] = d[i + 1] = d[i + 2] = 255;
      }
      d[i + 3] = 255;
    }
    x.putImageData(o, 0, 0);
  });
  e.append(s);
  w.append(e);
  Sim.pictures('series')
    .then(async P => {
      const im = await Sim.image(P.time_2);
      const c = document.createElement('canvas');
      c.width = 720;
      c.height = 480;
      const y = c.getContext('2d', { willReadFrequently: true });
      y.drawImage(im, 0, 0, 720, 480);
      const a = y.getImageData(0, 0, 720, 480);
      const k = Math.pow(2, -4 / 2.2);
      R = new Float32Array(a.data.length);
      for (let i = 0; i < R.length; i++) {
        R[i] = i % 4 === 3 ? 255 : Math.max(0, a.data[i] * k + (Math.random() - 0.5) * 1.6);
      }
      for (let i = 0; i < R.length; i++) {
        if (i % 4 < 3) {
          a.data[i] = Math.max(0, a.data[i] * k + (Math.random() - 0.5) * 3);
        }
      }
      y.putImageData(a, 0, 0);
      const q = await Sim.image(c.toDataURL('image/jpeg', 0.55));
      y.drawImage(q, 0, 0);
      J = y.getImageData(0, 0, 720, 480).data;
      s.go();
    })
    .catch(pictureFailed(e));
  s.go();
}
