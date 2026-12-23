/* Flash power and room light, two lights with two controls. */

import { Dial } from '../camera/dial.js';
import { Sim } from '../engine/index.js';
import { clampTo, goalList, pickOne, picturesLost, rangeInput } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

export function flashExercise(w, c, ok) {
  const Z = 440;
  const SH = [8, 15, 30, 60, 125, 160, 250, 500];
  const ROOM = -2.6;
  const e = fromHtml(
    `<div class="cam wx"><div class="wxfx"><canvas width="${Z}" height="${Z}" role="img" aria-label="The portrait with the chosen flash"></canvas><div class="dg"></div></div><div class="gb"></div><p class="say" aria-live="polite"></p><div class="fl"></div><div class="pw"></div><div class="dl dials"></div></div>`
  );
  const x = $('canvas', e).getContext('2d');
  const say = $('.say', e);
  let kind = 1;
  let pow = 1;
  let sh = 250;
  let won = false;
  let dead = false;
  let raf = 0;
  const L = {};
  const g = goalList('Make a portrait that looks natural, as if there were no flash at all.', [
    'Soft shadows',
    'Bright enough',
    'Room light still shows',
    'Even from top to bottom'
  ]);
  $('.gb', e).replaceWith(g.el);
  const D = {
    0: '<path d="M96 60v14M88 60h16" stroke="#ffffff" stroke-width="3"/><circle cx="96" cy="84" r="9" fill="#ffffff"/><path d="M86 96l-26 26M106 96l18 18" stroke="#ffffff" stroke-width="2.500" stroke-dasharray="4 5"/>',
    1: '<path d="M58 122L142 116" stroke="#ffe9a8" stroke-width="5"/><path d="M133 109l13 7-12 8" fill="none" stroke="#ffe9a8" stroke-width="4"/>',
    2: '<path d="M50 112L92 38" stroke="#ffe9a8" stroke-width="5"/><path d="M92 38l46 60M92 38l58 46M92 38l34 72" stroke="#ffe9a8" stroke-width="4" stroke-opacity=".75"/>'
  };
  const dia = () =>
    ($('.dg', e).innerHTML =
      `<p class="note">White ceiling</p><svg viewBox="0 16 190 146" role="img" aria-label="${['No flash: only the ceiling lamp', 'The flash points straight at the person', 'The flash points at the ceiling and the light comes back down'][kind]}"><path d="M8 30h174" stroke="#f2f2f2" stroke-width="6"/>${D[kind]}<path d="M22 126h30v-6h8v6h10v26H22z" fill="#8fa09b"/><path d="M70 131h12v16H70z" fill="#696969"/>${kind ? `<rect x="34" y="106" width="20" height="13" rx="2" fill="#f2f2f2" transform="${kind === 2 ? 'rotate(-60 44 113)' : ''}"/>` : ''}<g fill="#d9d9d9"><circle cx="156" cy="104" r="13"/><path d="M138 180c0-40 4-58 18-58s18 18 18 58z"/></g></svg>`);
  // light adds up in linear values: picture = flash x power + room x exposure time
  const stats = () => {
    const F = kind ? Math.pow(2, pow) : 0;
    const A = (Math.pow(2, ROOM) * 60) / sh;
    const cut = kind && sh > 160 ? 160 / sh : 1;
    return { F, A, cut, all: Math.log2(F + A || 1e-6) };
  };
  function up() {
    const q = stats();
    const band = q.cut < 1;
    const bright = Math.abs(q.all) <= 0.62;
    const room = q.A >= 0.15 && sh >= 30;
    const won0 = g.set([kind === 2, bright, room, !band]);
    say.textContent = !kind
      ? sh < 30
        ? 'The room alone needs a long time. Hands and faces move, so everything smears.'
        : 'Only the ceiling lamp. At this speed the photo is far too dark.'
      : band
        ? `1/${sh} is faster than the sync speed. The shutter is already closing when the flash fires, so part of the frame gets no flash.`
        : q.all > 0.62
          ? 'Too bright. Turn the flash down.'
          : q.all < -0.62
            ? 'Too dark. Turn the flash up, or give the room more time.'
            : kind === 1
              ? 'Bright, but flat and harsh, with shiny patches and hard-edged shadows. This is the look people dislike.'
              : sh < 30
                ? 'The room glows, but the slow shutter smears it. Go a little faster.'
                : !room
                  ? 'The light on the subject is soft. The room has gone dark, because the shutter is too fast for it.'
                  : 'Soft light on the face, and the warm room is still there. Nobody will notice the flash.';
    if (won0 && !won) {
      won = true;
      playSound('yes');
      ok();
    }
    if (!raf) {
      raf = requestAnimationFrame(paint);
    }
  }
  const G = new Uint8ClampedArray(4097);
  for (let i = 0; i < 4097; i++) {
    G[i] = Math.pow(i / 4096, 1 / 2.2) * 255;
  }
  const out = x.createImageData(Z, Z);
  function paint() {
    raf = 0;
    if (dead || !L.a) {
      return;
    }
    const q = stats();
    const d = out.data;
    const F = L[kind];
    const A = L[sh < 15 ? 'c' : sh < 30 ? 'b' : 'a'];
    const hi = [q.F, q.F * 0.985, q.F * 0.95];
    for (let y = 0, i = 0; y < Z; y++) {
      const open = q.cut === 1 ? 1 : clampTo((q.cut * Z - y) / 34 + 0.5, 0, 1);
      for (let u = 0; u < Z; u++, i += 4) {
        for (let k = 0; k < 3; k++) {
          let v = A[i + k] * q.A;
          if (F) {
            v += F[i + k] * hi[k] * open;
          }
          d[i + k] = G[v >= 1 ? 4096 : (v * 4096) | 0];
        }
      }
    }
    for (let i = 3; i < d.length; i += 4) {
      d[i] = 255;
    }
    x.putImageData(out, 0, 0);
  }
  const kinds = pickOne('Flash', ['No flash', 'Direct', 'Bounced'], 1, i => {
    kind = i;
    pr.input.disabled = !i;
    dia();
    up();
  });
  $('.fl', e).append(kinds.el);
  const pr = rangeInput(
    'Flash power',
    -3,
    2,
    1,
    1 / 3,
    v => (Math.abs(v) < 0.1 ? 'normal' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)} stops`),
    v => {
      pow = v;
      up();
    }
  );
  $('.pw', e).append(pr.el);
  const dial = Dial(
    'Shutter speed',
    SH.map(s => ({ s: '1/' + s, i: s })),
    q => {
      sh = q.i;
      up();
    }
  );
  $('.dl', e).append(dial.el);
  w.append(e);
  dial.set(SH.indexOf(sh));
  dia();
  up();
  const ro = new ResizeObserver(() => dial.paint());
  ro.observe(e);
  Sim.pictures('series')
    .then(async P => {
      const t = document.createElement('canvas');
      t.width = t.height = Z;
      const y = t.getContext('2d', { willReadFrequently: true });
      const T = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        T[i] = Math.pow(i / 255, 2.2);
      }
      const grab = async (id, tint, m) => {
        const im = await Sim.image(P[id]);
        y.globalAlpha = 1;
        y.drawImage(im, 0, 0, Z, Z);
        for (let i = 1; i <= m; i++) {
          y.globalAlpha = 1 / (i + 1);
          y.drawImage(im, i * 1.6, i * 0.7, Z, Z);
        }
        const a = y.getImageData(0, 0, Z, Z).data;
        const o = new Float32Array(a.length);
        for (let i = 0; i < a.length; i += 4) {
          for (let k = 0; k < 3; k++) {
            o[i + k] = T[a[i + k]] * tint[k];
          }
        }
        return o;
      };
      const warm = [1.75, 1.12, 0.55];
      L[1] = await grab('light_0_0', [1.25, 1.25, 1.25], 0);
      L[2] = await grab('light_1_1', [1.25, 1.25, 1.25], 0);
      L.a = await grab('light_6_1', warm, 0);
      L.b = await grab('light_6_1', warm, 4);
      L.c = await grab('light_6_1', warm, 9);
      if (!dead) {
        paint();
      }
    })
    .catch(picturesLost(e));
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
