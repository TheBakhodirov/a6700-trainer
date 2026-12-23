/* Whose settings are these? One rule for all of them: what you set yourself stays when you go to another scene. What came with a brief, the photo of the day, an old photo or a scene goes with it, and you get back what you had before.
   Every task begins with a new camera and its own settings. The frame, the focus point and area, the ring and panning belong to one place, so they begin anew in every scene. */

import { Sim } from '../engine/index.js';
import { progress } from '../progress/store.js';

const KEPT = 'mode N T S auto isoMax minT ec meter wb lens af eye drive stab tripod nd eshut zebra peak'.split(' ');
const part = c => Object.fromEntries(KEPT.map(k => [k, c[k]]));
export const newCamera = o => part(Sim.make(o));

let yours = null; // null: you have not set anything yet
let lent = {}; // what something else has set, as long as you leave it alone

/* When the Studio opens. It opens anew for every brief, so your settings are kept until another page is shown. */
export const yourSettings = () => (yours ||= newCamera({ mode: 'A', N: 6, lens: progress.set.lens || null }));
export const forgetSettings = () => (yours = null);

/* From here on, all that the camera has now is lent. */
export const lend = c => (lent = part(c));
export const noteChanges = c => {
  for (const k in lent) {
    if (c[k] !== lent[k]) {
      delete lent[k];
    }
  }
};
/* What stays when the lent settings go. */
export const giveBack = c => {
  yours = Object.assign(part(c), Object.fromEntries(Object.keys(lent).map(k => [k, yours[k]])));
  return yours;
};
