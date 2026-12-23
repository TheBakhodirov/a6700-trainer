/* Button hunt: find the controls by what they do. */

import { BODY_VIEWS, bindBody, bodySvg } from '../body/drawing.js';
import { BODY_PARTS, BUTTON_HUNT } from '../content/body.js';
import { countdown, pauseButton, scoreRow, usedKeys } from './kit.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { pick } from '../lib/random.js';
import { playSound } from '../lib/sound.js';

export const buttonsGame = (host, api) => {
  // on phones one close view at a time, elsewhere two views side by side
  const [a, b, row] = scoreRow(host, '60 s', '0 found', 'buttons');
  const el = fromHtml(
    '<div class="hunt"><div class="card ask"><div class="row"><h2 aria-live="polite"></h2><button class="btn q s" type="button">Skip, −2 s</button></div><p class="ms sm soft" role="status"></p></div><div class="body pics"></div></div>'
  );
  const q = $('h2', el);
  const ms = $('.ms', el);
  const box = $('.pics', el);
  const sk = $('button', el);
  host.append(el);
  let boards;
  let at = -1;
  let n = 0;
  let asked = [];
  let run = 0;
  let cur = null;
  let last = null;
  let miss = 0;
  let wait = 0;
  const weak = [];
  const seen = (s, k) => {
    const R = s.getBoundingClientRect();
    return $$(`[data-k=${k}] .f`, s).some(e => {
      const r = e.getBoundingClientRect();
      const w = Math.min(r.right, R.right) - Math.max(r.left, R.left);
      const t = Math.min(r.bottom, R.bottom) - Math.max(r.top, R.top);
      return w > 7 && t > 7 && w * t > 0.6 * r.width * r.height;
    });
  };
  const show = i => {
    at = i;
    box.replaceChildren(...boards[i].v.map(v => bindBody(bodySvg(v), tap)));
    box.classList.toggle('w', boards[i].v.length > 1);
    if (usedKeys && n + asked.length) {
      const x = $('.hot', box);
      if (x) {
        x.focus({ preventScroll: true });
      }
    }
  };
  const ONLY = { left: 'card usb mic phones hdmi', bottom: 'batt tripod', front: 'release lamp', grip: 'release lamp' }; // some views also show parts that are easier to hit elsewhere
  const build = () => {
    const one = innerWidth < 760 || matchMedia('(pointer:coarse)').matches;
    const V = one
      ? (innerWidth < 560 || innerHeight < 740 ? [['wheel'], ['thumb']] : [['side']]).concat([
          ['tops'],
          ['eye'],
          ['left'],
          ['grip'],
          ['bottom']
        ])
      : [
          ['back', 'top'],
          ['left', 'bottom'],
          ['front', 'left']
        ];
    boards = V.map(v => ({ v }));
    boards.forEach((x, i) => {
      show(i);
      const V = $$('svg', box);
      x.p = BUTTON_HUNT.filter(p => x.v.some((v, j) => (!ONLY[v] || ONLY[v].split(' ').includes(p[1])) && seen(V[j], p[1])));
    });
    at = -1;
  };
  const next = () => {
    // well-known parts first; a few prompts per view, then the view changes
    $$('.on', box).forEach(x => x.classList.remove('on'));
    miss = 0;
    const pool = i =>
      boards[i].p.filter(
        p => p !== last && !asked.includes(p) && BUTTON_HUNT.indexOf(p) < (asked.length < 4 ? 10 : asked.length < 10 ? 22 : 99)
      );
    let ways = boards.map((x, i) => i).filter(i => pool(i).length);
    if (!ways.length) {
      asked = [];
      ways = boards.map((x, i) => i).filter(i => pool(i).length);
    }
    if (at < 0 || !pool(at).length || run >= (boards[at].v.length > 1 ? 4 : 3)) {
      const o = ways.filter(i => i !== at);
      const i = o.length ? pick(o.flatMap(i => Array(Math.min(6, pool(i).length)).fill(i))) : ways[0];
      if (i !== at) {
        show(i);
      }
      run = 0;
    }
    run++;
    cur = last = pick(pool(at));
    asked.push(cur);
    q.textContent = cur[0];
    say(boards[at].v.map(v => BODY_VIEWS[v][0]).join(' and '));
  };
  const say = t => (ms.textContent = t);
  const fail = () => {
    const p = BODY_PARTS[cur[1]][0];
    if (!weak.includes(p)) {
      weak.push(p);
    }
    $$(`[data-k=${cur[1]}]`, box).forEach(x => x.classList.add('on'));
    return p;
  };
  function tap(k, g) {
    if (!cur) {
      return;
    }
    const f = c =>
      $$(`[data-k=${k}]`, g.ownerSVGElement).forEach(x => {
        x.classList.add(c);
        setTimeout(() => x.classList.remove(c), 450);
      });
    if (k === cur[1]) {
      if (miss < 2) {
        n++;
        b.textContent = n + ' found';
      }
      playSound('yes');
      f('ok');
      next();
    } else {
      playSound('no');
      f('bad');
      miss++;
      say(miss < 2 ? `That is: ${BODY_PARTS[k][0]}. Try once more.` : `It is the green one: ${fail()}. Tap it to go on, without a point.`);
    }
  }
  sk.onclick = () => {
    if (!cur) {
      return;
    }
    playSound('tick');
    clock.cut(2);
    say(`It was the green one: ${fail()}.`);
    cur = null;
    wait = setTimeout(next, 900);
  };
  const clock = countdown(
    60,
    s => (a.textContent = s + ' s'),
    () => {
      cur = null;
      clearTimeout(wait);
      api.end(
        n,
        `${n >= 15 ? 'Your fingers know the way.' : 'Aim for 15.'}${weak.length ? ` Practise next: ${weak.slice(0, 4).join(', ')}. See them in the <a href="#a6700-body">body tour</a>.` : n < 15 ? ' You made no mistakes, so go a little faster.' : ''}`
      );
    }
  );
  const off = pauseButton(host, row, clock, api);
  let rt;
  let W = innerWidth;
  const turn = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (innerWidth === W || !cur || el.hidden) {
        return;
      }
      W = innerWidth;
      const k = cur;
      build();
      run = 9;
      asked = asked.filter(x => x !== k);
      next();
    }, 200);
  };
  addEventListener('resize', turn); // the phone was turned
  build();
  next();
  return () => {
    cur = null;
    clock();
    off();
    clearTimeout(wait);
    clearTimeout(rt);
    removeEventListener('resize', turn);
  };
};
