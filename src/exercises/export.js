/* Choose the right size for a purpose. */

import { Sim } from '../engine/index.js';
import { goalList, picturesLost, rangeInput } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

const EXPORT_JOBS = [
  ['A message to your family', 'They look at it on a phone. Small files send quickly.', 1000, 1700, 1400],
  ['Your website or a social post', 'It has to fill a laptop screen, and still load quickly.', 1900, 2600, 2000],
  ['A 20 × 30 cm print', 'Paper needs about 300 pixels for every inch, which is 118 per centimetre.', 3300, 9999, 3540],
  ['A large A3 poster', 'A3 is 42 cm wide. Again, about 118 pixels for every centimetre.', 4700, 9999, 4960]
];
export function exportsExercise(w, c, ok) {
  let n = 0;
  let v = 6000;
  const M = x => {
    const m = (x * x) / 1.5 / 1e6;
    return m < 1 ? m.toFixed(1) : m.toFixed(m < 9.5 ? 1 : 0);
  };
  const e = fromHtml(
    `<div class="cam wx"><div class="vf"><canvas class="v" width="720" height="480" role="img" aria-label="A close look at the photo at the size you chose"></canvas><div class="osd"><div class="b"><span class="m"></span></div></div></div><div class="gb"></div><p class="say" role="status"></p><div class="sl"></div><button class="btn go" type="button">Export at this size</button></div>`
  );
  const x = $('canvas', e).getContext('2d');
  const say = $('.say', e);
  const g = goalList(
    '',
    EXPORT_JOBS.map(j => j[0])
  );
  const won = [];
  $('.gb', e).replaceWith(g.el);
  let im = null;
  const t = document.createElement('canvas');
  // a close look at one part of the photo: how much detail is left once it fills the target
  const paint = () => {
    $('.m', e).textContent = `Close look at ${v} × ${Math.round(v / 1.5)}, ${M(v)} MP`;
    if (!im) {
      return;
    }
    const q = Math.min(1, v / EXPORT_JOBS[n][4]);
    const W = Math.max(40, Math.round(480 * Math.pow(q, 1.5)));
    t.width = W;
    t.height = Math.round(W / 1.5);
    const y = t.getContext('2d');
    y.imageSmoothingQuality = 'high';
    y.drawImage(im, 1500, 370, 480, 320, 0, 0, t.width, t.height);
    x.imageSmoothingEnabled = q > 0.9;
    x.drawImage(t, 0, 0, 720, 480);
  };
  const r = rangeInput(
    'Long side',
    600,
    6000,
    v,
    100,
    k => k + ' pixels',
    k => {
      v = k;
      paint();
    }
  );
  $('.sl', e).append(r.el);
  const ask = () => {
    g.text(`Job ${n + 1} of ${EXPORT_JOBS.length}: ${EXPORT_JOBS[n][0].replace(/^A |^Your /, z => z.toLowerCase())}`);
    say.textContent = EXPORT_JOBS[n][1];
    paint();
  };
  $('.go', e).onclick = () => {
    const [, , lo, hi] = EXPORT_JOBS[n];
    if (v < lo) {
      playSound('no');
      say.textContent = `Too small. Look closely at the boat: the edges turn into blocks. Go larger.`;
      return;
    }
    if (v > hi) {
      playSound('no');
      say.textContent = 'It would look good, but the file is much bigger than a screen can show, so it only loads more slowly. Go smaller.';
      return;
    }
    won[n] = 1;
    g.set(won);
    const last = n === EXPORT_JOBS.length - 1;
    const z = [
      'Good. Plenty for a phone, and quick to send.',
      'Good. About 2000 pixels suits almost every screen.',
      `Good. ${Math.round((v / 30) * 2.54)} pixels for every inch.`,
      'Good. This is a job for all the pixels you have, so do not crop much.'
    ][n];
    playSound(last ? 'yes' : 'tick');
    if (last) {
      say.textContent = z + ' All four files are ready.';
      $('.go', e).disabled = true;
      ok();
    } else {
      n++;
      ask();
      say.textContent = z + ' Next: ' + EXPORT_JOBS[n][1];
    }
  };
  w.append(e);
  ask();
  Sim.pictures('pano')
    .then(async P => {
      im = await Sim.image(P.pano);
      paint();
    })
    .catch(picturesLost(e));
}
