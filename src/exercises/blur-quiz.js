/* Three kinds of blur to tell apart. */

import { drawInto } from '../camera/draw-into.js';
import { Sim } from '../engine/index.js';
import { FAULTS, FAULT_FIXES } from '../games/faults.js';
import { choices, photoBox, playRounds } from '../games/kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';

export function blurquizExercise(w) {
  const K = shuffle(['Missed focus', 'Camera shake', 'Subject moved']);
  const box = fromHtml('<div></div>');
  w.append(box);
  return playRounds(
    box,
    {
      end(n) {
        box.innerHTML = `<div class="card"><h3>${n} of 3</h3><p>${n === 3 ? 'You can diagnose any blurry photo now.' : 'The Photo detective game has more of these.'}</p></div>`;
      }
    },
    3,
    async (b, i, done) => {
      const v = photoBox(b);
      const k = K[i];
      await drawInto($('canvas', v), Sim.make(FAULTS[k]()));
      $('.msg', v).textContent = '';
      choices(b, ['Missed focus', 'Camera shake', 'Subject moved'], k, ok => done(ok, FAULT_FIXES[k]));
    }
  );
}
