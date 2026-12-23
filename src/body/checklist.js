/* A checklist that remembers its ticks. */

import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { checkBadges } from '../progress/badges.js';
import { progress, saveProgress } from '../progress/store.js';

export function checklist(host, key, items, done) {
  const el = fromHtml('<div><p class="sm soft dn" role="status"></p></div>');
  const n = () => {
    const k = items.filter((x, i) => progress.chk[key + i] && progress.chk[key + i].v).length;
    $('.dn', el).textContent = k === items.length ? `All ${k} done.` : `${k} of ${items.length} done`;
  };
  items.forEach((x, i) => {
    const k = key + i;
    const l = fromHtml(`<label class="ck"><input type="checkbox"><span>${x[0]}<small>${x[1]}</small></span></label>`);
    const c = $('input', l);
    c.checked = !!(progress.chk[k] && progress.chk[k].v);
    c.onchange = () => {
      progress.chk[k] = { v: c.checked ? 1 : 0, t: Date.now() };
      saveProgress();
      checkBadges();
      playSound('tick');
      n();
      if (done) {
        done();
      }
    };
    el.append(l);
  });
  n();
  host.classList.remove('x');
  host.append(el);
  return el; // .les .x is the round close button: as a host it would squeeze the list to 44 px
}
