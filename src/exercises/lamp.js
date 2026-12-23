/* Move a lamp around a head. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { slider } from '../ui/controls.js';

const LAMP_NOTES = [
  'Front light: even, flat, few shadows',
  'Three-quarter light: the classic portrait light',
  'Side light: strong shape and texture',
  'Back side light: a bright edge, dark front',
  'Back light: a glowing outline',
  'Back side light: a bright edge, dark front',
  'Side light: strong shape and texture',
  'Three-quarter light: the classic portrait light'
];
export function lightExercise(w, c) {
  const e = fromHtml(
    '<div class="cam"><div class="grid" style="--m:240px;gap:14px;align-items:center"><canvas width="440" height="440" style="width:100%;border-radius:8px;aspect-ratio:1" role="img" aria-label="Subject under the lamp"></canvas><div><svg viewBox="0 0 240 240" style="touch-action:none;cursor:pointer;max-height:260px;margin:auto" role="img" aria-label="Lamp position seen from above"><circle cx="120" cy="120" r="88" fill="none" stroke="#535353" stroke-width="2" stroke-dasharray="4 6"/><circle cx="120" cy="120" r="17" fill="#d9d9d9"/><path d="M120 142l-6-9h12z" fill="#d9d9d9"/><path d="M106 214h28v-14h-7v-6h-14v6h-7z" fill="#f2f2f2"/><g class="lm"><circle r="19" fill="#fff1cf"/><circle r="29" fill="#fff1cfb33"/></g></svg><p class="nm" style="margin:8px 0 0;min-height:3em"></p></div></div></div>'
  );
  const cv = $('canvas', e);
  const x = cv.getContext('2d');
  const sv = $('svg', e);
  const im = {};
  let k = 1;
  let soft = c.soft ? 0 : 1;
  w.append(e);
  const up = () => {
    const a = Math.PI / 2 - (k * Math.PI) / 4;
    $('.lm', e).setAttribute('transform', `translate(${120 + Math.cos(a) * 88} ${120 + Math.sin(a) * 88})`);
    $('.nm', e).textContent = LAMP_NOTES[k];
    const p = im[`${k}_${soft}`];
    if (p) {
      x.drawImage(p, 0, 0, 440, 440);
    }
    const i = $('input', e);
    if (i) {
      i.value = k;
    }
  };
  const at = q => {
    const r = sv.getBoundingClientRect();
    const a = Math.atan2(q.clientY - r.top - r.height / 2, q.clientX - r.left - r.width / 2);
    const n = ((Math.round((Math.PI / 2 - a) / (Math.PI / 4)) % 8) + 8) % 8;
    if (n !== k) {
      k = n;
      playSound('tick');
      up();
    }
  };
  let d = false;
  sv.addEventListener('pointerdown', q => {
    d = true;
    sv.setPointerCapture(q.pointerId);
    at(q);
  });
  sv.addEventListener('pointermove', q => d && at(q));
  sv.addEventListener('pointerup', () => (d = false));
  e.append(
    slider('Lamp position', 0, 7, 1, v => {
      k = v;
      up();
    })
  );
  if (c.soft) {
    const t = fromHtml(
      '<div class="tabs"><button type="button">Small, hard lamp</button><button type="button">Large, soft lamp</button></div>'
    );
    $$('button', t).forEach(
      (b, i) =>
        (b.onclick = () => {
          soft = i;
          $$('button', t).forEach((q, j) => q.setAttribute('aria-pressed', i === j));
          up();
        })
    );
    $$('button', t)[0].setAttribute('aria-pressed', true);
    e.append(t);
  }
  Sim.pictures('series')
    .then(P =>
      Promise.all([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [0, 1].map(async s => (im[`${i}_${s}`] = await Sim.image(P[`light_${i}_${s}`])))))
    )
    .then(up)
    .catch(() => ($('.nm', e).textContent = 'Pictures did not load'));
  up();
}
