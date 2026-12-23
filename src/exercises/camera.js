/* The simulator inside a lesson. live: the subject moves by itself, as in the Studio. */

import { mountCamera } from '../camera/mount-camera.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';
import { liveStep } from '../studio/living-scenes.js';

export function camExercise(w, c, ok) {
  const o = Object.assign({}, c.o, c.o.live ? { step: liveStep(), calm: reducedMotion } : null);
  const k = mountCamera(
    w,
    Object.assign(o, {
      cam: Object.assign({}, c.o.cam),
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
