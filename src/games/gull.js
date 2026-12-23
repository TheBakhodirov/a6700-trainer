/* Track the gull. Its id is "fox", from the first version of the trainer; saved records use it. */

import { Sim } from '../engine/index.js';
import { countdown, pauseButton, scoreRow } from './kit.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { lessonLink } from '../progress/lessons.js';

export const gullGame = (host, api) => {
  const LEN = 25;
  const L = {
    spot: ['Spot', 0.045, 'Small and exact. Hard to hold on, never fooled.'],
    zone: ['Zone', 0.11, 'Easier to hold, but masts in front can steal focus.'],
    track: ['Tracking', 0.075, 'Start on the gull and it follows by itself, until something blocks the view.']
  };
  let area = 'zone';
  let run = false;
  let raf;
  let dead = false;
  const im = {};
  let clock;
  let off = () => {};
  let pt = { x: 0.5, y: 0.6 };
  let down = false;
  let trk = 0;
  let marks = [];
  let nextS = 0;
  let t1 = 0;
  const held = new Set();
  const WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const [a, b, row] = scoreRow(host, LEN + ' s', '0% sharp', 'fox');
  const tb = fromHtml(
    `<div class="tabs" role="group" aria-label="Focus area" style="margin-bottom:10px">${Object.keys(L)
      .map(k => `<button type="button" data-k="${k}">${L[k][0]}</button>`)
      .join('')}</div>`
  );
  const nt = fromHtml('<p class="soft" style="margin-bottom:8px" aria-live="polite"></p>');
  const st = fromHtml(
    '<div class="stage" style="cursor:crosshair" tabindex="0" role="application" aria-label="Gull chase. Arrow keys move the focus area. Hold Space to start and to shoot."><canvas width="1080" height="720"></canvas><span class="go">Press and hold on the gull to start</span></div>'
  );
  const sp = fromHtml('<div class="strip" style="margin-top:12px;min-height:15px" aria-hidden="true"></div>');
  const cv = $('canvas', st);
  const x = cv.getContext('2d');
  host.append(
    fromHtml('<h2 class="h3" style="margin-bottom:8px">Choose a focus area, then follow the gull</h2>'),
    tb,
    nt,
    st,
    fromHtml('<p class="ky sm soft" style="margin:10px 0 0">Keyboard: the arrow keys move the focus area, and holding Space shoots.</p>'),
    sp
  );
  const set = k => {
    area = k;
    $$('button', tb).forEach(q => q.setAttribute('aria-pressed', q.dataset.k === k));
    nt.textContent = L[k][2];
    if (im.side_0) {
      draw(0);
    }
  };
  $$('button', tb).forEach(
    q =>
      (q.onclick = () => {
        if (!run) {
          playSound('tick');
          set(q.dataset.k);
        }
      })
  );
  const press = () => {
    down = true;
    trk = 0;
    if (!run) {
      start();
    }
  };
  const lift = () => {
    down = false;
    trk = 0;
  };
  const mv = e => {
    const r = st.getBoundingClientRect();
    pt = { x: Sim.clamp((e.clientX - r.left) / r.width, 0, 1), y: Sim.clamp((e.clientY - r.top) / r.height, 0, 1) };
  };
  const push = d =>
    held.forEach(k => {
      pt = { x: Sim.clamp(pt.x + WAY[k][0] * d, 0, 1), y: Sim.clamp(pt.y + WAY[k][1] * d * 1.5, 0, 1) };
    });
  st.addEventListener('pointerdown', e => {
    mv(e);
    st.setPointerCapture(e.pointerId);
    press();
  });
  st.addEventListener('pointermove', mv);
  ['pointerup', 'pointercancel'].forEach(k => st.addEventListener(k, lift));
  st.addEventListener('keydown', e => {
    if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        press();
      }
    } else if (WAY[e.key]) {
      e.preventDefault();
      held.add(e.key);
      if (!run) {
        push(0.03);
        if (im.side_0) {
          draw(0);
        }
      }
    }
  });
  st.addEventListener('keyup', e => {
    if (e.key === ' ') {
      lift();
    }
    held.delete(e.key);
  });
  st.addEventListener('blur', () => {
    held.clear();
    lift();
  });
  const pos = t => {
    const p = t / LEN;
    const w = p * (0.8 + 0.2 * p);
    const k = 13.5 * w + 0.6 * Math.sin(9 * w);
    const u = 0.5 + 0.42 * Math.sin(k);
    const v = 0.4 + 0.17 * Math.sin(w * 8.3 + 1);
    const s = 0.26 + (0.3 * (v - 0.23)) / 0.34;
    return { x: u, y: v, s, d: Math.cos(k) >= 0 ? 1 : -1, blk: Math.sin(t * 1.7) > 0.93 };
  }; // it runs faster towards the end
  const bg = document.createElement('canvas');
  bg.width = 1080;
  bg.height = 720;
  const draw = t => {
    const f = pos(t);
    const sw = f.s * 1080;
    const sh = sw * 0.75;
    x.drawImage(bg, 0, 0);
    const k = im['side_' + (Math.floor(t * 13) % 8)];
    if (k) {
      x.save();
      x.translate(f.x * 1080, f.y * 720);
      x.scale(f.d, 1);
      const bl = down ? (hit(f) ? 0 : 7) : 3;
      if (bl && 'filter' in x) {
        x.filter = `blur(${bl}px)`;
      }
      x.drawImage(k, -sw / 2, -sh / 2, sw, sh);
      x.filter = 'none';
      x.restore();
    }
    if (f.blk) {
      const m = f.x * 1080;
      const g = x.createLinearGradient(m - 38, 0, m + 38, 0);
      [
        [0, '#6d727600'],
        [0.16, '#8b9094'],
        [0.45, '#e6e6e6'],
        [0.8, '#7f8488'],
        [1, '#6d727600']
      ].forEach(q => g.addColorStop(...q));
      x.fillStyle = g;
      x.fillRect(m - 38, 0, 76, 720);
    }
    const c = area === 'track' && trk ? head(f) : pt;
    const w = { spot: 56, zone: 230, track: 90 }[area];
    x.lineWidth = 5;
    x.strokeStyle = down ? (hit(f) ? '#58e08a' : '#ff7a6b') : '#ffffffcc';
    x.strokeRect(c.x * 1080 - w / 2, c.y * 720 - w * 0.38, w, w * 0.76);
  };
  const head = f => ({ x: f.x + f.d * f.s * 0.2, y: f.y + f.s * 0.01 });
  const dist = (f, p) => {
    const c = head(f);
    const k = { x: f.x, y: f.y };
    return Math.min(Math.hypot(p.x - c.x, (p.y - c.y) / 1.5), Math.hypot(p.x - k.x, (p.y - k.y) / 1.5) + 0.02);
  };
  const hit = f => {
    if (!down) {
      return false;
    }
    if (f.blk) {
      if (area === 'track') {
        trk = 0;
      }
      return area === 'spot' && dist(f, pt) < 0.03;
    }
    if (area === 'track') {
      if (!trk && dist(f, pt) < L.track[1]) {
        trk = 1;
      }
      return !!trk;
    }
    return dist(f, pt) < L[area][1];
  };
  const rate = () => (marks.length ? Math.round((marks.filter(Boolean).length / marks.length) * 100) : 0);
  const end = () => {
    run = false;
    const s = rate();
    api.end(
      s,
      `${s}% of ${marks.length} frames were sharp with ${L[area][0]}. ${s >= 60 ? 'A keeper rate to be proud of.' : ''} ${{ spot: 'Spot is hard to hold on a bird. Practise next with Zone, then with Tracking.', zone: 'Practise next with Tracking: start on the gull and let the camera follow.', track: s >= 60 ? 'Now try the same with Zone.' : 'Start on the head. When a mast hides the gull, let go and press again on the gull.' }[area]}${lessonLink('area')}`
    );
  };
  const loop = () => {
    if (dead || !run) {
      return;
    }
    const t = LEN - clock.left();
    push(Math.max(0, Math.min(0.05, t - t1)) * 0.62);
    t1 = t;
    const f = pos(t);
    draw(t);
    if (t > nextS) {
      nextS = t + 0.25;
      marks.push(hit(f) && !(area === 'zone' && Math.random() < 0.16));
      sp.append(fromHtml(`<i class="${marks[marks.length - 1] ? 'y' : ''}"></i>`));
      b.textContent = rate() + '% sharp';
      if (down) {
        playSound('tick');
      }
    }
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (!im.side_0) {
      return;
    }
    run = true;
    marks = [];
    sp.textContent = '';
    nextS = t1 = 0;
    $('.go', st).hidden = true;
    $$('button', tb).forEach(q => (q.disabled = true));
    clock = countdown(LEN, s => (a.textContent = s + ' s'), end);
    off = pauseButton(host, row, clock, api);
    loop();
  };
  set('zone');
  Sim.pictures('sprites')
    .then(async p => {
      const f = await Sim.image(p.field);
      const g = bg.getContext('2d');
      g.drawImage(f, 0, 0, 1080, 720);
      for (let i = 0; i < 8; i++) {
        im['side_' + i] = await Sim.image(p['fox_side_' + i]);
      }
      if (!dead) {
        draw(0);
      }
    })
    .catch(() => (nt.textContent = 'The pictures did not load. Check your connection and reopen this page.'));
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    if (clock) {
      clock();
    }
    off();
  };
};
