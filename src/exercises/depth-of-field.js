/* How much is sharp, seen from the side. */

import { Sim } from '../engine/index.js';
import { $, fromHtml } from '../lib/dom.js';
import { slider } from '../ui/controls.js';

export function dofExercise(w) {
  const X = m => 40 + (340 * Math.log(1 + m * 1.2)) / Math.log(1 + 30 * 1.2);
  const v = { N: 6, d: 3, f: 50 };
  const e = fromHtml(
    `<div class="cam"><svg viewBox="0 0 400 170" role="img" aria-label="Side view of the sharp zone"><rect class="bn" y="20" height="112" fill="#7fe3bd44" stroke="#7fe3bd" stroke-width="1.500"/><path d="M10 78h16v-6h10v6h2v26H10z" fill="#f2f2f2"/><path d="M30 132H392" stroke="#5e5e5e" stroke-width="2"/>${[1, 2, 5, 10, 20].map(m => `<text x="${X(m)}" y="154" fill="#b4b4b4" font-size="14" text-anchor="middle">${m} m</text>`).join('')}<g class="sj" fill="#d9d9d9"><circle cy="60" r="11"/><path d="M-13 132c0-40 2-58 13-58s13 18 13 58z"/></g></svg><p style="margin:0" class="tx"></p></div>`
  );
  const up = () => {
    const N = Sim.apertures[v.N].v;
    const f = v.f;
    const d = v.d * 1000;
    const H = (f * f) / (N * 0.02) + f;
    const n = (d * (H - f)) / (H + d - 2 * f);
    const F = d >= H ? Infinity : (d * (H - f)) / (H - d);
    const a = X(n / 1000);
    const b = Math.min(392, F === Infinity ? 392 : X(F / 1000));
    $('.bn', e).setAttribute('x', a);
    $('.bn', e).setAttribute('width', Math.max(2.5, b - a));
    $('.sj', e).setAttribute('transform', `translate(${X(v.d)} 0)`);
    const fm = m => (m < 100 ? m.toFixed(1) + ' m' : 'far away');
    const t = F - n;
    $('.tx', e).innerHTML =
      F === Infinity
        ? `Sharp from <b>${fm(n / 1000)}</b> to the horizon.`
        : `Sharp from <b>${(n / 1000).toFixed(2)} m</b> to <b>${(F / 1000).toFixed(2)} m</b>: ${t < 1000 ? Math.max(1, Math.round(t / 10)) + ' cm' : (t / 1000).toFixed(1) + ' m'} deep.`;
  };
  [
    slider('Aperture', 0, 24, 6, (x, s) => {
      v.N = x;
      s.textContent = Sim.apertures[x].s;
      up();
    }),
    slider(
      'Distance to subject',
      0.5,
      20,
      3,
      (x, s) => {
        v.d = x;
        s.textContent = x + ' m';
        up();
      },
      0.1
    ),
    slider('Focal length', 16, 135, 50, (x, s) => {
      v.f = x;
      s.textContent = x + ' mm';
      up();
    })
  ].forEach(s => {
    e.append(s);
    s.go();
  });
  w.append(e);
}
