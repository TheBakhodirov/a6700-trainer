/* The simulator inside a lesson. */

import { mountCamera } from '../camera/mount-camera.js';
import { playSound } from '../lib/sound.js';

export function camExercise(w, c, ok) {
  const o = Object.assign({}, c.o);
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
