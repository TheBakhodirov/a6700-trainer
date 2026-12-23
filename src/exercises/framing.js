/* Two framing tasks from the game. */

import { FRAMING_TASKS, frameScore, mountFramer } from '../games/framing.js';
import { $, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

export function frameExercise(w, c, ok) {
  let i = 0;
  const L = [FRAMING_TASKS[0], FRAMING_TASKS[1]];
  const g = fromHtml('<div class="card" style="margin-bottom:12px"><b></b><p style="margin:6px 0 0" class="soft"></p></div>');
  w.append(g);
  let done = false;
  mountFramer(w, {
    on: v => {
      if (done) {
        return;
      }
      const r = frameScore(v, L[i]);
      $('b', g).textContent = L[i].t;
      $('p', g).textContent = r.L.map(l => (l[1] > 0.8 ? '✓ ' : '○ ') + l[0]).join('   ');
      if (r.L.every(l => l[1] > 0.85)) {
        playSound('yes');
        if (++i >= L.length) {
          done = true;
          g.innerHTML = '<b>Both frames done. Keep exploring if you like.</b>';
          ok();
        }
      }
    }
  });
}
