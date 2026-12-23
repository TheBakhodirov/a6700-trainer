/* Find dust on the sensor. */

import { Sim } from '../engine/index.js';
import { clampTo, goalList, picturesLost, rangeInput } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';

export function dustExercise(w, c, ok) {
  const W = 720;
  const H = 480;
  const NS = [2.8, 4, 5.6, 8, 11, 16, 22];
  const SP = shuffle([
    [92, 84],
    [238, 176],
    [330, 62],
    [452, 138],
    [566, 52],
    [642, 196],
    [150, 232],
    [520, 226]
  ])
    .slice(0, 5)
    .map(([x, y]) => ({ x: x + Math.random() * 24 - 12, y: y + Math.random() * 16 - 8, r: 6.5 + Math.random() * 4, f: false }));
  const BI = [
    [200, 118],
    [214, 126],
    [600, 120]
  ];
  let N = 1;
  let at = 0;
  let tries = 0;
  let im = null;
  let cur = null;
  let dead = false;
  const e = fromHtml(
    `<div class="cam wx wxds"><div class="vf"><canvas class="v" width="${W}" height="${H}" tabindex="0" role="application" aria-label="Sky photo. Arrow keys move the marker, Enter marks a dust spot."></canvas><div class="osd"><div class="t"><span class="m"></span><span class="k"></span></div></div></div><div class="gb"></div><p class="say" role="status"></p><div class="sl"></div><div class="row"><button class="chip nx" type="button">Look at another photo</button></div></div>`
  );
  const cv = $('canvas', e);
  const x = cv.getContext('2d');
  const say = $('.say', e);
  const g = goalList('Find all five dust spots.', ['Spots visible', 'All five marked']);
  $('.gb', e).replaceWith(g.el);
  const CROP = [
    [640, 40, 1000, 667],
    [60, 90, 1000, 667]
  ];
  const vis = () => clampTo((N - 1.5) / 4, 0, 1);
  const found = () => SP.filter(s => s.f).length;
  function paint() {
    if (dead) {
      return;
    }
    $('.m', e).textContent = 'f/' + NS[N];
    $('.k', e).textContent = `${found()} of 5`;
    if (!im) {
      return;
    }
    x.globalAlpha = 1;
    x.filter = 'none';
    x.drawImage(im, ...CROP[at], 0, 0, W, H);
    const v = vis();
    const k = 1 + (6 - N) * 0.55;
    SP.forEach(s => {
      if (v > 0) {
        const r = s.r * k;
        const q = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
        q.addColorStop(0, `rgba(30,34,40,${0.5 * v})`);
        q.addColorStop(0.6, `rgba(30,34,40,${0.36 * v})`);
        q.addColorStop(1, 'rgba(30,34,40,0)');
        x.fillStyle = q;
        x.beginPath();
        x.arc(s.x, s.y, r, 0, 7);
        x.fill();
      }
      if (s.f) {
        x.lineWidth = 3;
        x.strokeStyle = '#7ae7bd';
        x.beginPath();
        x.arc(s.x, s.y, 19, 0, 7);
        x.stroke();
      }
    });
    if (!at) {
      x.strokeStyle = '#1b2126';
      x.lineWidth = 2.4;
      x.lineCap = 'round';
      BI.forEach(([X, Y]) => {
        x.beginPath();
        x.moveTo(X - 9, Y - 4);
        x.quadraticCurveTo(X - 4, Y - 6, X, Y);
        x.quadraticCurveTo(X + 4, Y - 6, X + 9, Y - 4);
        x.stroke();
      });
    }
    if (cur) {
      x.strokeStyle = '#fff';
      x.lineWidth = 2;
      x.strokeRect(cur[0] - 16, cur[1] - 16, 32, 32);
    }
  }
  const hit = (X, Y) => {
    const s = SP.find(s => !s.f && Math.hypot(s.x - X, s.y - Y) < 40);
    if (s && vis() > 0.2) {
      s.f = true;
      const n = found();
      playSound(n === 5 ? 'yes' : 'tick');
      g.set([true, n === 5]);
      say.textContent =
        n === 5
          ? 'All five. Look at another photo: the spots sit in exactly the same places, because the dust is in the camera and not in the scene.'
          : `Dust. ${5 - n} to go.`;
      if (n === 5) {
        ok();
      }
    } else if (!SP.some(s => s.f && Math.hypot(s.x - X, s.y - Y) < 40)) {
      playSound('no');
      tries++;
      say.textContent =
        !at && BI.some(b => Math.hypot(b[0] - X, b[1] - Y) < 26)
          ? 'That is a bird. It has a shape and hard edges. Dust is a soft, round, grey dot.'
          : vis() < 0.2
            ? 'You cannot see dust with the aperture this open. Move the slider toward f/22.'
            : tries % 3
              ? 'Nothing there. Look for soft, round, grey dots in the plain sky.'
              : 'Try the smallest aperture. It makes the edges of the dots clearer.';
    }
    paint();
  };
  cv.addEventListener('pointerdown', q => {
    if (q.button) {
      return;
    }
    const r = cv.getBoundingClientRect();
    cur = null;
    hit(((q.clientX - r.left) / r.width) * W, ((q.clientY - r.top) / r.height) * H);
  });
  cv.addEventListener('keydown', q => {
    const m = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[q.key];
    if (m) {
      q.preventDefault();
      cur = cur || [W / 2, H / 3];
      cur = [clampTo(cur[0] + m[0], 16, W - 16), clampTo(cur[1] + m[1], 16, H - 16)];
      paint();
    } else if ((q.key === 'Enter' || q.key === ' ') && cur) {
      q.preventDefault();
      hit(...cur);
    }
  });
  cv.addEventListener('blur', () => {
    cur = null;
    paint();
  });
  const r = rangeInput(
    'Aperture',
    0,
    6,
    N,
    1,
    i => 'f/' + NS[i],
    i => {
      N = i;
      g.set([vis() > 0.7 || found() === 5, found() === 5]);
      say.textContent =
        vis() < 0.2
          ? 'Wide open, the dust is still there, but far too blurred to see.'
          : vis() < 0.7
            ? 'Faint dots begin to show.'
            : 'Now they are clear. Tap each soft, round dot in the sky.';
      paint();
    }
  );
  $('.sl', e).append(r.el);
  $('.nx', e).onclick = () => {
    at = 1 - at;
    playSound('tick');
    say.textContent = 'A different view. The dots have not moved, but the birds are gone.';
    if (at === 0) {
      say.textContent = 'Back to the first photo. Same dots, same places.';
    }
    paint();
  };
  say.textContent = 'Is this sky clean? Close the aperture and look again.';
  w.append(e);
  Sim.pictures('pano')
    .then(async P => {
      im = await Sim.image(P.pano);
      paint();
    })
    .catch(picturesLost(e));
  paint();
  return () => {
    dead = true;
  };
}
