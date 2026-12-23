/* Put steps in the right order. */

import { $, $$, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';

export function orderExercise(w, c, ok) {
  // c.t: the question, c.items: [[step, why it comes now]] in the right order
  const I = c.items;
  const e = fromHtml(
    `<div class="card wxod"><h3>${c.t}</h3><ol></ol><p class="say soft" role="status">Tap what comes first.</p><div class="ls"></div></div>`
  );
  const ol = $('ol', e);
  const say = $('.say', e);
  const ls = $('.ls', e);
  let n = 0;
  let miss = 0;
  const mix = shuffle(I.map((x, i) => i));
  if (mix[0] === 0) {
    mix.push(mix.shift());
  }
  mix.forEach(i => {
    const b = fromHtml(`<button class="opt" type="button">${I[i][0]}</button>`);
    b.onclick = () => {
      if (i !== n) {
        miss++;
        playSound('no');
        b.classList.add('n');
        say.textContent =
          miss % 3
            ? 'Not yet. Something has to happen before that.'
            : `Hint: ${I[n][2] || 'look for the step that makes the next one safe.'}`;
        return;
      }
      n++;
      playSound(n === I.length ? 'yes' : 'tick');
      $$('.opt', ls).forEach(x => x.classList.remove('n'));
      ol.append(fromHtml(`<li><b>${I[i][0]}</b><small>${I[i][1]}</small></li>`));
      const nx = b.nextElementSibling || b.previousElementSibling;
      b.remove();
      if (n === I.length) {
        say.textContent = miss
          ? `Done, with ${miss} wrong ${miss === 1 ? 'tap' : 'taps'}. Read the list once more.`
          : 'Done, without a mistake.';
        ok();
      } else {
        say.textContent = `Right. What comes next? ${n} of ${I.length} placed.`;
        if (nx) {
          nx.focus({ preventScroll: true });
        }
      }
    };
    ls.append(b);
  });
  w.append(e);
}
