/* Give the buttons the functions you need. */

import { bindBody, bodySvg } from '../body/drawing.js';
import { BODY_PARTS } from '../content/body.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';

const KEY_FUNCTIONS = [
  ['ISO', 'ISO', 'wright'],
  ['Exposure Comp.', '±', 'wdown'],
  ['Drive Mode', 'Drive', 'wleft'],
  ['Focus Area', 'Area', 'c2'],
  ['Recognition Target', 'Target', ''],
  ['White Balance', 'WB', '']
];
const KEY_PLACES = {
  c2: ['C2', 0, 'Your index finger drops onto it from the shutter button.'],
  movie: ['the MOVIE button', 1, 'Your index finger can reach it, a little further back than C2.'],
  afon: ['AF-ON', 0, 'Your thumb rests here. Many people keep it for focusing.'],
  c1: ['C1', 0, 'On the thumb rest. Your thumb hardly moves.'],
  fn: ['Fn', 1, 'Easy to reach, but then you lose the quick Fn menu.'],
  wright: ['the wheel, right side', 1, 'Your thumb slides down to the wheel.'],
  wleft: ['the wheel, left side', 1, 'Your thumb slides down to the wheel.'],
  wdown: ['the wheel, bottom', 1, 'Your thumb slides down to the wheel.'],
  wmid: ['the centre button', 1, 'Easy to find without looking, in the middle of the wheel.'],
  c3: ['C3', 2, 'A stretch for the thumb, at the bottom corner.']
};
const KEY_QUESTIONS = [
  ['The room gets darker and nothing else can give. You need more sensitivity.', 0],
  ['The light changes. Brighten the photo a little.', 1],
  ['The children start to run. You want several frames from one press.', 2],
  ['Focus keeps jumping to the fence. Tell the camera where to look.', 3],
  ['A bird lands beside your friend. Look for birds now, not people.', 4],
  ['The lamps turn every face orange.', 5]
];
const KEY_TAGS = {
  c2: [694, 178],
  movie: [764, 184],
  afon: [644, 178],
  c1: [776, 216],
  fn: [644, 330],
  wright: [822, 388],
  wleft: [622, 388],
  wdown: [716, 478],
  wmid: [716, 388],
  c3: [784, 516]
};
export function keysExercise(w, c, ok) {
  const e = fromHtml(
    '<div class="cam wx wxk"><div class="goal"><p></p></div><div class="wxkb"><div><p>Top, for your index finger</p><div class="a"></div></div><div><p>Back, for your thumb</p><div class="b"></div></div></div><p class="say" role="status"></p><div class="wxfl"></div><div class="row"><button class="btn s go" type="button">Start the round</button><button class="btn q s ed" type="button" hidden>Change my buttons</button></div></div>'
  );
  const q = $('.goal p', e);
  const say = $('.say', e);
  const fl = $('.wxfl', e);
  const go = $('.go', e);
  const ed = $('.ed', e);
  const A = KEY_FUNCTIONS.map(f => f[2]);
  let sel = 4;
  let mode = 'set';
  let n = 0;
  let list = [];
  let t0 = 0;
  let log = [];
  let miss = 0;
  let tm;
  const svgs = [
    ['.a', 'top', '642 150 178 98'],
    ['.b', 'back', '586 162 276 368']
  ].map(([p, v, box]) => {
    const s = bodySvg(v);
    s.setAttribute('viewBox', box);
    s.setAttribute('aria-label', 'Buttons on the ' + v + ' of the a6700');
    $$('.hot', s).forEach(k => {
      if (!KEY_PLACES[k.dataset.k]) {
        k.dataset.off = 1;
        k.removeAttribute('tabindex');
        k.removeAttribute('role');
        k.setAttribute('aria-hidden', 'true');
      }
    });
    bindBody(s, (k, el) => press(k, el));
    $(p, e).append(s);
    return s;
  });
  const tags = on =>
    svgs.forEach(s => {
      $$('.tg', s).forEach(t => t.remove());
      $$('.hot[role]', s).forEach(k => {
        const f = A.indexOf(k.dataset.k);
        const p = KEY_TAGS[k.dataset.k];
        k.setAttribute('aria-label', BODY_PARTS[k.dataset.k][0] + (on && f >= 0 ? ', now ' + KEY_FUNCTIONS[f][0] : ''));
        if (!on || f < 0) {
          return;
        }
        const wd = KEY_FUNCTIONS[f][1].length * 10 + 18;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'tg');
        g.innerHTML = `<rect x="${p[0] - wd / 2}" y="${p[1] - 13}" width="${wd}" height="25" rx="7"/><text x="${p[0]}" y="${p[1] + 6}">${KEY_FUNCTIONS[f][1]}</text>`;
        s.append(g);
      });
    });
  const where = k => (k ? KEY_PLACES[k][0].replace(/^the /, '') : 'no button yet');
  const chips = () => {
    fl.textContent = '';
    KEY_FUNCTIONS.forEach((f, i) => {
      const b = fromHtml(`<button class="chip" type="button" aria-pressed="${i === sel}">${f[0]}<small>${where(A[i])}</small></button>`);
      b.onclick = () => {
        sel = i;
        playSound('tick');
        chips();
        $$('button', fl)[i].focus({ preventScroll: true });
        say.textContent = `Now tap the button that should open ${f[0]}.`;
      };
      fl.append(b);
    });
  };
  const setup = () => {
    mode = 'set';
    clearTimeout(tm);
    q.textContent = 'Give all six settings a button. Tap a setting, then a button on the camera.';
    go.hidden = false;
    go.textContent = 'Start the round';
    ed.hidden = true;
    fl.hidden = false;
    const left = A.indexOf('');
    if (left >= 0) {
      sel = left;
    }
    chips();
    tags(true);
    go.disabled = left >= 0;
    say.textContent =
      left >= 0
        ? 'Four settings sit where Sony puts them. Recognition Target and White Balance still need a home.'
        : 'Every setting has a button. Move them around, or start the round.';
  };
  const flash = (el, k) => {
    el.classList.add(k);
    setTimeout(() => el.classList.remove(k), 450);
  };
  function press(k, el) {
    if (mode === 'end') {
      return;
    }
    if (!KEY_PLACES[k]) {
      if (mode === 'set') {
        say.textContent =
          k === 'wup'
            ? 'The top of the wheel is always DISP. It cannot be changed.'
            : `${BODY_PARTS[k][0]} keeps its own job. Pick another button.`;
      }
      return;
    }
    if (mode === 'set') {
      const o = A.indexOf(k);
      const f = KEY_FUNCTIONS[sel][0];
      let x = '';
      if (o >= 0 && o !== sel) {
        A[o] = A[sel];
        x = A[o] ? ` ${KEY_FUNCTIONS[o][0]} moves to ${KEY_PLACES[A[o]][0]}.` : ` ${KEY_FUNCTIONS[o][0]} needs a new button.`;
      }
      A[sel] = k;
      playSound('tick');
      say.textContent = `${f} is on ${KEY_PLACES[k][0]}. ${KEY_PLACES[k][2]}${x}`;
      const left = A.indexOf('');
      if (left >= 0) {
        sel = left;
      }
      chips();
      tags(true);
      go.disabled = left >= 0;
      return;
    }
    if (mode !== 'play') {
      return;
    }
    const i = KEY_QUESTIONS[list[n]][1];
    const t = (performance.now() - t0) / 1000;
    if (A[i] === k) {
      playSound('yes');
      flash(el, 'ok');
      log.push([i, t, miss]);
      say.textContent = `Right: ${KEY_FUNCTIONS[i][0]}, ${t.toFixed(1)} seconds.`;
      mode = 'wait';
      n++;
      tm = setTimeout(n < list.length ? next : end, 1100);
    } else {
      miss++;
      playSound('no');
      flash(el, 'bad');
      const o = A.indexOf(k);
      say.textContent =
        (o >= 0 ? `That opens ${KEY_FUNCTIONS[o][0]}. ` : 'You gave that button no job. ') +
        (miss > 1 ? `You need ${KEY_FUNCTIONS[i][0]}, on ${KEY_PLACES[A[i]][0]}.` : 'Which setting do you need, and where did you put it?');
    }
  }
  const next = () => {
    mode = 'play';
    miss = 0;
    q.textContent = `${n + 1} of ${list.length}: ${KEY_QUESTIONS[list[n]][0]}`;
    say.textContent = 'Press the button you chose.';
    t0 = performance.now();
  };
  const end = () => {
    mode = 'end';
    const good = log.filter(l => !l[2]).length;
    const avg = log.reduce((a, l) => a + l[1], 0) / log.length;
    const slow = log.slice().sort((a, b) => b[1] - a[1])[0];
    const far = KEY_PLACES[A[slow[0]]][1];
    q.textContent = `${good} of ${log.length} right at the first try, ${avg.toFixed(1)} seconds each on average.`;
    say.textContent =
      (good >= 5 ? 'Those buttons work for you. ' : 'Aim for five or more. ') +
      `Slowest: ${KEY_FUNCTIONS[slow[0]][0]} on ${KEY_PLACES[A[slow[0]]][0]}. ` +
      (far ? 'If you need it often, give it a button closer to your fingers.' : 'That button is close, so practice will fix it.');
    tags(true);
    go.hidden = ed.hidden = false;
    go.textContent = 'Play again';
    if (good >= 5) {
      playSound('yes');
      ok();
    }
  };
  go.onclick = () => {
    list = shuffle(KEY_QUESTIONS.map((x, i) => i));
    n = 0;
    log = [];
    go.hidden = ed.hidden = fl.hidden = true;
    tags(false);
    next();
    $('.wxkb .hot[role]', e).focus({ preventScroll: true });
    e.scrollIntoView({ block: 'nearest' });
  };
  ed.onclick = setup;
  w.append(e);
  setup();
  return () => clearTimeout(tm);
}
