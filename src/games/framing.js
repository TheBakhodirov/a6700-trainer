/* Frame it: compose to an editor’s request. */

import { Sim } from '../engine/index.js';
import { scoreRow } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';
import { lessonLink } from '../progress/lessons.js';

const PICTURE_POINTS = { gull: [0.476, 0.4], mast: [0.858, 0.4], boat: [0.137, 0.602] };
const HORIZON = 0.52;
export const FRAMING_TASKS = [
  {
    t: 'The gull, small in a big landscape, on the left third.',
    z: [0.5, 1],
    f: v => [
      [v.x(PICTURE_POINTS.gull[0]), 0.333, 0.09, 'Gull on the left third'],
      [v.y(HORIZON), 0.64, 0.2, 'Horizon below the middle']
    ]
  },
  {
    t: 'The sailing boat on the right third, with sea to look into.',
    z: [0.42, 0.85],
    f: v => [
      [v.x(PICTURE_POINTS.mast[0]), 0.667, 0.13, 'Boat on the right third'],
      [v.y(PICTURE_POINTS.mast[1]), 0.47, 0.16, 'Whole mast in the picture']
    ]
  },
  {
    t: 'The lonely rowing boat, with plenty of empty water.',
    z: [0.3, 0.62],
    f: v => [
      [Math.abs(v.x(PICTURE_POINTS.boat[0]) - 0.5), 0.167, 0.1, 'Boat on a third'],
      [Math.abs(v.y(HORIZON) - 0.5), 0.17, 0.09, 'Horizon on a third']
    ]
  },
  {
    t: 'The gull close up, with room in front of its beak.',
    z: [0.2, 0.38],
    f: v => [
      [v.x(PICTURE_POINTS.gull[0]), 0.36, 0.11, 'Room in front of the gull'],
      [v.y(PICTURE_POINTS.gull[1]), 0.5, 0.2, 'Gull near the middle height']
    ]
  },
  {
    t: 'Gull and sailing boat in one frame, at opposite sides.',
    z: [0.5, 1],
    f: v => [
      [v.x(PICTURE_POINTS.gull[0]), 0.2, 0.17, 'Gull at the left'],
      [v.x(PICTURE_POINTS.mast[0]), 0.8, 0.17, 'Boat at the right']
    ]
  }
];
export function mountFramer(host, o) {
  // drag to frame; o.on(view)
  let cx = 0.74;
  let cy = 0.3;
  let z = 0.6;
  let im;
  const AR = 2000 / 1100;
  const el = fromHtml(
    '<div class="fr"><div class="stage" style="cursor:grab"><canvas width="960" height="640" role="img" aria-label="Your frame"></canvas></div><label style="margin-top:10px">Zoom<input type="range" min="0" max="100" value="45"></label></div>'
  );
  const st = $('.stage', el);
  const cv = $('canvas', el);
  const x = cv.getContext('2d');
  const sl = $('input', el);
  host.append(el);
  st.tabIndex = 0;
  st.setAttribute('aria-label', 'Frame. Drag, or use the arrow keys.');
  const W = () => z * 0.82;
  const HH = () => (W() * AR) / 1.5;
  const view = () => ({ w: W(), x: p => (p - cx) / W() + 0.5, y: p => (p - cy) / HH() + 0.5 });
  const pa = () => {
    cx = Sim.clamp(cx, W() / 2, 1 - W() / 2);
    cy = Sim.clamp(cy, HH() / 2, 1 - HH() / 2);
    if (!im) {
      return;
    }
    x.drawImage(im, (cx - W() / 2) * im.width, (cy - HH() / 2) * im.height, W() * im.width, HH() * im.height, 0, 0, 960, 640);
    if (grid) {
      x.strokeStyle = '#ffffffb3';
      x.lineWidth = Math.max(1.5, 1100 / (st.clientWidth || 960));
      for (const t of [1 / 3, 2 / 3]) {
        x.beginPath();
        x.moveTo(t * 960, 0);
        x.lineTo(t * 960, 640);
        x.moveTo(0, t * 640);
        x.lineTo(960, t * 640);
        x.stroke();
      }
    }
    if (o.on) {
      o.on(view());
    }
  };
  const grid = true;
  let p = null;
  st.addEventListener('pointerdown', e => {
    p = [e.clientX, e.clientY, cx, cy];
    st.setPointerCapture(e.pointerId);
  });
  st.addEventListener('pointermove', e => {
    if (!p) {
      return;
    }
    const r = st.getBoundingClientRect();
    cx = p[2] - ((e.clientX - p[0]) / r.width) * W();
    cy = p[3] - ((e.clientY - p[1]) / r.height) * HH();
    pa();
  });
  ['pointerup', 'pointercancel'].forEach(k => st.addEventListener(k, () => (p = null)));
  st.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (k) {
      e.preventDefault();
      cx += k[0] * W() * 0.04;
      cy += k[1] * HH() * 0.04;
      pa();
    }
  });
  sl.oninput = () => {
    z = 1 - (0.8 * sl.value) / 100;
    pa();
  };
  Sim.pictures('pano')
    .then(async P => {
      im = await Sim.image(P.pano);
      z = 1 - (0.8 * sl.value) / 100;
      pa();
    })
    .catch(() => el.append(fromHtml('<p>The picture did not load. Check your connection and reopen this page.</p>')));
  return { view, el };
}
export const frameScore = (v, F) => {
  const L = F.f(v).map(([a, b, tol, n]) => [n, Math.max(0, 1 - Math.max(0, Math.abs(a - b) - tol * 0.4) / (tol * 1.2))]);
  const zz = v.w / 0.82;
  const zo = zz >= F.z[0] - 0.02 && zz <= F.z[1] + 0.02 ? 1 : Math.max(0, 1 - Math.min(Math.abs(zz - F.z[0]), Math.abs(zz - F.z[1])) * 4);
  L.push([zo > 0.8 ? 'Size' : zz < F.z[0] ? 'Zoomed in too far' : 'Not zoomed in enough', zo]);
  return { L, s: Math.round((L.reduce((a, x) => a + x[1], 0) / L.length) * 20) };
};
export const frameGame = (host, api) => {
  const [a, b] = scoreRow(host, '1 of 5', '0 points', 'frame');
  const q = fromHtml(
    '<div class="card" style="margin-bottom:12px"><p class="soft" style="margin:0">Editor’s request</p><h2 class="h3" style="margin:0" aria-live="polite"></h2></div>'
  );
  const bag = shuffle(FRAMING_TASKS.slice(0, 4)).concat(FRAMING_TASKS[4]);
  const fg = fromHtml('<div class="frg"></div>');
  host.append(fg);
  fg.append(q);
  let i = 0;
  let n = 0;
  let st = 0;
  const low = {};
  const f = mountFramer(fg, {});
  const out = fromHtml('<div role="status"></div>');
  const bt = fromHtml('<button class="btn" type="button" style="scroll-margin-bottom:96px">Take it</button>');
  fg.append(fromHtml('<p class="ky sm soft" style="margin:0 0 10px">Drag the picture, or click it and use the arrow keys.</p>'), out, bt);
  const set = () => {
    $('.h3', q).textContent = bag[i].t;
    a.textContent = `${i + 1} of 5`;
    out.textContent = '';
    bt.textContent = 'Take it';
    st = 0;
    if (innerHeight < 540 || host.getBoundingClientRect().top < 60) {
      host.scrollIntoView({ block: 'start' });
    }
  };
  bt.onclick = () => {
    if (st) {
      i++;
      if (i < 5) {
        return set();
      }
      const w = Object.keys(low).sort((x, y) => low[y] - low[x])[0];
      return api.end(n, `${n} of 100 points. ${w ? `Practise next: ${w}.${lessonLink('thirds')}` : 'Every request delivered.'}`);
    }
    playSound('shut');
    const r = frameScore(f.view(), bag[i]);
    n += r.s;
    b.textContent = n + ' points';
    r.L.forEach((l, k) => {
      if (l[1] < 0.8) {
        const t = k === r.L.length - 1 ? 'how tightly you zoom' : 'where you place things';
        low[t] = (low[t] || 0) + 1 - l[1];
      }
    });
    out.innerHTML = `<div class="why ${r.s < 11 ? 'n' : ''}"><b>${r.s} of 20</b>${r.L.map((l, k) => (l[1] <= 0.8 && k === r.L.length - 1 ? l[0] : `${l[0]}: ${l[1] > 0.8 ? 'yes' : l[1] > 0.4 ? 'nearly' : 'not yet'}`)).join('. ')}.</div>`;
    st = 1;
    bt.textContent = i < 4 ? 'Next request' : 'See result';
    bt.scrollIntoView({ block: 'nearest' });
  };
  set();
};
