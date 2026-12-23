/* The hole in the lens, opening and closing. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { slider } from '../ui/controls.js';

export function irisExercise(w) {
  const e = fromHtml(
    '<div class="cam"><svg viewBox="0 0 400 300" role="img" aria-label="Lens aperture"><defs><radialGradient id="ig"><stop offset="0" stop-color="#fff9e8"/><stop offset="1" stop-color="#ffd58a"/></radialGradient></defs><circle cx="200" cy="150" r="140" fill="#212121"/><circle cx="200" cy="150" r="122" fill="url(#ig)"/><g class="bl"></g><circle cx="200" cy="150" r="131" fill="none" stroke="#404040" stroke-width="18"/></svg><div class="row sp"><span class="big"></span><span class="lt"></span></div></div>'
  );
  const g = $('.bl', e);
  const s = slider('Aperture', 0, 24, 9, v => {
    const N = Sim.apertures[v];
    const r = (118 * 1.4) / N.v;
    const p = [...Array(9)].map((_, i) => {
      const a = (i / 9) * 6.2832 + v * 0.03;
      return [200 + Math.cos(a) * r, 150 + Math.sin(a) * r];
    });
    g.innerHTML = p
      .map((q, i) => {
        const n = p[(i + 1) % 9];
        const a = (i / 9) * 6.2832 + v * 0.03;
        const o = k => `${200 + Math.cos(a + k) * 126},${150 + Math.sin(a + k) * 126}`;
        return `<path d="M${q} L${n} L${o(1.45)} A126 126 0 0 0 ${o(0.35)} Z" fill="${i % 2 ? '#313131' : '#3b3b3b'}" stroke="#101010" stroke-width="1.500"/>`;
      })
      .join('');
    $('.big', e).textContent = N.s;
    const st = (N.i - 3) / 3;
    $('.lt', e).textContent = st < 0.1 ? 'Wide open: all the light' : `1/${Math.round(Math.pow(2, st))} of the light at f/1.4`;
  });
  e.append(s);
  s.go();
  w.append(e);
}
