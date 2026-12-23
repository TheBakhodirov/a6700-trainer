/* Which lens first? A few questions and an answer. */

import { LENS_LIST } from '../content/lenses.js';
import { strongestBlur } from './compare.js';
import { scaleArt } from './drawings.js';
import { labHead } from './head.js';
import { BAG_JOBS } from './pack-bag.js';
import { apertureText, isZoom, timesText } from './words.js';
import { $, $$ } from '../lib/dom.js';
import { lowerFirst } from '../lib/lower-first.js';
import { playSound } from '../lib/sound.js';
import { progress, saveProgress } from '../progress/store.js';
import { section } from '../ui/section.js';

export const FIRST_LENS_QUESTIONS = [
  [
    'sub',
    'What will you photograph most?',
    [
      ['people', 'People I know'],
      ['travel', 'Places and streets'],
      ['animals', 'Animals and birds'],
      ['close', 'Small things close up'],
      ['all', 'A bit of everything']
    ]
  ],
  [
    'lit',
    'In what light?',
    [
      ['day', 'Mostly daylight'],
      ['dim', 'Often indoors or in the evening']
    ]
  ],
  [
    'pho',
    'What annoys you most about your phone?',
    [
      ['blur', 'The background is never really blurred'],
      ['far', 'Far things look bad'],
      ['dark', 'Photos in the dark are mushy'],
      ['none', 'Nothing in particular']
    ]
  ],
  [
    'kg',
    'How much do you want to carry?',
    [
      ['light', 'As little as possible'],
      ['some', 'A normal lens is fine'],
      ['any', 'Weight does not matter']
    ]
  ],
  [
    'vid',
    'Will you film?',
    [
      ['no', 'Hardly ever'],
      ['yes', 'Often']
    ]
  ],
  [
    'one',
    'How do you want to start?',
    [
      ['one', 'One lens that does most things'],
      ['two', 'One now, another later']
    ]
  ]
];
/* Points and reasons for one lens. The reasons are shown to the learner, so each one names what the lens does for this answer. */
function rateLens(l, A) {
  let p = 0;
  const why = [];
  const add = (n, t) => {
    p += n;
    if (n > 0 && t) {
      why.push([n, t]);
    }
  };
  const m = strongestBlur(l, Math.max(135, l.f[0]));
  const n = l.min(l.f[0]);
  const nEnd = l.min(l.f[1]);
  const mag = Math.max(...l.mg);
  const every = l.f[0] <= 18 && l.f[1] >= 45;
  const z = isZoom(l);
  if (A.sub === 'people') {
    add(
      l.f[1] >= 45 && l.f[0] <= 60 ? Math.min(3, m.v / 13) : l.f[0] <= 35 && l.f[1] >= 28 ? 1.4 : -2,
      `Portraits with a soft background at ${m.f} mm.`
    );
    if (l.f[0] > 60) {
      add(-2);
    }
  }
  if (A.sub === 'travel') {
    add(every ? 3 : l.f[0] <= 24 && !z ? 1 : -1.5, `From wide streets (${l.f[0]} mm) to details (${l.f[1]} mm).`);
    if (l.f[1] >= 100 && every) {
      add(1, 'Long enough for towers and faces across a square.');
    }
  }
  if (A.sub === 'animals' && l.f[1] < 120) {
    add(-6);
  }
  if (A.sub === 'animals') {
    add(l.f[1] >= 350 ? 5 : l.f[1] >= 300 ? 4.2 : l.f[1] >= 200 ? 2 : l.f[1] >= 120 ? 0.5 : -2, `${l.f[1]} mm brings animals close.`);
  }
  if (A.sub === 'close') {
    add(
      mag >= 0.9 ? 5 : mag >= 0.33 ? 3.2 : mag >= 0.25 ? 1.5 : -1,
      mag >= 0.9 ? 'Shows small things at life size.' : `Focuses so close that ${Math.round(2.33 / mag)} cm fill the photo.`
    );
  }
  if (A.sub === 'all') {
    add(every ? 3.4 : -1, `Covers the lengths you use every day, from ${l.f[0]} to ${l.f[1]} mm.`);
  }
  if (A.lit === 'dim') {
    add(n <= 5 ? 2.6 : nEnd <= 9 ? 2 : -1.6, `${apertureText(l)} lets in a lot of light for rooms and evenings.`);
  }
  if (A.pho === 'blur') {
    add(Math.min(2.6, m.v / 14) - 0.8, 'Blurs the background for real.');
  }
  if (A.pho === 'far') {
    add(
      l.f[1] >= 300 ? 2.4 : l.f[1] >= 120 ? 1.8 : l.f[1] >= 70 ? 0.7 : -0.8,
      `Brings far things ${timesText(l.f[1] / 17)} closer than a phone’s main camera.`
    );
  }
  if (A.pho === 'dark') {
    add(n <= 5 ? 2 : n <= 9 ? 1.5 : -0.8, 'Clean photos where a phone turns to mush.');
  }
  add(A.kg === 'light' ? -Math.max(0, l.g - 180) / 110 : A.kg === 'some' ? -Math.max(0, l.g - 420) / 160 : -Math.max(0, l.g - 1200) / 700);
  if (A.kg === 'light' && l.g <= 330) {
    add(0.9, `Only ${l.g} g.`);
  }
  if (A.vid === 'yes') {
    add(
      (l.os ? 1.3 : 0) + (l.f[0] <= 18 ? 0.6 : 0),
      l.os ? 'Its own stabilizer steadies video from the hand.' : 'Wide enough to film from the hand.'
    );
  }
  add(A.one === 'one' ? (every ? 2.2 : -2) : every ? 0.6 : 0, every && A.one === 'one' ? 'You can leave it on the camera all day.' : '');
  if (l.id === 't1650') {
    add(-0.4);
  }
  if (l.f[0] > 130) {
    add(A.sub === 'animals' && A.kg === 'any' ? 0 : -3);
  }
  if (l.f[1] < 14) {
    add(-2);
  }
  if (l.id === 's105' && A.sub !== 'close') {
    add(-2);
  }
  return {
    l,
    p,
    why: why
      .sort((x, y) => y[0] - x[0])
      .slice(0, 3)
      .map(x => x[1])
      .concat(why.length < 2 ? l.good : [])
  };
}
export const adviseLens = A => {
  const R = LENS_LIST.map(l => rateLens(l, A)).sort((x, y) => y.p - x.p);
  const a = R[0];
  const has = BAG_JOBS.map(j => j[1]([a.l])[0]);
  const want = { people: [3, 2, 4], travel: [0, 2, 4], animals: [5, 4, 1], close: [6, 3], all: [2, 3, 4, 5] }[A.sub];
  const more = LENS_LIST.filter(l => l !== a.l && l.f[0] <= 200)
    .map(l => {
      const v = BAG_JOBS.map(j => j[1]([a.l, l])[0]);
      const up = v.map((x, i) => (x - has[i]) * (want.includes(i) ? 3 : 0.8));
      return {
        l,
        i: up.indexOf(Math.max(...up)),
        p:
          up.reduce((x, y) => x + y, 0) +
          rateLens(l, Object.assign({}, A, { one: 'two', sub: A.sub === 'all' ? 'people' : A.sub })).p * 0.35 -
          (l.f[0] < a.l.f[1] && l.f[1] > a.l.f[0] && isZoom(l) && isZoom(a.l) ? 1.6 : 0)
      };
    })
    .sort((x, y) => y.p - x.p)[0];
  return { a, more };
};
export function firstLensPage() {
  labHead('lab-first', 'Which lens first?', 'Six questions, then one lens to start with and one for later.');
  let A = {};
  try {
    A = JSON.parse(progress.set.ask || '{}');
  } catch (e) {}
  const b = section(
    'lab',
    `<div class="two"><div class="qs">${FIRST_LENS_QUESTIONS.map(([k, t, L]) => `<fieldset data-k="${k}"><legend>${t}</legend>${L.map(([v, n]) => `<label class="ckl row"><input type="radio" name="q-${k}" value="${v}"${A[k] === v ? ' checked' : ''}> ${n}</label>`).join('')}</fieldset>`).join('')}</div><div class="ans" aria-live="polite"></div></div>`
  );
  const R = $('.ans', b);
  const draw = () => {
    const left = FIRST_LENS_QUESTIONS.filter(q => !A[q[0]]).length;
    if (left) {
      R.innerHTML = `<h3>Your lens</h3><p class="soft">${left === 6 ? 'Answer the six questions and it appears here.' : left === 1 ? 'One question to go.' : left + ' questions to go.'}</p>`;
      return;
    }
    const { a, more } = adviseLens(A);
    const m = more.l;
    R.innerHTML = `<h3>Start with the ${a.l.sh}</h3><div class="sv"></div><ul class="pl">${a.why.map(t => `<li>${t}</li>`).join('')}</ul><p class="soft">Mind: ${a.l.but}</p><div class="row"><a class="btn s" href="#lens-${a.l.id}">Try it</a></div><h3 style="margin-top:30px">Later, perhaps the ${m.sh}</h3><p>${BAG_JOBS[more.i][0]}: ${lowerFirst(BAG_JOBS[more.i][1]([m])[1])} ${m.good}</p><div class="row"><a class="btn q s" href="#lens-${m.id}">Try it</a><a class="btn q s" href="#compare-${a.l.id}-${m.id}">Compare the two</a></div><p class="sm soft" style="margin-top:22px">If your a6700 comes with the 16-50 mm kit lens, use it for a month first. The camera remembers the length of every photo, and that tells you what you need.</p>`;
    $('.sv', R).append(scaleArt([a.l]));
  };
  $$('input', b).forEach(
    i =>
      (i.onchange = () => {
        A[i.name.slice(2)] = i.value;
        progress.set.ask = JSON.stringify(A);
        saveProgress(true);
        playSound('tick');
        draw();
      })
  );
  draw();
  return 'Which lens first?';
}
