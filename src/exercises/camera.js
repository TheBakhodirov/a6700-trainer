/* The simulator inside a lesson. live in the options of a card makes the scene move by itself, as in the Studio. */

import { mountCamera } from '../camera/mount-camera.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';
import { liveStep } from '../studio/living-scenes.js';

export function camExercise(w, c, ok) {
  const o = Object.assign({}, c.o);
  const k = mountCamera(
    w,
    Object.assign(o, {
      cam: Object.assign({}, c.o.cam),
      step: c.o.live ? liveStep() : null,
      calm: reducedMotion,
      onShot: (x, good) => {
        if (good) {
          playSound('yes');
          ok();
        }
      }
    })
  );
  return k.kill;
}
