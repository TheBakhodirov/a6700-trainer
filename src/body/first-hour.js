/* The first hour with the real camera, one step at a time. */

import { BODY_VIEWS, bindBody, bodySvg } from './drawing.js';
import { BODY_PARTS } from '../content/body.js';
import { FIRST_HOUR } from '../content/setup.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { checkBadges } from '../progress/badges.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress, saveProgress } from '../progress/store.js';

export function firstHour(host) {
  // one step at a time; ticks are saved, so it opens where you stopped
  const L = typeof FIRST_HOUR === 'undefined' ? [] : FIRST_HOUR;
  const el = fromHtml('<div class="fh"></div>');
  const on = i => !!(progress.chk['first' + i] && progress.chk['first' + i].v);
  const tick = (i, v) => {
    progress.chk['first' + i] = { v, t: Date.now() };
  };
  host.append(el);
  if (!L.length) {
    el.append(fromHtml('<p>The steps are not in this copy yet.</p>'));
    return el;
  }
  const n = L.length;
  const done = () => L.filter((x, i) => on(i)).length;
  let at = L.findIndex((x, i) => !on(i));
  const head = t =>
    `<div><p class="sm" style="margin-bottom:6px"><b>${t}</b><span class="soft">, ${done()} of ${n} done</span></p><div class="bar" role="progressbar" aria-label="First hour" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${done()}"><i style="width:${(done() / n) * 100}%"></i></div></div>`;
  function step(focus) {
    const x = L[at];
    const v = BODY_VIEWS[x.v] ? x.v : '';
    const p = BODY_PARTS[x.k];
    const q = fromHtml(
      `<div class="fg"><div class="card" aria-live="polite"><h2 class="h3" tabindex="-1" style="outline:none"></h2><p class="d"></p>${p ? '<p class="sm soft w"></p>' : ''}</div><div class="pc body"></div></div>`
    );
    el.textContent = '';
    el.append(fromHtml(head(`Step ${at + 1} of ${n}`)), q);
    $('.h3', q).textContent = x.t;
    $('.d', q).textContent = x.d;
    const w = $('.w', q);
    if (v) {
      const s = bindBody(bodySvg(v), (k, g) => {
        const ok = k === x.k;
        playSound(ok ? 'yes' : 'tick');
        if (w) {
          w.textContent = ok ? `Yes, this is it: ${p[0]}.` : `That is: ${BODY_PARTS[k][0]}. You need the green one: ${p[0]}.`;
        }
      });
      $$(`[data-k=${x.k}]`, s).forEach(g => g.classList.add('on'));
      $('.pc', q).append(s);
      if (w) {
        w.textContent = `In green: ${p[0]}, on the view “${BODY_VIEWS[v][0]}”.`;
      }
    }
    const r = fromHtml(
      `<div class="row"><button class="btn q bk" type="button">Back</button><button class="btn nx" type="button">${on(at) ? 'Next' : 'Done, next'}</button></div>`
    );
    const bk = $('.bk', r);
    bk.disabled = !at;
    bk.onclick = () => {
      at--;
      playSound('tick');
      step(1);
    };
    $('.nx', r).onclick = () => {
      if (!on(at)) {
        tick(at, 1);
        saveProgress();
        checkBadges();
      }
      playSound('tick');
      let k = at + 1;
      if (k >= n) {
        k = L.findIndex((x, i) => !on(i));
      }
      if (k < 0) {
        end(1);
      } else {
        at = k;
        step(1);
      }
    };
    $('.card', q).append(r);
    if (focus) {
      turn();
    }
  }
  const turn = () => {
    const t = $('.h3', el);
    const r = el.getBoundingClientRect();
    if (innerWidth < 900 || r.top < 60 || r.top > innerHeight * 0.6) {
      el.scrollIntoView({ block: 'start' });
    }
    if (t) {
      t.focus({ preventScroll: true });
    }
  };
  function end(now) {
    if (now) {
      playSound('win');
      const once = !progress.cnt.firsthour;
      countUp('firsthour');
      once ? gainXp(15, 'first hour') : saveProgress();
    }
    el.textContent = '';
    el.append(
      fromHtml(head('All steps done')),
      fromHtml(
        `<div class="card"><h2 class="h3" tabindex="-1" style="outline:none">You know the first hour</h2><p>If this was practice, do it once more with the real camera on the day it arrives. If the camera is in your hands, go outside and take a photo.</p><div class="row"><button class="btn ag" type="button">Start again with the real camera</button><button class="btn q lk" type="button">Look through the steps</button></div></div>`
      ),
      fromHtml(`<ol style="margin:0;padding-left:1.6em">${L.map(x => `<li>${escapeHtml(x.t)}</li>`).join('')}</ol>`)
    );
    $('.ag', el).onclick = () => {
      L.forEach((x, i) => tick(i, 0));
      saveProgress();
      playSound('tick');
      at = 0;
      step(1);
    };
    $('.lk', el).onclick = () => {
      at = 0;
      playSound('tick');
      step(1);
    };
    if (now) {
      turn();
    }
  }
  if (at < 0) {
    at = 0;
    end();
  } else {
    step();
  }
  const intro = fromHtml(
    '<p class="soft" style="margin:0 0 14px">Practise now with the pictures. Repeat it with the real camera when it arrives.</p>'
  );
  host.insertBefore(intro, el);
  return el;
}
