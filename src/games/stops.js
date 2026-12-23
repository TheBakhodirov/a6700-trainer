/* Stop swap: trade stops in your head. */

import { Sim } from '../engine/index.js';
import { choices, countdown, pauseButton, scoreRow } from './kit.js';
import { fromHtml } from '../lib/dom.js';
import { pick, shuffle } from '../lib/random.js';
import { lessonLink } from '../progress/lessons.js';

export const stopsGame = (host, api) => {
  const [a, b, row] = scoreRow(host, '60 s', '0 right', 'stops');
  const box = fromHtml('<div></div>');
  host.append(box, fromHtml('<p class="ky sm soft" style="margin:12px 0 0">Keys 1 to 4 choose an answer.</p>'));
  let n = 0;
  let tot = 0;
  const FN = [3, 6, 9, 12, 15, 18, 21, 24];
  const FS = [0, 3, 6, 9, 12, 15, 18];
  const weak = {};
  const names = { A: 'aperture', T: 'shutter speed', S: 'ISO' };
  const clock = countdown(
    60,
    s => (a.textContent = s + ' s'),
    () => {
      const w = Object.keys(weak).sort((x, y) => weak[y] - weak[x])[0];
      api.end(
        n,
        `${n} right out of ${tot}. ${n >= 12 ? 'You think in stops.' : 'Say the steps aloud: each full stop is double or half.'}${w ? ` Practise next: finding the ${names[w]}.${lessonLink('stops')}` : ''}`
      );
    }
  );
  const off = pauseButton(host, row, clock, api);
  const nm = { A: i => Sim.apertures[i - 3].s, T: i => Sim.shutters[i + 15].s.replace('"', ' s'), S: i => 'ISO ' + Sim.isos[i].s };
  const next = () => {
    // first single stops of aperture and shutter, then ISO, then two stops at once
    const N = pick(FN);
    const T = 3 * ((2 + Math.random() * 9) | 0);
    const I = pick(FS);
    const k = pick(n < 3 ? ['AT', 'TA'] : ['AT', 'TA', 'TS', 'AS', 'ST']);
    const d = pick(n < 6 ? [-3, 3] : [-6, -3, 3, 6]);
    const from = k[0];
    const to = k[1];
    const v = { A: N, T, S: I };
    const w = { A: 1, T: 1, S: -1 };
    const lim = { A: [3, 27], T: [0, 36], S: [0, 24] };
    const o = Object.assign({}, v);
    o[from] += d;
    o[to] = v[to] - (d * w[from]) / w[to];
    if (o[from] < lim[from][0] || o[from] > lim[from][1] || o[to] < lim[to][0] || o[to] > lim[to][1]) {
      return next();
    }
    const set = new Set([nm[to](o[to])]);
    [-3, 3, -6, 6, 9, -9].forEach(e => {
      const q = o[to] + e;
      if (set.size < 4 && q >= lim[to][0] && q <= lim[to][1]) {
        set.add(nm[to](q));
      }
    });
    box.textContent = '';
    const ask = `You change the ${names[from]} to ${nm[from](o[from])}. Which ${names[to]} keeps the same brightness?`;
    box.append(
      fromHtml(
        `<div class="card" style="margin-bottom:14px"><p class="soft">Correct exposure</p><p class="big" style="font-size:clamp(24px,5vw,40px)">${nm.A(v.A)}, ${nm.T(v.T)}, ${nm.S(v.S)}</p><h2 class="h3" style="margin:0;font-weight:560;line-height:1.4">${ask.replace(nm[from](o[from]), '<b>$&</b>')}</h2></div>`
      )
    );
    choices(
      box,
      shuffle([...set]),
      nm[to](o[to]),
      ok => {
        tot++;
        if (ok) {
          n++;
        } else {
          weak[to] = (weak[to] || 0) + 1;
        }
        b.textContent = n + ' right';
        if (ok) {
          setTimeout(next, 350);
          return;
        }
        clock.hold('read');
        box.append(
          fromHtml(
            `<div class="why n" role="status"><b>Not this time. The clock waits while you read.</b>${nm[from](o[from])} makes the photo ${Math.abs(d) / 3 === 1 ? 'one stop' : 'two stops'} ${d * w[from] > 0 ? 'darker' : 'brighter'}. ${nm[to](o[to])} cancels that.</div>`
          )
        );
        const f = fromHtml('<button class="btn" type="button" style="scroll-margin-bottom:96px">Next</button>');
        f.onclick = () => {
          clock.go('read');
          next();
        };
        box.append(f);
        f.focus({ preventScroll: true });
        f.scrollIntoView({ block: 'nearest' });
      },
      ask
    );
  };
  next();
  return () => {
    clock();
    off();
  };
};
