/* Sliders, chips and other small controls. */

import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { progress, saveProgress } from '../progress/store.js';

export const labelCells = e =>
  $$('table.stack', e).forEach(t => {
    const H = $$('th', t).map(x => x.textContent);
    $$('tbody tr', t).forEach(r => $$('td', r).forEach((d, i) => (d.dataset.l = H[i] || '')));
  });
export const slider = (t, min, max, val, on, step) => {
  const e = fromHtml(`<label>${t} <span></span><input type="range" min="${min}" max="${max}" value="${val}" step="${step || 1}"></label>`);
  const i = $('input', e);
  i.oninput = () => on(+i.value, $('span', e));
  e.go = () => on(+i.value, $('span', e));
  return e;
};
/* "I have my a6700 now". Kept in progress.set, so each device has its own. */
export function ownCameraSwitch(host, on) {
  const b = fromHtml('<button class="sw" type="button" role="switch"><i></i><span>I have my a6700 now</span></button>');
  const p = () => b.setAttribute('aria-checked', !!progress.set.own);
  b.onclick = () => {
    progress.set.own = progress.set.own ? 0 : 1;
    saveProgress(true);
    playSound('tick');
    p();
    if (on) {
      on();
    }
  };
  p();
  host.append(b);
  return b;
}
export const chipButtons = (host, L, on) => {
  L.forEach((c, i) => host.append(fromHtml(`<button type="button" aria-pressed="${!i}">${c}</button>`)));
  $$('button', host).forEach(
    x =>
      (x.onclick = () => {
        $$('button', host).forEach(q => q.setAttribute('aria-pressed', q === x));
        on(x.textContent);
      })
  );
};
