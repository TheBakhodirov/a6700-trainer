/* AF-S and AF-C with something that comes closer. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

export function afdemoExercise(w) {
  const e = fromHtml(
    '<div class="cam"><div class="vf"><canvas class="v" width="1080" height="720" style="cursor:default"></canvas><div class="osd"><div class="t"><span class="m"></span></div><div class="b"><span class="st">Hold the button</span></div></div></div><div class="row"><div class="tabs"><button type="button" data-k="S">AF-S</button><button type="button" data-k="C">AF-C</button></div><div class="sh"><button class="shut" type="button" aria-label="Hold to shoot a burst"></button></div></div><div class="strip" style="min-height:15px"></div></div>'
  );
  const cv = $('canvas', e);
  const x = cv.getContext('2d');
  const sp = $('.strip', e);
  const b = $('.shut', e);
  let k = 'S';
  let run = false;
  let raf;
  let bg;
  const fr = [];
  let dead = false;
  let t0;
  let last = 0;
  let lk = 0;
  w.append(e);
  const set = v => {
    k = v;
    $$('.tabs button', e).forEach(q => q.setAttribute('aria-pressed', q.dataset.k === v));
    $('.m', e).textContent = 'AF-' + v;
  };
  $$('.tabs button', e).forEach(
    q =>
      (q.onclick = () => {
        if (!run) {
          set(q.dataset.k);
        }
      })
  );
  set('S');
  const draw = (t, foc) => {
    const p = Math.min(1, t / 2.8);
    const s = 0.16 / (1.06 - p * 0.86);
    const bl = Math.min(26, Math.abs(s - foc) * 60);
    const bb = Math.min(12, Math.abs(foc - 0.12) * 24);
    x.filter = `blur(${bb}px)`;
    x.drawImage(bg, 0, 0, 1080, 720);
    x.filter = bl > 0.6 ? `blur(${bl}px)` : 'none';
    const W = s * 1500;
    const f = fr[Math.floor(t * 12) % 8];
    x.drawImage(f, 540 - W / 2, 455 - W * 0.42, W, W * 0.75);
    x.filter = 'none';
    const c = k === 'S' && run ? 0.19 : s;
    x.strokeStyle = bl < 3 ? '#58e08a' : '#ff7a6b';
    x.lineWidth = 5;
    const q = 70 + c * 200;
    x.strokeRect(540 - q / 2, 440 - q / 2 - s * 160, q, q * 0.8);
    return bl < 3;
  };
  const loop = () => {
    if (dead || !run) {
      return;
    }
    const t = (performance.now() - t0) / 1000;
    const p = Math.min(1, t / 2.8);
    const s = 0.16 / (1.06 - p * 0.86);
    const ok = draw(t, k === 'S' ? lk : s);
    if (t > last) {
      last = t + 0.2;
      sp.append(fromHtml(`<i class="${ok ? 'y' : ''}"></i>`));
      playSound('tick');
    }
    if (t > 2.8) {
      return stop();
    }
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (run || !fr.length) {
      return;
    }
    run = true;
    sp.textContent = '';
    last = 0;
    lk = 0.16 / 1.06;
    t0 = performance.now();
    playSound('af');
    $('.st', e).textContent = k === 'S' ? 'Locked at the start distance' : 'Following the gull';
    loop();
  };
  const stop = () => {
    if (!run) {
      return;
    }
    run = false;
    const a = $$('i', sp);
    const g = a.filter(i => i.classList.contains('y')).length;
    $('.st', e).textContent = `${g} of ${a.length} frames sharp with AF-${k}`;
  };
  b.addEventListener('pointerdown', q => {
    b.setPointerCapture(q.pointerId);
    start();
  });
  b.addEventListener('pointerup', stop);
  b.addEventListener('keydown', q => {
    if (q.key === ' ' || q.key === 'Enter') {
      q.preventDefault();
      start();
    }
  });
  b.addEventListener('keyup', stop);
  b.addEventListener('contextmenu', q => q.preventDefault());
  Sim.pictures('sprites')
    .then(async P => {
      bg = await Sim.image(P.field);
      for (let i = 0; i < 8; i++) {
        fr.push(await Sim.image(P['fox_front_' + i]));
      }
      if (!dead) {
        draw(0, 0.15);
      }
    })
    .catch(() => ($('.st', e).textContent = 'Pictures did not load'));
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
  };
}
