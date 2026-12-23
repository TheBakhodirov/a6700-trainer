/* Tap a part of the camera and read what it does. */

import { BODY_ART, BODY_VIEWS, TOUR_VIEWS, bindBody, bodySvg } from './drawing.js';
import { BODY_PARTS } from '../content/body.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

export function bodyTour(host, o) {
  o = o || {};
  const seen = new Set();
  const all = Object.keys(BODY_PARTS);
  const el = fromHtml(
    `<div class="body bt"><div class="tabs" role="group" aria-label="View">${TOUR_VIEWS.map(k => `<button type="button" data-v="${k}">${BODY_VIEWS[k][0]}</button>`).join('')}</div><div class="bv"></div><div class="card" aria-live="polite" style="min-height:132px"></div></div>`
  );
  const bv = $('.bv', el);
  const info = $('.card', el);
  const partsOf = v => [...new Set((BODY_ART[BODY_VIEWS[v][2]].match(/data-k="\w+"/g) || []).map(x => x.slice(8, -1)))];
  const tell = k => {
    const p = BODY_PARTS[k];
    seen.add(k);
    const rest = all.length - seen.size;
    const w = rest
      ? TOUR_VIEWS.filter(v => partsOf(v).some(x => !seen.has(x)) && !['side', 'tops'].includes(v)).map(v => BODY_VIEWS[v][0])
      : [];
    info.innerHTML = `<h2 class="h3">${p[0]}</h2><p>${p[1]}</p>${p[2] ? `<p class="soft">${p[2]}</p>` : ''}<p class="sm soft">${seen.size} of ${all.length} found.${rest ? (rest < 12 ? ' Still to find in: ' + w.join(', ') + '.' : '') : ' You know every part.'}</p>`;
    if (!rest && o.done) {
      o.done();
    }
  };
  const show = v => {
    $$('.tabs button', el).forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.v === v);
      if (b.dataset.v === v) {
        const t = b.parentNode;
        t.scrollLeft = b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2;
      }
    });
    const s = bindBody(bodySvg(v), (k, g) => {
      $$('.hot', s).forEach(x => x.classList.toggle('on', x.dataset.k === k));
      playSound('tick');
      tell(k);
      if (o.pick) {
        o.pick(k, seen.size);
      }
    });
    bv.replaceChildren(s);
    if (BODY_VIEWS[v][3]) {
      bv.append(fromHtml(`<p class="sm soft">${BODY_VIEWS[v][3]}</p>`));
    }
  };
  $$('.tabs button', el).forEach(b => (b.onclick = () => show(b.dataset.v)));
  info.innerHTML = `<h2 class="h3">Tap any control</h2><p>You will see what it does and when to use it. There are ${all.length} parts to find in ${TOUR_VIEWS.length} views.</p>`;
  host.append(el);
  show(innerWidth < 620 ? 'side' : 'back');
  return el;
}
