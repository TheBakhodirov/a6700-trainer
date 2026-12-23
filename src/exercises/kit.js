/* What the exercises share. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

/* More lesson exercises. Each is name(host, card, done) and may return a function that stops it. Used in lessons as {w: 'name'}. */
export const clampTo = Sim.clamp;
export const goalList = (text, L) => {
  const e = fromHtml(`<div class="goal"><p>${text}</p><ul>${L.map(t => `<li>${t}</li>`).join('')}</ul></div>`);
  return {
    el: e,
    set(a) {
      $$('li', e).forEach((l, i) => l.classList.toggle('y', !!a[i]));
      return a.every(Boolean);
    },
    text(t, l) {
      $('p', e).textContent = t;
      if (l) {
        $('ul', e).innerHTML = l.map(x => `<li>${x}</li>`).join('');
      }
    }
  };
};
export const pickOne = (name, L, cur, on) => {
  const e = fromHtml(
    `<div class="tabs" role="group" aria-label="${name}">${L.map(t => `<button type="button">${t}</button>`).join('')}</div>`
  );
  const b = $$('button', e);
  const set = i => b.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  b.forEach(
    (x, i) =>
      (x.onclick = () => {
        playSound('tick');
        set(i);
        on(i);
      })
  );
  set(cur);
  return { el: e, set };
};
export const rangeInput = (name, min, max, val, step, show, on) => {
  const e = fromHtml(`<label>${name}<span></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`);
  const i = $('input', e);
  const p = () => {
    const t = show(+i.value);
    $('span', e).textContent = t;
    i.setAttribute('aria-valuetext', t);
  };
  i.oninput = () => {
    p();
    on(+i.value);
  };
  p();
  return {
    el: e,
    input: i,
    set(v) {
      i.value = v;
      p();
    }
  };
};
export const picturesLost = e => () => {
  if (e.isConnected) {
    e.append(fromHtml('<p class="note">The pictures did not load. Check your connection and reopen this page.</p>'));
  }
};
