/* A phone sensor next to the sensor of the a6700. */

import { THUMBS } from '#assets';
import { $, $$, fromHtml } from '../lib/dom.js';

export function cropExercise(w) {
  const R = [
    ['Phone, main camera', 9.8, 7.3, '#ff9d8f', 'About 72 mm².'],
    ['a6700, APS-C', 23.3, 15.5, '#7fe3bd', 'About 361 mm². Five times the phone.'],
    ['Full frame', 36, 24, '#e7e7e7', 'About 864 mm². Larger and heavier lenses too.']
  ];
  const e = fromHtml(
    `<div class="cam"><svg viewBox="0 0 400 270" role="img" aria-label="Sensor sizes to scale">${R.slice()
      .reverse()
      .map(
        r =>
          `<rect x="${200 - r[1] * 5}" y="${135 - r[2] * 5}" width="${r[1] * 10}" height="${r[2] * 10}" rx="4" fill="${r[3]}22" stroke="${r[3]}" stroke-width="3"/>`
      )
      .join(
        ''
      )}</svg><div class="tabs">${R.map((r, i) => `<button type="button" data-i="${i}">${r[0]}</button>`).join('')}</div><p style="margin:0"></p></div>`
  );
  const rs = $$('rect', e).reverse();
  const im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  im.setAttribute('href', THUMBS.portrait);
  rs[2].after(im);
  const set = i => {
    const r = R[i];
    $$('button', e).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    im.setAttribute('x', 200 - r[1] * 5);
    im.setAttribute('y', 135 - r[2] * 5);
    im.setAttribute('width', r[1] * 10);
    im.setAttribute('height', r[2] * 10);
    $('p', e).textContent = `${r[1]} × ${r[2]} mm. ${r[4]}`;
  };
  $$('button', e).forEach((b, i) => (b.onclick = () => set(i)));
  set(1);
  w.append(e);
}
