/* Compare two lenses. */

import { LENS_LIST, lensById, ringMarksOf } from '../content/lenses.js';
import { scaleArt } from './drawings.js';
import { mountFinder } from './finder.js';
import { labHead } from './head.js';
import { PLACES, fitsPlace, placeTabs } from './places.js';
import { LENS_FACTS, labChoice } from './try-a-lens.js';
import { CAN_GRAMS, isZoom, timesText, weightText } from './words.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { section, setAddress } from '../ui/section.js';

const LENS_PAIRS = [
  ['s1850', 't1770', 'Small, or longer and stabilized?'],
  ['p1650', 's1850', 'Is the brighter zoom worth it?'],
  ['s1850', 't1650', 'The two small f/2.8 zooms'],
  ['s50120', 's56', 'Zoom or portrait prime?'],
  ['p70350', 'p200600', 'How much reach do birds need?'],
  ['s30', 'p35', 'The two everyday primes'],
  ['p18135', 't18300', 'Which travel zoom?']
];
export function comparePage(id) {
  const [a0, b0] = (id || '').split('-');
  const L = [lensById(a0) || lensById('s1850'), null];
  L[1] =
    lensById(b0) ||
    lensById(
      (LENS_PAIRS.find(p => p[0] === L[0].id) || LENS_PAIRS.find(p => p[1] === L[0].id) || []).find(x => x !== L[0].id && lensById(x)) ||
        (L[0].id === 't1770' ? 's1850' : 't1770')
    );
  let place = labChoice.place;
  if (!L.every(l => fitsPlace(l, place))) {
    place = 'lookout';
  }
  labHead('compare', 'Compare two lenses', 'The same place through both. Turn the rings on either side.', 1);
  const b = section(
    'lab',
    `<div class="row pr"><label class="pk"><span class="vh">First lens</span><select></select></label><span class="soft">or</span><label class="pk"><span class="vh">Second lens</span><select></select></label></div><div class="row cpr"><div class="pls0"></div><div class="tabs ats" role="group" aria-label="Zoom both"><button type="button" data-a="wide">Widest</button><button type="button" data-a="same">Same length</button><button type="button" data-a="long">Longest</button></div></div><p class="soft pd"></p><div class="duo2"><div></div><div></div></div><div class="dif"></div>`
  );
  const G = $$('.duo2>div', b);
  const F = [];
  const opts = LENS_LIST.map(l => `<option value="${l.id}">${l.sh}</option>`).join('');
  const table = () => {
    const D = $('.dif', b);
    const [p, q] = L;
    D.textContent = '';
    D.append(
      fromHtml(
        `<div class="dfa"><h3>What the difference means</h3><ul class="pl">${lensDifferences(p, q)
          .map(t => `<li>${t}</li>`)
          .join('')}</ul></div>`
      ),
      fromHtml('<div class="dfb"></div>')
    );
    $('.dfb', D).append(scaleArt(L), fromHtml('<p class="sm soft">Both to scale, next to a drinks can.</p>'));
    D.append(
      fromHtml(
        `<table class="cmpt"><thead><tr><td></td><th scope="col">${p.sh}</th><th scope="col">${q.sh}</th></tr></thead><tbody>${LENS_FACTS.map(([n, f]) => `<tr><th scope="row">${n}</th><td>${f(p)}</td><td>${f(q)}</td></tr>`).join('')}</tbody></table>`
      )
    );
  };
  let at = 'long';
  const ends = l => {
    const r = PLACES[place].ring(l);
    return [r[0], r[r.length - 1]];
  };
  const start = i => {
    const [A, B] = L.map(ends);
    const me = [A, B][i];
    if (place === 'close') {
      return L[i].mg[0] > L[i].mg[1] ? L[i].f[0] : L[i].f[1];
    }
    return at === 'wide' ? me[0] : at === 'long' ? me[1] : Math.max(me[0], Math.min(me[1], Math.min(A[1], B[1])));
  };
  const again = () => F.forEach((f, i) => f.set({ lens: L[i], place, f: start(i), N: 0 }));
  L.forEach((l, i) => {
    G[i].append(fromHtml(`<h3 class="lnm">${l.sh}</h3>`));
    F[i] = mountFinder(G[i], { lens: l.id, place, f: start(i), name: l.sh, liveW: 420 });
  });
  const desc = () => {
    $('.pd', b).textContent = PLACES[place].d;
    const w = $('.ats', b);
    w.hidden = place === 'close';
    $$('button', w).forEach(x => x.setAttribute('aria-pressed', x.dataset.a === at));
  };
  const pt = placeTabs(
    $('.pls0', b),
    () => place,
    k => L.every(l => fitsPlace(l, k)),
    k => {
      place = labChoice.place = k;
      again();
      desc();
    }
  );
  $$('.ats button', b).forEach(
    x =>
      (x.onclick = () => {
        at = x.dataset.a;
        again();
        desc();
        playSound('tick');
      })
  );
  $$('select', b).forEach((s, i) => {
    s.innerHTML = opts;
    s.value = L[i].id;
    s.onchange = () => {
      L[i] = lensById(s.value);
      if (!L.every(l => fitsPlace(l, place))) {
        place = 'lookout';
      }
      $('.lnm', G[i]).textContent = L[i].sh;
      again();
      pt.sync();
      desc();
      table();
      setAddress(`compare-${L[0].id}-${L[1].id}`);
    };
  });
  desc();
  table();
  labChoice.id = L[0].id;
  section(
    '',
    `<h2>Questions people ask</h2><div class="rows" style="max-width:760px">${LENS_PAIRS.map(([x, y, t]) => `<a href="#compare-${x}-${y}"><span><b>${t}</b><small>${lensById(x).sh} or ${lensById(y).sh}</small></span><span class="e"></span></a>`).join('')}</div>`
  );
  return `${L[0].sh} or ${L[1].sh}`;
}
/* The strongest background blur a lens can give with a face filling the frame: it grows with length ÷ f-number. */
export const strongestBlur = (l, to) => {
  let b = 0;
  let at = l.f[0];
  for (const f of ringMarksOf(l, 0, to || 350)) {
    const v = f / Math.pow(2, l.min(f) / 6);
    if (v > b * 1.02) {
      b = v;
      at = f;
    }
  }
  return { v: b, f: at };
};
export function lensDifferences(p, q) {
  const o = [];
  const S = l => 'the ' + (p.by !== q.by ? l.by : isZoom(l) ? l.f.join('-') : l.f[0] + ' mm');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const big = (a, b) => (a > b ? [p, q] : [q, p]);
  if (p.f[0] !== q.f[0]) {
    const [x, y] = p.f[0] < q.f[0] ? [p, q] : [q, p];
    const r = y.f[0] / x.f[0];
    o.push(
      `<b>Wider:</b> ${S(x)} starts at ${x.f[0]} mm, ${S(y)} at ${y.f[0]} mm. ${r < 1.08 ? 'You will hardly notice.' : `It shows ${Math.round((r - 1) * 100)}% more from side to side.`}`
    );
  }
  if (p.f[1] !== q.f[1]) {
    const [x, y] = big(p.f[1], q.f[1]);
    const r = x.f[1] / y.f[1];
    o.push(
      `<b>Longer:</b> ${isZoom(x) ? `${S(x)} reaches ${x.f[1]} mm` : `${S(x)} has ${x.f[1]} mm`}, so far things look ${timesText(r)} as large as with ${y.f[1]} mm.`
    );
  }
  const lo = Math.max(p.f[0], q.f[0]);
  const hi = Math.min(p.f[1], q.f[1]);
  if (lo <= hi) {
    const f = Math.round(hi);
    const d = q.min(f) - p.min(f);
    if (Math.abs(d) >= 1) {
      const x = d > 0 ? p : q;
      o.push(
        `<b>Brighter:</b> at ${f} mm ${S(x)} lets in ${timesText(Math.pow(2, Math.abs(d) / 3))} as much light, so the ISO can stay lower.`
      );
    } else {
      o.push(`<b>Light:</b> at ${f} mm both let in the same.`);
    }
  } else {
    const x = p.min(p.f[0]) - q.min(q.f[0]);
    o.push(
      `<b>No shared length:</b> they do different jobs, so you may want both.${Math.abs(x) >= 3 ? ` ${cap(S(x < 0 ? p : q))} is the brighter one.` : ''}`
    );
  }
  const a = strongestBlur(p);
  const c = strongestBlur(q);
  const r = a.v / c.v;
  const [x, m, n] = r > 1 ? [p, a, r] : [q, c, 1 / r];
  o.push(
    n < 1.12
      ? '<b>Background blur:</b> about the same in a portrait.'
      : `<b>Background blur:</b> in a portrait ${S(x)} at ${m.f} mm blurs the background ${timesText(n)} as much.`
  );
  const g = Math.abs(p.g - q.g);
  if (g > 25) {
    const [, z] = big(p.g, q.g);
    o.push(
      `<b>Weight:</b> ${S(z)} is ${weightText(g)} lighter${g > 300 ? `, about ${g < 500 ? 'one drinks can' : Math.round(g / CAN_GRAMS) + ' drinks cans'}` : ''}.`
    );
  } else {
    o.push('<b>Weight:</b> nearly the same.');
  }
  if (p.os !== q.os) {
    o.push(`<b>Steadier:</b> ${S(p.os ? p : q)} has its own stabilizer. It helps most with things that hold still, and with video.`);
  }
  const w = Math.max(...p.mg);
  const v = Math.max(...q.mg);
  if (Math.max(w, v) / Math.min(w, v) > 1.25) {
    const y = w > v ? p : q;
    o.push(`<b>Close-ups:</b> ${S(y)} shows small things ${timesText(Math.max(w, v) / Math.min(w, v))} as large.`);
  }
  return o;
}
