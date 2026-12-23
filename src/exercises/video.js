/* Frame rate, shutter speed and flicker. */

import { Dial } from '../camera/dial.js';
import { Sim } from '../engine/index.js';
import { clampTo, goalList, pickOne, picturesLost } from './kit.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';

const VIDEO_REGIONS = [
  { n: 'PAL regions', hz: 50, r: [25, 50, 100] },
  { n: 'NTSC regions', hz: 60, r: [24, 30, 60, 120] }
];
const VIDEO_SHUTTERS = [25, 30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 1000, 2000];
export function videoExercise(w, c, ok) {
  const V = 760;
  const W = 720;
  const H = 480;
  const LEN = 300;
  const v = { reg: 0, fps: 25, sh: 1000, slow: false, lamp: false };
  let step = 0;
  let dead = false;
  let raf = 0;
  let run = !reducedMotion;
  let clock = 0;
  let lastT = 0;
  let key = '';
  let bg = null;
  const fox = [];
  let dial = null;
  const e = fromHtml(
    `<div class="cam wx"><div class="vf"><canvas class="v" width="${W}" height="${H}" role="img" aria-label="A gull flies past the camera"></canvas><div class="osd"><div class="t"><span class="m"></span><span class="s"></span></div></div></div><div class="gb"></div><p class="say" aria-live="polite"></p><div class="row"><button class="chip pl" type="button"></button><button class="chip nx" type="button">Next picture</button></div><div class="reg"></div><div class="opts fr"><em>Rate</em></div><div class="dl dials"></div><div class="opts pb"><em>Play at</em></div><div class="opts li"><em>Light</em></div></div>`
  );
  const cv = $('canvas', e);
  const x = cv.getContext('2d');
  const say = $('.say', e);
  const ly = document.createElement('canvas');
  ly.width = W;
  ly.height = H;
  const lx = ly.getContext('2d');
  const G1 = ['Playback at normal speed', 'Shutter about double the frame rate', 'Up to 60 pictures a second'];
  const G2 = ['Playback four times slower', 'At least 24 new pictures every second', 'Shutter still about double'];
  const g = goalList('1 of 2: make the gull fly naturally at normal speed.', G1);
  $('.gb', e).replaceWith(g.el);
  const near = () => Math.abs(Math.log2(v.sh / (v.fps * 2))) < 0.36;
  const seen = () => (v.slow ? v.fps / 4 : Math.min(60, v.fps));
  const chips = (box, L, get, set) => {
    $$('.chip', box).forEach(b => b.remove());
    L.forEach(([t, k]) => {
      const b = fromHtml(`<button class="chip" type="button">${t}</button>`);
      b.k = k;
      b.onclick = () => {
        playSound('tick');
        set(k);
        up();
      };
      box.append(b);
    });
    box.sync = () => $$('.chip', box).forEach(b => b.setAttribute('aria-pressed', b.k === get()));
  };
  const shutters = () => {
    const L = VIDEO_SHUTTERS.filter(s => s >= v.fps * 0.99);
    if (!L.includes(v.sh)) {
      v.sh = L[0];
    }
    dial = Dial(
      'Shutter speed',
      L.map(s => ({ s: '1/' + s, i: s })),
      q => {
        v.sh = q.i;
        up();
      }
    );
    $('.dl', e).replaceChildren(dial.el);
    dial.set(L.indexOf(v.sh));
  };
  const rates = () =>
    chips(
      $('.fr', e),
      VIDEO_REGIONS[v.reg].r.map(r => [r + 'p', r]),
      () => v.fps,
      r => {
        v.fps = r;
        shutters();
      }
    );
  const reg = pickOne(
    'Region',
    VIDEO_REGIONS.map(r => r.n),
    0,
    i => {
      const k = VIDEO_REGIONS[v.reg].r.indexOf(v.fps);
      v.reg = i;
      v.fps = i ? [24, 60, 120][k] : [25, 25, 50, 100][k];
      rates();
      shutters();
      up();
    }
  );
  $('.reg', e).append(reg.el);
  chips(
    $('.pb', e),
    [
      ['Normal speed', false],
      ['4× slower', true]
    ],
    () => v.slow,
    k => {
      v.slow = k;
      clock = 0;
    }
  );
  chips(
    $('.li', e),
    [
      ['Daylight', false],
      ['Indoor lamps', true]
    ],
    () => v.lamp,
    k => (v.lamp = k)
  );
  // flicker: lamps pulse at twice the mains frequency; an exposure that covers whole pulses hides it
  const pulse = () => {
    const f = VIDEO_REGIONS[v.reg].hz * 2;
    const a = (Math.PI * f) / v.sh;
    return v.lamp ? 0.62 * Math.abs(Math.sin(a) / a) : 0;
  };
  function up() {
    ['.fr', '.pb', '.li'].forEach(k => $(k, e).sync());
    $('.m', e).textContent = `${v.fps}p   1/${v.sh}`;
    const n = near();
    const fast = v.sh > v.fps * 2;
    const p = pulse();
    const s = seen();
    $('.s', e).textContent = v.slow ? '4× slower' : '';
    const a = v.slow
      ? s >= 24
        ? `Smooth: ${v.fps} pictures every second, stretched four times, still leave ${Math.round(s)} new ones a second.`
        : `Jerky: ${v.fps} pictures every second, stretched four times, leave only ${Math.round(s)} new ones a second. Slow motion needs a higher frame rate.`
      : v.fps > 60
        ? 'Very smooth, but the extra pictures are meant for slow motion.'
        : v.fps > 30
          ? 'Smooth, like live sport on television.'
          : n
            ? 'The look of cinema: a few pictures, each with a soft smear that joins it to the next.'
            : '';
    const m = n
      ? ''
      : fast
        ? v.slow && s < 24
          ? ''
          : 'Each picture is very crisp, so the movement looks choppy. Slow the shutter.'
        : 'Each picture smears for a long time, so the gull looks mushy. Speed the shutter up.';
    const l =
      p > 0.07
        ? `The lamps flicker, because they pulse ${VIDEO_REGIONS[v.reg].hz * 2} times a second. Use 1/${VIDEO_REGIONS[v.reg].hz} or 1/${VIDEO_REGIONS[v.reg].hz === 50 ? 100 : 125}.`
        : '';
    say.textContent = [l, a, m].filter(Boolean).slice(0, 2).join(' ');
    key = '';
    const good = g.set(step ? [v.slow, v.slow && s >= 24, n] : [!v.slow, n, v.fps <= 60]);
    if (step < 2 && good) {
      step++;
      playSound('yes');
      if (step === 1) {
        g.text('2 of 2: now show the same run four times slower, and keep it smooth.', G2);
        g.set([v.slow, v.slow && s >= 24, n]);
      } else {
        g.text('Both done. Try the other region, or the indoor lamps.');
        ok();
      }
    }
    if (!raf) {
      paint();
    }
  }
  const foxAt = (ctx, t) => {
    const q = (((t * 17) % 8) + 8) % 8;
    const i = q | 0;
    const f = v.slow ? clampTo((q - i - 0.55) / 0.45, 0, 1) : 0;
    const X = t * V - LEN;
    const y = 95 + Math.sin((q / 8) * 6.283) * 9;
    const al = ctx.globalAlpha;
    ctx.globalAlpha = al * (1 - f);
    ctx.drawImage(fox[i], X, y, LEN, LEN * 0.75);
    if (f) {
      ctx.globalAlpha = al * f;
      ctx.drawImage(fox[(i + 1) % 8], X, y, LEN, LEN * 0.75);
    }
    ctx.globalAlpha = al;
  };
  function paint() {
    if (!bg || dead) {
      return;
    }
    const T = (W + LEN) / V;
    const N = Math.floor(T * v.fps);
    const k = Math.floor(clock * v.fps + 1e-6) % N;
    const id = k + '|' + v.fps + v.sh + v.slow + v.lamp;
    if (id === key) {
      return;
    }
    key = id;
    const t0 = k / v.fps;
    const D = 1 / v.sh;
    const n = clampTo(Math.ceil((D * V) / 1.7), 1, 24);
    x.globalAlpha = 1;
    x.drawImage(bg, 0, 0, W, H);
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, W, H);
    lx.globalCompositeOperation = 'lighter';
    lx.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) {
      foxAt(lx, t0 + (D * i) / n);
    }
    x.drawImage(ly, 0, 0);
    const p = pulse();
    if (p > 0.02) {
      const f = VIDEO_REGIONS[v.reg].hz * 2;
      for (let y = 0; y < H; y += 6) {
        const b = p * Math.cos(6.283 * (f * t0 + (y / H) * 1.6));
        x.fillStyle = b > 0 ? `rgba(255,236,200,${b * 0.5})` : `rgba(0,0,0,${-b})`;
        x.fillRect(0, y, W, 6);
      }
    }
    x.fillStyle = '#000b';
    x.fillRect(0, H - 44, W, 44);
    x.fillStyle = '#efefef';
    for (let i = 0; i < N; i++) {
      const X = (i / v.fps) * V - 40;
      x.fillStyle = i === k ? '#ff6a55' : '#d9d9d9';
      x.fillRect(X, H - (i === k ? 34 : 29), Math.max(2, Math.min(D, 1 / v.fps) * V - (v.sh <= v.fps ? 1.5 : 0)), i === k ? 24 : 14);
    }
  }
  const loop = q => {
    raf = 0;
    if (dead || !run) {
      return;
    }
    const d = Math.min(0.1, (q - lastT) / 1000);
    lastT = q;
    clock = (clock + d / (v.slow ? 4 : 1)) % ((W + LEN) / V);
    paint();
    raf = requestAnimationFrame(loop);
  };
  const pl = $('.pl', e);
  const nx = $('.nx', e);
  const play = r => {
    run = r;
    pl.textContent = r ? 'Pause' : 'Play';
    nx.disabled = r;
    cancelAnimationFrame(raf);
    raf = 0;
    if (r) {
      lastT = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  pl.onclick = () => play(!run);
  nx.onclick = () => {
    const T = (W + LEN) / V;
    const N = Math.floor(T * v.fps);
    clock = (((Math.floor(clock * v.fps + 1e-6) + 1) % N) + 0.01) / v.fps;
    paint();
  };
  rates();
  w.append(e);
  shutters();
  clock = 0.45;
  up();
  play(run);
  const ro = new ResizeObserver(() => dial && dial.paint());
  ro.observe(e);
  Sim.pictures('sprites')
    .then(async P => {
      const b = await Sim.image(P.field);
      for (let i = 0; i < 8; i++) {
        fox.push(await Sim.image(P['fox_side_' + i]));
      }
      bg = b;
      key = '';
      paint();
    })
    .catch(picturesLost(e));
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
