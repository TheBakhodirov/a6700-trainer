/* Meter rush: balance exposures against the clock. */

import { mountCamera } from '../camera/mount-camera.js';
import { Sim } from '../engine/index.js';
import { countdown, pauseButton, scoreRow, usedKeys } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { pick } from '../lib/random.js';
import { playSound } from '../lib/sound.js';
import { lessonLink } from '../progress/lessons.js';

export const meterGame = (host, api) => {
  const [a, b, row] = scoreRow(host, '60 s', '0 balanced', 'meter');
  const box = fromHtml('<div class="mt"></div>');
  const KNOWN = ['portrait', 'cafe', 'fox', 'sea', 'night'];
  host.append(
    fromHtml('<h2 class="h3" style="margin-bottom:4px">Bring the meter to zero</h2>'),
    fromHtml(
      '<p class="soft mh">It is the ± number at the bottom of the screen. One dial changes each time.<span class="ky">On a keyboard, use the arrow keys.</span></p>'
    ),
    box
  );
  let n = 0;
  let cam;
  let on = true;
  let clock;
  let off = () => {};
  let lock = 0;
  const sc = pick(
    KNOWN.slice(0, 3).concat(
      Object.keys(Sim.scenes).filter(k => !KNOWN.includes(k) && !Sim.scenes[k].lab && Sim.scenes[k].ev >= 4 && Sim.scenes[k].ev <= 14)
    )
  ); // any normal light works: only the meter decides
  const deal = () => {
    const E = Sim.scenes[sc].ev * 3;
    const [lo, hi] = n < 3 ? [4, 6] : n < 8 ? [4, 9] : [6, 13];
    let k;
    let N;
    let T;
    let I;
    let d;
    do {
      k = pick(['A', 'T', 'S']);
      N = 3 + ((Math.random() * 25) | 0);
      T = 3 + ((Math.random() * 33) | 0);
      I = (Math.random() * 25) | 0;
      d = E + I - N - T;
    } while (
      Math.abs(d) < lo ||
      Math.abs(d) > hi ||
      (k === 'A' && (N + d < 3 || N + d > 27)) ||
      (k === 'T' && (T + d < 0 || T + d > 36)) ||
      (k === 'S' && (I - d < 0 || I - d > 25))
    );
    return { N, T, S: I, k };
  };
  const go = () => {
    const d = deal();
    const had = usedKeys;
    if (cam) {
      cam.kill();
    }
    cam = mountCamera(box, {
      scene: sc,
      dials: [d.k],
      modes: false,
      noShot: true,
      noAuto: true,
      cam: { mode: 'M', auto: false, N: d.N, T: d.T, S: d.S, bias: 0, stab: true, tripod: true },
      onReady: () => {
        const w = $('.wh', box);
        if (had && w) {
          w.focus({ preventScroll: true });
        }
        if (clock || !on) {
          return;
        }
        clock = countdown(
          60,
          s => (a.textContent = s + ' s'),
          () => {
            on = false;
            api.end(
              n,
              (n >= 14
                ? 'Fast hands and a good eye.'
                : 'The number on the meter tells you how many stops to turn. Three clicks are one stop.') + lessonLink('man')
            );
          }
        );
        off = pauseButton(host, row, clock, api);
      },
      onChange: x => {
        clearTimeout(lock);
        if (on && Math.abs(x.r.meter) < 1) {
          lock = setTimeout(() => {
            if (!on) {
              return;
            }
            n++;
            b.textContent = n + ' balanced';
            playSound('yes');
            go();
          }, 420);
        }
      }
    });
  };
  go();
  return () => {
    on = false;
    clearTimeout(lock);
    if (clock) {
      clock();
    }
    off();
    cam.kill();
  };
};
