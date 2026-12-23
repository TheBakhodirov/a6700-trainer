/* Practice with the Fn screen. */

import { $, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';

const FN_ITEMS = [
  ['Drive Mode', 'Single'],
  ['Focus Mode', 'AF-C'],
  ['Focus Area', 'Wide'],
  ['Recog. Target', 'Human'],
  ['Subject Recog.', 'On'],
  ['Metering', 'Multi'],
  ['Creative Look', 'ST'],
  ['White Balance', 'Auto'],
  ['ISO', 'Auto'],
  ['SteadyShot', 'On'],
  ['Silent Mode', 'Off'],
  ['File Format', 'RAW & J']
];
const FN_QUESTIONS = [
  ['Keep focusing while a child runs towards you', 1],
  ['Shoot three frames with one press', 0],
  ['Switch from people to birds', 3],
  ['Make bulb light less orange', 7],
  ['Meter only the singer’s face', 5],
  ['Go quiet in a museum', 10],
  ['Move focus to a small spot', 2],
  ['Turn stabilization off on a tripod', 9],
  ['Choose a lower sensitivity for a cleaner photo', 8],
  ['Give JPEGs a softer look', 6],
  ['Save only JPEGs to fit more on the card', 11],
  ['Stop the camera looking for eyes', 4]
];
export function fnPractice(host, done) {
  let qs;
  let i;
  let bad;
  let miss;
  const el = fromHtml(
    '<div class="cam"><div class="goal"><p></p></div><p class="fnm sm soft" role="status"></p><div class="fn" role="group" aria-label="Fn menu"></div><div class="row"><button class="btn q s" type="button" hidden>Play again</button></div></div>'
  );
  const p = $('.goal p', el);
  const ms = $('.fnm', el);
  const f = $('.fn', el);
  const ag = $('.row .btn', el);
  host.append(el);
  const mark = (b, on) => b.setAttribute('aria-pressed', !!on);
  const bs = FN_ITEMS.map((x, k) => {
    const b = fromHtml(`<button type="button"><b>${x[0]}</b>${x[1]}</button>`);
    b.onclick = () => {
      if (i >= qs.length) {
        ms.textContent = 'The round is over. Press Play again for new questions.';
        return;
      }
      if (qs[i][1] === k) {
        playSound('yes');
        bs.forEach(y => mark(y));
        mark(b, 1);
        setTimeout(() => mark(b), 450);
        ms.textContent = `Yes, ${x[0]}.`;
        i++;
        miss = 0;
        paint();
      } else {
        bad++;
        miss++;
        playSound('no');
        if (miss > 1) {
          mark(bs[qs[i][1]], 1);
        }
        ms.textContent = `That is ${x[0]}. ${miss > 1 ? `You need ${FN_ITEMS[qs[i][1]][0]}, now with a white border.` : 'Try again.'}`;
      }
    };
    f.append(b);
    return b;
  });
  const paint = () => {
    const end = i >= qs.length;
    p.textContent = end
      ? `Done${bad ? ` with ${bad} wrong ${bad === 1 ? 'tap' : 'taps'}` : ' without a mistake'}. On the real camera, turn the front dial to change the highlighted item.`
      : `${i + 1} of ${qs.length}: ${qs[i][0]}`;
    ag.hidden = !end;
    if (end && done) {
      done();
    }
  };
  const start = () => {
    qs = shuffle(FN_QUESTIONS).slice(0, 5);
    i = bad = miss = 0;
    ms.textContent = 'Tap the item you would open.';
    bs.forEach(b => mark(b));
    paint();
  };
  ag.onclick = () => {
    playSound('tick');
    start();
    bs[0].focus({ preventScroll: true });
  };
  start();
}
