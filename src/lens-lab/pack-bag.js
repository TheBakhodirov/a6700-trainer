/* Pack a bag for a trip. */

import { lensById } from '../content/lenses.js';
import { strongestBlur } from './compare.js';
import { barArt, rulerArt } from './drawings.js';
import { labHead } from './head.js';
import { lensShelf } from './shelf.js';
import { CAMERA_GRAMS, CAN_GRAMS, isZoom, stopText, weightText } from './words.js';
import { $, $$ } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { progress, saveProgress } from '../progress/store.js';
import { section } from '../ui/section.js';

const anyLens = (L, f) => L.some(f);
export const BAG_JOBS = [
  [
    'Landscapes and rooms',
    L => {
      const w = Math.min(...L.map(l => l.f[0]));
      return w <= 13
        ? [2, `${w} mm shows a whole room.`]
        : w <= 18
          ? [2, `${w} mm is wide enough for most views.`]
          : w <= 24
            ? [1, `${w} mm is a little tight in rooms.`]
            : [0, `Nothing wider than ${w} mm.`];
    }
  ],
  [
    'Everyday and family',
    L =>
      anyLens(L, l => l.f[0] <= 24 && l.f[1] >= 45)
        ? [2, 'One lens covers the lengths you use most.']
        : anyLens(L, l => l.f[0] <= 35 && l.f[1] >= 23)
          ? [1, 'It works, but you walk instead of zooming.']
          : [0, 'No lens from 23 to 35 mm.']
  ],
  [
    'Dim rooms and evenings',
    L => {
      const n = Math.min(...L.filter(l => l.f[0] <= 56 && l.f[1] >= 15).map(l => l.min(l.f[0])), 40);
      return n <= 5
        ? [2, `${stopText(n)} keeps the ISO low.`]
        : n <= 9
          ? [2, 'f/2.8 copes with most rooms.']
          : n < 40
            ? [1, `At ${stopText(n)} expect grain.`]
            : [0, 'No bright lens for rooms.'];
    }
  ],
  [
    'Portraits',
    L => {
      const m = Math.max(...L.filter(l => l.f[1] >= 45).map(l => strongestBlur(l).v), 0);
      return m >= 17
        ? [2, m > 35 ? 'The background melts away.' : 'Soft backgrounds at the long end.']
        : m > 0
          ? [1, 'Natural faces, but a busy background.']
          : [0, 'Nothing long enough for a face.'];
    }
  ],
  [
    'Sport, stage and children at play',
    L =>
      anyLens(L, l => l.f[1] >= 100 && l.min(l.f[1]) <= 9)
        ? [2, 'Long and bright.']
        : anyLens(L, l => l.f[1] >= 135)
          ? [1, 'Long enough, but it needs daylight.']
          : anyLens(L, l => l.f[1] >= 70)
            ? [1, 'You have to be close to the action.']
            : [0, 'Nothing long enough.']
  ],
  [
    'Birds and wildlife',
    L => {
      const m = Math.max(...L.map(l => l.f[1]));
      return m >= 350
        ? [2, `${m} mm fills the frame with an owl.`]
        : m >= 200
          ? [1, `${m} mm is fine for tame animals.`]
          : [0, 'Animals stay small in the photo.'];
    }
  ],
  [
    'Small things close up',
    L => {
      const m = Math.max(...L.map(l => Math.max(...l.mg)));
      return m >= 0.33
        ? [2, `A thing of ${Math.round(23.3 / m / 10)} cm fills the photo.`]
        : m >= 0.19
          ? [1, 'Flowers yes, insects no.']
          : [0, 'No lens here focuses close enough.'];
    }
  ],
  [
    'Video in your hand',
    L =>
      anyLens(L, l => l.os && l.f[0] <= 24)
        ? [2, 'A stabilized lens that is wide enough.']
        : anyLens(L, l => l.f[0] <= 20)
          ? [1, 'Wide enough, but only the camera steadies it.']
          : [0, 'Too narrow to film from the hand.']
  ]
];
export function bagPage() {
  labHead('lab-bag', 'Pack my bag', 'Choose one, two or three lenses and see what the bag can do.');
  let ids = String(progress.set.bag || 's1850,s50120')
    .split(',')
    .filter(lensById)
    .slice(0, 3);
  const b = section('lab', '<div class="bag" aria-live="polite"></div>');
  const B = $('.bag', b);
  const s = section('', '<h2>The shelf</h2><p class="soft">Press a lens to put it in or take it out.</p>');
  const draw = () => {
    const L = ids.map(lensById).sort((x, y) => x.f[0] - y.f[0]);
    const g = L.reduce((n, l) => n + l.g, 0) + CAMERA_GRAMS;
    if (!L.length) {
      B.innerHTML = '<p>The bag is empty. Choose a lens on the shelf below.</p>';
      return;
    }
    const R = BAG_JOBS.map(([n, f]) => [n, ...f(L)]);
    const gap = [];
    let end = L[0].f[1];
    L.slice(1).forEach(l => {
      if (l.f[0] > end) {
        gap.push([end, l.f[0]]);
      }
      end = Math.max(end, l.f[1]);
    });
    const G = gap.filter(x => x[1] / x[0] > 1.7);
    B.innerHTML = `<div class="two"><div><div class="lr hd" aria-hidden="true"><span></span>${rulerArt()}<span></span></div>${L.map(l => `<div class="lr in"><span class="nm"><b>${l.sh}</b></span><span class="bw">${barArt(l)}</span><span class="fc"><button type="button" class="btn q s" data-x="${l.id}" aria-label="Take out the ${l.sh}">Take out</button></span></div>`).join('')}<p class="bgw"><b>${weightText(g)}</b> with the camera, ${g < CAN_GRAMS * 2.4 ? 'about two full drinks cans' : `about ${Math.round(g / CAN_GRAMS)} full drinks cans`}.</p><p>${G.length ? `There is a hole from ${G[0][0]} to ${G[0][1]} mm. ` : gap.length ? `The small hole from ${gap[0][0]} to ${gap[0][1]} mm does not matter: one step forward closes it. ` : L.length > 1 ? 'No holes in the range. ' : ''}${L.length === 1 && isZoom(L[0]) ? 'One lens means you never change it, and never miss a moment while you do.' : L.length > 2 ? 'With three lenses you will change often. Many people leave the third at home.' : ''}</p></div><div><h3>What it is good for</h3><ul class="can">${R.map(([n, v, t]) => `<li class="v${v}"><b>${n}</b><span>${t}</span><i class="vh">${['Not possible', 'Possible', 'Good'][v]}</i></li>`).join('')}</ul></div></div>`;
    $$('[data-x]', B).forEach(
      x =>
        (x.onclick = () => {
          put(x.dataset.x);
          sh.sync();
          $('.lr[data-l="' + x.dataset.x + '"]', s).focus({ preventScroll: true });
        })
    );
  };
  const put = i => {
    if (ids.includes(i)) {
      ids = ids.filter(x => x !== i);
    } else if (ids.length > 2) {
      toast('Three lenses at most. Take one out first.');
      return;
    } else {
      ids.push(i);
    }
    progress.set.bag = ids.join(',');
    saveProgress(true);
    playSound('tick');
    draw();
  };
  const sh = lensShelf(s, i => ids.includes(i), put);
  draw();
  return 'Pack my bag';
}
