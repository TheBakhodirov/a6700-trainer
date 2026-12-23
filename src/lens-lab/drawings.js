/* Lenses drawn to scale, and the ruler of focal lengths. */

import { isZoom } from './words.js';
import { fromHtml } from '../lib/dom.js';

/* The camera from the side with each lens, and a drinks can, all to one scale (millimetres). */
export function scaleArt(L) {
  const W = 500;
  const H0 = 128;
  const cx = Math.min(428, 74 + Math.max(...L.map(l => l.l)) + 34);
  const tot = L.length * H0;
  const side = (l, y) => {
    const c = y + 72;
    const d = l.d;
    const x0 = 74;
    const r = d / 2;
    const m = Math.min(31, r);
    const z = isZoom(l);
    const n = l.l;
    const ribs = (a, b) => {
      let s = '';
      for (let x = x0 + n * a; x < x0 + n * b; x += 3) {
        s += `<path d="M${x.toFixed(1)} ${c - r + 0.6}V${c + r - 0.6}"/>`;
      }
      return s;
    };
    return `<g class="cs"><path d="M22 ${c - 34}h36a4 4 0 0 1 4 4v58a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z"/><path d="M12 ${c - 33}h10v19H12a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z"/><path d="M62 ${c - 24}h9a8 8 0 0 1 8 8v44a4 4 0 0 1-4 4H62z" class="gr"/><path d="M62 ${c - 31}h12v62H62z" class="mt"/></g><g class="ls"><path d="M${x0} ${c - m}h${Math.min(6, n * 0.15)}L${x0 + Math.min(11, n * 0.28)} ${c - r}H${x0 + n - 2}a2 2 0 0 1 2 2v${d - 4}a2 2 0 0 1-2 2H${x0 + Math.min(11, n * 0.28)}L${x0 + Math.min(6, n * 0.15)} ${c + m}h-${Math.min(6, n * 0.15)}z"/><g class="rb">${n < 40 ? ribs(0.55, 0.8) : z ? ribs(0.22, 0.42) + ribs(0.6, 0.84) : ribs(0.42, 0.74)}</g></g>`;
  };
  return fromHtml(
    `<svg class="scl" viewBox="0 0 ${W} ${tot}" role="img" aria-label="${L.map(l => `${l.sh}, ${Math.round(l.l)} mm long and ${Math.round(l.d)} mm thick`).join('. ')}. Drawn to scale on the a6700, next to a 330 ml can.">${L.map((l, i) => side(l, i * H0)).join('')}<g class="cn"><path d="M${cx + 7} ${tot - 123}h52l7 9v98l-6 8h-54l-6-8v-98z"/><path d="M${cx} ${tot - 114}h66M${cx} ${tot - 16}h66"/></g></svg>`
  );
}
/* A lens as a bar on a ruler from 10 to 600 mm. The bar is as thick as the lens is bright. */
const RULER_ENDS = [10, 600];
const onRuler = f => (Math.log(f / RULER_ENDS[0]) / Math.log(RULER_ENDS[1] / RULER_ENDS[0])) * 100;
export function barArt(l) {
  const t = f => Math.max(2.4, 15 / Math.pow(2, l.min(f) / 6) + 0.6);
  const P = isZoom(l) ? [...new Set([l.f[0], ...l.ap.map(a => a[0]).filter(f => f > l.f[0]), l.f[1]])] : [l.f[0] * 0.982, l.f[0] * 1.018];
  const up = P.map(f => `${(onRuler(Math.max(10, f)) * 10).toFixed(1)},${(12 - t(isZoom(l) ? f : l.f[0])).toFixed(1)}`);
  const dn = P.slice()
    .reverse()
    .map(f => `${(onRuler(Math.max(10, f)) * 10).toFixed(1)},${(12 + t(isZoom(l) ? f : l.f[0])).toFixed(1)}`);
  return `<svg class="br" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true"><polygon points="${up.concat(dn).join(' ')}"/></svg>`;
}
const RULER_TICKS = [10, 20, 50, 100, 200, 600];
export const rulerArt = () =>
  `<div class="rul" aria-hidden="true">${RULER_TICKS.map(f => `<span style="left:${onRuler(f)}%">${f}${f === 600 ? ' mm' : ''}</span>`).join('')}</div>`;
