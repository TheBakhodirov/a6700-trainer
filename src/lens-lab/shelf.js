/* The shelf with every lens. */

import { LENS_LIST, lensById } from '../content/lenses.js';
import { barArt, rulerArt } from './drawings.js';
import { apertureText, weightText } from './words.js';
import { $, $$, fromHtml } from '../lib/dom.js';

const LENS_USES = [
  ['', 'All 25'],
  ['every', 'Every day'],
  ['people', 'People'],
  ['night', 'Dim light'],
  ['travel', 'Travel'],
  ['wide', 'Wide views'],
  ['animals', 'Animals'],
  ['close', 'Close-ups'],
  ['video', 'Video']
];
/* cur(id): is this lens chosen. on(id): a row was pressed. */
export function lensShelf(host, cur, on, words) {
  const el = fromHtml(
    `<div class="shf"><div class="row flt"><div class="tabs uz" role="group" aria-label="Good for">${LENS_USES.map(u => `<button type="button" data-u="${u[0]}">${u[1]}</button>`).join('')}</div><div class="tabs" role="group" aria-label="Only show"><button type="button" class="ck1" data-k="os">Stabilized</button><button type="button" class="ck1" data-k="lt">Under 400 g</button><button type="button" class="ck1" data-k="br">f/2.8 or brighter</button></div></div><div class="lr hd" aria-hidden="true"><span></span>${rulerArt()}<span></span></div><div class="lrs"></div><p class="sm soft cnt" role="status"></p></div>`
  );
  const F = { u: '', os: 0, lt: 0, br: 0 };
  const box = $('.lrs', el);
  host.append(el);
  LENS_LIST.forEach(l => {
    const b = fromHtml(
      `<button type="button" class="lr" data-l="${l.id}"><span class="nm"><b>${l.sh}</b></span><span class="bw">${barArt(l)}</span><span class="fc val"><span>${apertureText(l).replace(' to ', '-').replace('-f/', '-')}</span><span>${weightText(l.g)}</span></span></button>`
    );
    b.setAttribute('aria-label', `${l.n}. ${apertureText(l)}, ${weightText(l.g)}${l.os ? ', stabilized' : ''}`);
    b.onclick = () => {
      on(l.id);
      sync();
    };
    box.append(b);
  });
  const show = () => {
    let n = 0;
    $$('.lr[data-l]', box).forEach(b => {
      const l = lensById(b.dataset.l);
      const y = (!F.u || l.use.includes(F.u)) && (!F.os || l.os) && (!F.lt || l.g < 400) && (!F.br || l.min(l.f[1]) <= 9);
      b.hidden = !y;
      n += y;
    });
    $$('.uz button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.u === F.u));
    $$('.ck1', el).forEach(b => b.setAttribute('aria-pressed', !!F[b.dataset.k]));
    $('.cnt', el).textContent = n
      ? `${n === 25 ? 'The thicker the bar, the brighter the lens.' : n === 1 ? '1 lens.' : n + ' lenses.'}`
      : 'No lens has all of this. Remove a filter.';
  };
  const sync = () => $$('.lr[data-l]', box).forEach(b => b.setAttribute('aria-pressed', !!cur(b.dataset.l)));
  $$('.uz button', el).forEach(
    b =>
      (b.onclick = () => {
        F.u = b.dataset.u;
        show();
      })
  );
  $$('.ck1', el).forEach(
    b =>
      (b.onclick = () => {
        F[b.dataset.k] ^= 1;
        show();
      })
  );
  show();
  sync();
  return { sync };
}
