/* Straighten, crop and brighten a photo. */

import { Sim } from '../engine/index.js';
import { clampTo, goalList, pickOne, picturesLost, rangeInput } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';

/* The photo is stored in good quality and its faults are part of the sums (flaw), so correcting them costs no detail. */
const EDIT_LABELS = {
  fix: {
    pic: 'pano',
    at: [1060, 560, 1200, 800],
    tilt: 3.6,
    flaw: { ev: -1.35, wa: -0.5 },
    start: {},
    tabs: [
      ['1 Frame', ['st', 'cr']],
      ['2 Light', ['ev', 'hi', 'sh', 'co']],
      ['3 Colour', ['wa', 'sa']]
    ],
    goal: 'Rescue this photo of the gull: level it, cut the distraction at the right edge, then fix light and colour.',
    L: ['Level horizon', 'Boat gone, gull kept', 'Bright enough', 'Natural colour', 'Nothing overdone'],
    edge: [1585, 500, 640],
    keep: [850, 340, 1030, 480]
  },
  calm: {
    pic: 'series:time_3',
    at: [360, 240, 720, 480],
    tilt: 0,
    flaw: { co: -0.2, sa: -0.2 },
    start: { hi: -90, sh: 95, co: 80, sa: 90, wa: 45 },
    tabs: [
      ['Light', ['ev', 'hi', 'sh', 'co']],
      ['Colour', ['wa', 'sa']]
    ],
    goal: 'A preset went much too far. Bring the photo back until you believe it.',
    L: ['Shadows are dark again', 'Gentle contrast', 'Believable colour', 'Nothing overdone']
  }
};
const EDIT_CONTROLS = {
  st: ['Straighten', -8, 8, 0.1, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '°'],
  cr: ['Crop in', 100, 200, 1, v => (v === 100 ? 'whole photo' : `${Math.round(10000 / v)}% of the width`)],
  ev: ['Exposure', -2, 2, 0.05, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + ' stops'],
  hi: ['Highlights', -100, 100, 1],
  sh: ['Shadows', -100, 100, 1],
  co: ['Contrast', -100, 100, 1],
  wa: ['Warmth', -100, 100, 1],
  sa: ['Saturation', -100, 100, 1]
};
export function editExercise(w, c, ok) {
  const O = EDIT_LABELS[c.lab || 'fix'];
  const W = 720;
  const H = 480;
  const [px, py, w0, h0] = O.at;
  const P0 = { st: 0, cr: 100, ev: 0, hi: 0, sh: 0, co: 0, wa: 0, sa: 0 };
  const F = Object.assign({ ev: 0, wa: 0, co: 0, sa: 0 }, O.flaw);
  const p = Object.assign({}, P0, O.start);
  const e = fromHtml(
    `<div class="cam wx wxed"><div class="vf"><canvas class="v" width="${W}" height="${H}" tabindex="0" role="img" aria-label="Your photo. ${O.tilt ? 'Drag it, or use the arrow keys, to move the crop.' : ''}"></canvas><div class="osd"><div class="g" hidden></div><p class="warn" role="status"></p><canvas class="hg" width="112" height="58" role="img" aria-label="Histogram"></canvas></div></div><div class="gb"></div><div class="tb"></div><div class="sl"></div><div class="row"><button class="chip bf" type="button" aria-pressed="false">Show the original</button><button class="chip rs" type="button">Start again</button></div></div>`
  );
  const cv = $('canvas.v', e);
  const x = cv.getContext('2d');
  const hx = $('.hg', e).getContext('2d');
  const gr = $('.g', e);
  const warn = $('.warn', e);
  const g = goalList(O.goal, O.L);
  $('.gb', e).replaceWith(g.el);
  let S = null;
  let src = null;
  let before = false;
  let geo = true;
  let won = false;
  let dead = false;
  let raf = 0;
  let cx = w0 / 2;
  let cy = h0 / 2;
  let V = null;
  let ref = 0;
  let tw = 0;
  let R = {};
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const gx = sheet.getContext('2d', { willReadFrequently: true });
  const out = x.createImageData(W, H);
  const Y0 = new Float32Array(1025);
  const LUT = [0, 1, 2].map(() => new Float32Array(256));
  // where the crop sits in the photo: turning the photo needs a little zoom so that no empty corner shows
  const place = q => {
    const a = (q.st * Math.PI) / 180;
    const s = Math.abs(Math.sin(a));
    const k = Math.cos(a);
    const f = (Math.max((w0 * k + h0 * s) / w0, (w0 * s + h0 * k) / h0) * q.cr) / 100;
    const vw = w0 / f / 2;
    const vh = h0 / f / 2;
    const ex = vw * k + vh * s;
    const ey = vw * s + vh * k;
    cx = clampTo(cx, ex, w0 - ex);
    cy = clampTo(cy, ey, h0 - ey);
    return { a, z: (f * W) / w0, f };
  };
  const toView = (X, Y) => {
    const dx = (X - cx) * V.z;
    const dy = (Y - cy) * V.z;
    return [W / 2 + dx * Math.cos(V.a) - dy * Math.sin(V.a), H / 2 + dx * Math.sin(V.a) + dy * Math.cos(V.a)];
  };
  const pic = (X, Y) => {
    const t = (O.tilt * Math.PI) / 180;
    const dx = X - px;
    const dy = Y - py;
    return toView(w0 / 2 + dx * Math.cos(t) - dy * Math.sin(t), h0 / 2 + dx * Math.sin(t) + dy * Math.cos(t));
  };
  const crop = q => {
    const c0 = [cx, cy];
    V = place(q);
    gx.setTransform(1, 0, 0, 1, W / 2, H / 2);
    gx.rotate(V.a);
    gx.scale(V.z, V.z);
    gx.drawImage(S, -cx, -cy);
    src = gx.getImageData(0, 0, W, H).data;
    if (q !== p) {
      [cx, cy] = c0;
    }
  };
  function tone(q, F) {
    // all light and colour sums for one picture; returns what the checks need
    const E = q.ev + F.ev;
    const wa = q.wa / 100 + F.wa;
    const sa = 1 + q.sa / 100 + F.sa;
    const co = q.co / 100 + F.co;
    const hi = q.hi / 100;
    const sh = q.sh / 100;
    const gain = [E + wa * 0.55, E - Math.abs(wa) * 0.04, E - wa * 0.7];
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 256; i++) {
        LUT[k][i] = Math.min(2, Math.pow(Math.pow(i / 255, 2.2) * Math.pow(2, gain[k]), 1 / 2.2));
      }
    }
    for (let i = 1; i <= 1024; i++) {
      const y = i / 512;
      let v = y;
      if (y < 1) {
        v += sh * 0.24 * y * Math.pow(1 - y, 3) * 9.48;
      }
      const t = Math.max(0, (y - 0.42) / 0.58);
      v += hi * 0.24 * t * t * (t < 1 ? 3 - 2 * t : 1 / t);
      v = 0.44 + (v - 0.44) * (1 + co * 0.62);
      Y0[i] = Math.max(0, v) / y;
    }
    Y0[0] = 0;
    const [r0, g0, b0] = LUT;
    const d = out.data;
    const B = new Uint32Array(64);
    let sum = 0;
    let up = 0;
    let lo = 0;
    let ch = 0;
    for (let i = 0; i < d.length; i += 4) {
      let r = r0[src[i]];
      let g = g0[src[i + 1]];
      let b = b0[src[i + 2]];
      const y = 0.3 * r + 0.59 * g + 0.11 * b;
      const m = Y0[(y * 512) | 0];
      const y2 = y * m;
      r = y2 + (r * m - y2) * sa;
      g = y2 + (g * m - y2) * sa;
      b = y2 + (b * m - y2) * sa;
      d[i] = r * 255;
      d[i + 1] = g * 255;
      d[i + 2] = b * 255;
      d[i + 3] = 255;
      const u = y2 > 1 ? 1 : y2;
      B[(u * 63) | 0]++;
      sum += u;
      if (d[i] === 255 && d[i + 1] > 246) {
        up++;
      }
      if (u < 0.02) {
        lo++;
      }
      if ((d[i] === 255 && d[i + 2] < 90) || !d[i] || !d[i + 2]) {
        ch++;
      }
    }
    const N = d.length / 4;
    return { mean: sum / N, up: up / N, lo: lo / N, ch: ch / N, B };
  }
  function paint() {
    raf = 0;
    if (dead || !S) {
      return;
    }
    const q = before ? P0 : p;
    if (geo) {
      crop(q);
      geo = false;
    }
    R = tone(q, F);
    x.putImageData(out, 0, 0);
    const m = Math.max(...R.B.slice(1, 63), 1);
    hx.clearRect(0, 0, 112, 58);
    hx.fillStyle = '#efefef';
    R.B.forEach((v, i) => {
      const y = Math.min(54, (v / m) * 52);
      hx.fillRect(i * 1.75, 57 - y, 1.5, y);
    });
    if (R.up > 0.012) {
      hx.fillStyle = '#ff5a48';
      hx.fillRect(109, 0, 3, 58);
    }
    if (R.lo > 0.03) {
      hx.fillStyle = '#5aa8ff';
      hx.fillRect(0, 0, 3, 58);
    }
    if (before) {
      warn.textContent = 'The original';
    } else {
      judge();
    }
  }
  function judge() {
    const W1 = [];
    const tc = p.co / 100 + F.co;
    const ts = p.sa / 100 + F.sa;
    const tw0 = p.wa / 100 + F.wa;
    if (R.up > 0.03) {
      W1.push('The brightest areas are turning into plain white. Lower Highlights or Exposure.');
    }
    if (p.sh > 60) {
      W1.push('Shadows this bright look flat and grey. Keep some darkness.');
    }
    if (tc > 0.42) {
      W1.push('That much contrast looks harsh. Ease it back.');
    }
    if (ts > 0.3 || R.ch > 0.06) {
      W1.push('The colours look painted. Lower Saturation.');
    }
    if (p.hi < -75) {
      W1.push('Highlights pulled this far look dull and grey.');
    }
    if (tw0 > 0.32) {
      W1.push('Now it looks too orange.');
    }
    warn.textContent = W1[0] || '';
    let a;
    if (O.tilt) {
      const [l] = pic(O.edge[0], O.edge[1]);
      const [l2] = pic(O.edge[0], O.edge[2]);
      const K = O.keep;
      const B = [pic(K[0], K[1]), pic(K[2], K[1]), pic(K[0], K[3]), pic(K[2], K[3])];
      const inside = B.every(b => b[0] > 14 && b[0] < W - 14 && b[1] > 8 && b[1] < H - 6);
      const out2 = Math.min(l, l2) >= W - 2;
      a = [
        Math.abs(p.st + O.tilt) <= 0.65,
        out2 && inside,
        R.mean > ref * 0.84 && R.mean < ref * 1.2,
        tw0 > -0.14 && tw0 < 0.32,
        !W1.length
      ];
      if (out2 && !inside && !W1.length) {
        warn.textContent = 'The gull is too close to the edge. Drag the photo, or crop less.';
      }
    } else {
      a = [p.sh <= 45, tc > -0.12 && tc <= 0.35, ts > -0.14 && ts <= 0.25 && Math.abs(tw0) <= 0.3, !W1.length];
    }
    if (g.set(a) && !won) {
      won = true;
      playSound('yes');
      ok();
      toast('Now compare it with the original');
    }
  }
  const need = z => {
    if (z) {
      geo = true;
    }
    if (!raf) {
      raf = requestAnimationFrame(paint);
    }
  };
  const SL = {};
  const show = i => {
    const b = $('.sl', e);
    b.textContent = '';
    O.tabs[i][1].forEach(k => {
      const t = EDIT_CONTROLS[k];
      const s = rangeInput(t[0], t[1], t[2], p[k], t[3], t[4] || (v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v)), v => {
        p[k] = v;
        if (before) {
          flip();
        }
        if (k === 'st') {
          gr.hidden = false;
          clearTimeout(tw);
          tw = setTimeout(() => (gr.hidden = true), 1200);
        }
        need(k === 'st' || k === 'cr');
      });
      SL[k] = s;
      b.append(s.el);
    });
    if (O.tabs[i][1].includes('cr')) {
      b.append(fromHtml('<p class="note">After cropping in, drag the photo or use the arrow keys to choose what stays.</p>'));
    }
  };
  const tb = pickOne(
    'Editing steps',
    O.tabs.map(t => t[0]),
    0,
    show
  );
  $('.tb', e).append(tb.el);
  show(0);
  const bf = $('.bf', e);
  const flip = () => {
    before = !before;
    bf.setAttribute('aria-pressed', before);
    need(true);
  };
  bf.onclick = flip;
  $('.rs', e).onclick = () => {
    Object.assign(p, P0, O.start);
    cx = w0 / 2;
    cy = h0 / 2;
    before = false;
    bf.setAttribute('aria-pressed', false);
    tb.set(0);
    show(0);
    need(true);
    playSound('tick');
  };
  if (O.tilt) {
    let d = null;
    const mv = (dx, dy) => {
      const a = V.a;
      const k = 1 / V.z;
      cx -= (dx * Math.cos(a) + dy * Math.sin(a)) * k;
      cy -= (-dx * Math.sin(a) + dy * Math.cos(a)) * k;
      need(true);
    };
    cv.addEventListener('pointerdown', q => {
      if (before || !V) {
        return;
      }
      d = [q.clientX, q.clientY];
      cv.setPointerCapture(q.pointerId);
    });
    cv.addEventListener('pointermove', q => {
      if (!d) {
        return;
      }
      const r = W / cv.clientWidth;
      mv((q.clientX - d[0]) * r, (q.clientY - d[1]) * r);
      d = [q.clientX, q.clientY];
    });
    for (const k of ['pointerup', 'pointercancel']) {
      cv.addEventListener(k, () => (d = null));
    }
    cv.addEventListener('keydown', q => {
      const m = { ArrowLeft: [20, 0], ArrowRight: [-20, 0], ArrowUp: [0, 20], ArrowDown: [0, -20] }[q.key];
      if (m && V && !before) {
        q.preventDefault();
        mv(m[0], m[1]);
      }
    });
  } else {
    cv.removeAttribute('tabindex');
    cv.style.cursor = 'default';
  }
  w.append(e);
  const [pk, nm] = O.pic.split(':');
  Sim.pictures(pk)
    .then(async P => {
      const im = await Sim.image(P[nm || pk]);
      S = document.createElement('canvas');
      S.width = w0;
      S.height = h0;
      const y = S.getContext('2d');
      y.translate(w0 / 2, h0 / 2);
      y.rotate((O.tilt * Math.PI) / 180);
      y.drawImage(im, -px, -py);
      if (dead) {
        return;
      }
      crop(P0);
      ref = tone(P0, { ev: 0, wa: 0, co: 0, sa: 0 }).mean;
      geo = true;
      paint();
    })
    .catch(picturesLost(e));
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(tw);
  };
}
