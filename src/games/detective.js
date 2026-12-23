/* Photo detective: name what went wrong. */

import { drawInto } from '../camera/draw-into.js';
import { Sim } from '../engine/index.js';
import { BLUR_KINDS, FAULTS, FAULT_FIXES } from './faults.js';
import { choices, photoBox, playRounds } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { pick, shuffle } from '../lib/random.js';
import { lessonLink } from '../progress/lessons.js';

export const detectGame = (host, api) => {
  // the easy faults first, then the ones that look alike
  const bag = shuffle(['Too bright', 'Too dark', 'Wrong white balance']).concat(
    shuffle(BLUR_KINDS.concat('Too much noise', pick(BLUR_KINDS)))
  );
  return playRounds(
    host,
    api,
    8,
    async (box, i, done) => {
      const k = bag[i];
      const v = photoBox(box);
      const c = Sim.make(Object.assign({ seed: 1 + Math.random() * 30 }, FAULTS[k]()));
      const blur = BLUR_KINDS.includes(k);
      const same = blur ? BLUR_KINDS.filter(x => x !== k) : [];
      const rest = shuffle(Object.keys(FAULTS).filter(x => x !== k && !same.includes(x)));
      await drawInto($('canvas', v), c);
      $('.msg', v).textContent = '';
      box.append(
        fromHtml(`<h2 class="h3" style="margin-bottom:2px">What went wrong?</h2>`),
        fromHtml(`<p class="soft sm">The photo was meant to show ${Sim.subject(c).n} clearly.</p>`)
      );
      choices(
        box,
        shuffle([k].concat(same, rest).slice(0, 4)),
        k,
        ok => done(ok, `${k}. ${FAULT_FIXES[k]}`, k),
        'What went wrong?'
      ).classList.add('duo');
    },
    {
      id: 'detect',
      end: (n, m) =>
        m.length
          ? `Look again at: ${m.join(', ').toLowerCase()}.${lessonLink(m.some(x => BLUR_KINDS.includes(x)) ? 'blur' : m.includes('Too much noise') ? 'iso' : m.includes('Wrong white balance') ? 'wb' : 'meter')}`
          : 'You can name every fault. Now look for them in your own photos.'
    }
  );
};
