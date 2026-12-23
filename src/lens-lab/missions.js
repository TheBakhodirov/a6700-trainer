/* Lens missions. */

import { LENS_MISSIONS } from '../content/lens-missions.js';
import { lensById } from '../content/lenses.js';
import { owlPercent } from './describe.js';
import { mountFinder } from './finder.js';
import { labHead } from './head.js';
import { PLACES, fitsPlace } from './places.js';
import { weightText } from './words.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { lowerFirst } from '../lib/lower-first.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { gainXp } from '../progress/points.js';
import { progress } from '../progress/store.js';
import { section } from '../ui/section.js';

export function lensMissionsPage(id) {
  const done = i => !!progress.chk['lj' + i];
  const n = LENS_MISSIONS.filter((x, i) => done(i)).length;
  const i = /^\d+$/.test(id || '') ? Math.min(LENS_MISSIONS.length, Math.max(1, +id)) - 1 : -1;
  if (i < 0) {
    labHead('lab-jobs', 'Right lens for the job', 'Ten short missions. Choose the lens, set it, and take the photo.');
    section(
      '',
      `<div class="rows" style="max-width:760px">${LENS_MISSIONS.map((j, k) => `<a href="#lab-jobs-${k + 1}"><span><b>${j.t}</b><small>${j.d}</small></span><span class="e${done(k) || k === LENS_MISSIONS.findIndex((x, q) => !done(q)) ? ' y' : ''}">${done(k) ? 'Done' : k === LENS_MISSIONS.findIndex((x, q) => !done(q)) ? 'Next' : ''}</span></a>`).join('')}</div>${n === LENS_MISSIONS.length ? '<p style="margin-top:18px">All ten done. You now read lens names like a pro.</p>' : ''}`
    );
    return 'Lens missions';
  }
  const j = LENS_MISSIONS[i];
  labHead('lab-jobs', j.t, j.d);
  const b = section(
    'lab',
    '<div class="lbg job ms"><div class="lsel"><h3>Your lenses</h3><div class="lch" role="group" aria-label="Lenses"></div></div><div class="lv1"></div><div class="lin"><div class="goal"><ul></ul></div><p class="st" role="status"></p><div class="row nx"></div></div></div>'
  );
  const got = {};
  const U = $('.goal ul', b);
  const St = $('.st', b);
  const C = $('.lch', b);
  let id0 = j.L[0];
  let fd = null;
  let won = done(i);
  const ok = x => {
    x.got = got;
    return j.k.map(k => !!k[1](x));
  };
  const paint = x => {
    $$('li', U).forEach((e, k) => e.classList.toggle('y', ok(x)[k]));
  };
  j.k.forEach(k => U.append(fromHtml(`<li>${k[0]}</li>`)));
  const can = j.L.filter(x => fitsPlace(lensById(x), j.p));
  const pick = x => {
    id0 = x;
    got.wide = got.far = 0;
    fd.set({ lens: x, f: fd.st.f });
    sync();
    playSound('tick');
  };
  const sync = () => $$('button', C).forEach(e => e.setAttribute('aria-pressed', e.dataset.l === id0));
  j.L.forEach(x => {
    const l = lensById(x);
    const e = fromHtml(
      `<button type="button" class="chip lc" data-l="${x}"><b>${l.sh}</b><small>${l.os ? 'stabilized, ' : ''}${weightText(l.g)}</small></button>`
    );
    e.onclick = () => (fitsPlace(l, j.p) ? pick(x) : toast(`${l.sh}: ${PLACES[j.p].no}`));
    C.append(e);
  });
  id0 = can[0];
  fd = mountFinder($('.lv1', b), {
    lens: id0,
    place: j.p,
    f: j.f,
    onChange: x => paint(x),
    onShot: x => {
      if (j.t === 'One lens for the trip') {
        if (x.c.f <= 20) {
          got.wide = 1;
        }
        if (owlPercent(x.c.f) >= 25) {
          got.far = 1;
        }
      }
      const r = ok(x);
      paint(x);
      if (!r.every(Boolean)) {
        St.textContent =
          got.wide || got.far
            ? 'One of the two is done. Now the other, with the same lens.'
            : 'Not yet: ' + lowerFirst(j.k.find((k, q) => !r[q])[0]) + '.';
        St.classList.remove('good');
        playSound('no');
        seen();
        return;
      }
      St.textContent = j.w;
      St.classList.add('good');
      playSound('win');
      if (!won) {
        won = true;
        progress.chk['lj' + i] = { v: 1, t: Date.now() };
        gainXp(8, 'lens mission');
      }
      next();
      seen();
    }
  });
  sync();
  const seen = () => St.scrollIntoView({ block: 'nearest' }); // on a phone the answer would stay under the bottom bar
  const next = () => {
    const N = $('.nx', b);
    N.textContent = '';
    const k = LENS_MISSIONS.findIndex((x, q) => !done(q));
    if (won) {
      N.append(
        fromHtml(
          k >= 0
            ? `<a class="btn s" href="#lab-jobs-${k + 1}">Next: ${LENS_MISSIONS[k].t}</a>`
            : '<a class="btn s" href="#lab-guess">Guess the lens</a>'
        )
      );
    }
    const q = fromHtml('<button class="btn q s" type="button">Give me a hint</button>');
    q.onclick = () => {
      St.classList.remove('good');
      St.textContent = j.h;
      seen();
    };
    if (!won) {
      N.append(q);
    }
    N.append(fromHtml('<a class="btn q s" href="#lab-jobs">All missions</a>'));
  };
  next();
  return j.t;
}
