/* Guess the lens. */

import { LENS_LIST } from '../content/lenses.js';
import { walkDistance } from '../content/scenes.js';
import { Sim } from '../engine/index.js';
import { owlPart } from './describe.js';
import { labHead } from './head.js';
import { PLACES, fitsPlace } from './places.js';
import { apertureText, distanceText, lengthText, stopText } from './words.js';
import { $, $$, focusOn, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress } from '../progress/store.js';
import { cleanups, section } from '../ui/section.js';

export function guessRound(i) {
  const R = a => a[(Math.random() * a.length) | 0];
  const mix = a =>
    a
      .map(x => [Math.random(), x])
      .sort((x, y) => x[0] - y[0])
      .map(x => x[1]);
  for (let n = 0; n < 200; n++) {
    const p = ['lookout', 'walk', 'lounge', 'close'][i % 4];
    const l = R(LENS_LIST.filter(x => fitsPlace(x, p) && (p !== 'close' || Math.max(...x.mg) >= 0.12)));
    const f =
      p === 'close' ? (l.mg[0] > l.mg[1] ? l.f[0] : l.f[1]) : Math.random() < 0.5 ? PLACES[p].ring(l)[0] : PLACES[p].ring(l).slice(-1)[0];
    const N = l.min(f);
    const sig = x => {
      if (p === 'close') {
        return Math.max(...x.mg);
      }
      const F = PLACES[p].ring(x);
      if (!F.length) {
        return -1;
      }
      const g = F.reduce((a, b) => (Math.abs(Math.log(b / f)) < Math.abs(Math.log(a / f)) ? b : a));
      return Math.abs(Math.log(g / f)) > 0.28 ? -1 : p === 'lookout' ? 0 : g / Math.pow(2, x.min(g) / 6);
    };
    const me = sig(l);
    /* a wrong answer must be impossible to mistake: it cannot reach this length here, or its blur or close-up is clearly different */
    const bad = LENS_LIST.filter(x => {
      if (x === l) {
        return false;
      }
      const s = sig(x);
      return s < 0 || (p === 'close' ? Math.abs(Math.log(s / me)) > 0.4 : p !== 'lookout' && Math.abs(Math.log(s / me)) > 0.55);
    });
    if (bad.length < 3) {
      continue;
    }
    const why = {
      lookout: `At ${f} mm ${owlPart(f) < 0.05 ? 'you see the whole valley' : `the owl fills ${Math.min(100, Math.round(owlPart(f) * 100))}% of the height`}. None of the others has that length.`,
      walk: `Taken at ${f} mm and ${l.say(N, f) || stopText(N)}, from ${distanceText(walkDistance(f))} away. Look at how large and how soft the background is.`,
      lounge: `Taken at ${f} mm and ${l.say(N, f) || stopText(N)}. The framing and the blur behind Ella give it away.`,
      close: `This is as close as it goes: ${Math.max(1, Math.round(2.33 / Math.max(...l.mg)))} cm fill the photo.`
    }[p];
    return { p, l, f, N, why, o: mix([l, ...mix(bad).slice(0, 3)]) };
  }
}
export function guessPage() {
  labHead('lab-guess', 'Guess the lens', 'Eight photos. Which lens took each one?');
  const b = section('lab', '<div class="lbg job"><div class="lv1"></div><div class="lin gs"></div></div>');
  const V = $('.lv1', b);
  const I = $('.lin', b);
  let i = 0;
  let n = 0;
  let dead = false;
  cleanups.push(() => (dead = true));
  const cv = fromHtml(
    '<canvas class="gph" width="960" height="640" role="img" aria-label="A photo taken with one of the four lenses"></canvas>'
  );
  V.append(cv);
  async function deal() {
    const q = guessRound(i);
    const sc = PLACES[q.p].scene(q.f);
    const c = Sim.make({
      scene: sc,
      lens: q.l.id,
      f: q.f,
      N: q.N,
      mode: 'A',
      pose: (Math.random() * 2) | 0,
      mag: Math.max(0.1, Math.max(...q.l.mg))
    });
    I.innerHTML = `<div class="hud"><span>Photo ${i + 1} of 8</span><span>${n} right</span></div><div class="lch"></div><p class="st" role="status"></p><div class="nx"></div>`;
    const L = $('.lch', I);
    const st = $('.st', I);
    q.o.forEach(l => {
      const e = fromHtml(
        `<button type="button" class="chip lc" data-l="${l.id}"><b>${l.sh}</b><small>${lengthText(l)}, ${apertureText(l)}</small></button>`
      );
      e.onclick = () => {
        const ok = l === q.l;
        n += ok;
        $$('button', L).forEach(x => {
          x.disabled = true;
          x.classList.toggle('yes', x.dataset.l === q.l.id);
        });
        if (!ok) {
          e.classList.add('nope');
        }
        playSound(ok ? 'yes' : 'no');
        st.innerHTML = `${ok ? 'Right.' : `It was the ${q.l.sh}.`} ${q.why}`;
        st.classList.toggle('good', ok);
        $('.hud span:last-child', I).textContent = n + ' right';
        const g = fromHtml(`<button class="btn s" type="button">${i < 7 ? 'Next photo' : 'See the result'}</button>`);
        g.onclick = () => {
          i++;
          i < 8 ? deal() : end();
        };
        $('.nx', I).append(g);
        g.focus({ preventScroll: true });
      };
      L.append(e);
    });
    try {
      await Sim.load(sc);
      if (dead) {
        return;
      }
      Sim.draw(cv, c, { w: 960, shot: true, q: 'full' });
    } catch (e) {
      if (!dead) {
        st.textContent = 'This photo did not load. Check your connection and open the page again.';
      }
    }
  }
  const end = () => {
    const b0 = progress.best.lens || 0;
    const rec = n > b0;
    progress.best.lens = Math.max(b0, n);
    countUp('g_lens');
    gainXp(5 + (rec ? 5 : 0), rec ? 'new best' : 'game');
    I.innerHTML = `<p class="big">${n} of 8</p><p>${n >= 7 ? 'You can read a lens from its photo.' : n >= 4 ? 'Good eye. Look at the framing first, then at the blur.' : 'Look at how much of the scene you see, then how soft the background is.'}</p><p class="soft">${rec ? 'A new personal best.' : `Your best: ${b0} of 8`}</p><div class="row"><button class="btn s" type="button">Play again</button><a class="btn q s" href="#lab-jobs">Lens missions</a></div>`;
    $('button', I).onclick = () => {
      i = n = 0;
      deal();
    };
    focusOn(I);
  };
  deal();
  return 'Guess the lens';
}
