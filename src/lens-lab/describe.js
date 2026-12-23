/* What this lens does here, in one or two sentences. */

import { walkDistance } from '../content/scenes.js';
import { distanceText } from './words.js';

/* One sentence on what this lens shows here. */
const FRAME_HEIGHT = 15.5;
export const owlPart = f => 0.55 / ((21.83 * FRAME_HEIGHT) / f);
export function describeView(st, x) {
  const l = st.lens;
  const fo = x.b.fo;
  const n = l.near(st.f);
  if (fo.close) {
    return `<b class="bad">Too close.</b> At ${st.f} mm this lens focuses from ${distanceText(n)}, so this stays soft.`;
  }
  if (st.place === 'lookout') {
    const p = owlPart(st.f);
    return p < 0.035
      ? 'The owl is a speck. This length is for the whole valley.'
      : p < 0.9
        ? `The owl fills ${Math.round(p * 100)}% of the height of the photo.`
        : 'The owl fills the photo from top to bottom.';
  }
  if (st.place === 'lounge') {
    const w = (2 * 23.3) / st.f;
    return `${w > 2.4 ? `You see ${w.toFixed(1)} m of the room at Ella’s distance.` : w > 0.9 ? 'Ella and a little of the room.' : 'A portrait of Ella.'} ${x.r.S >= 18 ? `The camera needs ISO ${x.r.fS}, so expect grain.` : x.r.S >= 12 ? `ISO ${x.r.fS} still looks fine.` : `ISO ${x.r.fS}: a clean photo.`}`;
  }
  if (st.place === 'walk') {
    const m = walkDistance(st.f);
    return `You stand ${distanceText(m)} from the statue. ${m < 0.7 ? 'That close, noses look large.' : m < 1.3 ? 'Still close: the face looks a little rounder than it is.' : m > 4 ? 'The background looks large and near.' : 'Faces look natural from here.'}`;
  }
  const m = l.mag(st.f);
  const w = 23.3 / m;
  const d = n - (l.l + 18) / 1000;
  return `${m < 0.1 ? `This lens shows ${Math.round(w / 10)} cm of the table, a little more than the picture here.` : `The photo shows ${w < 100 ? (w / 10).toFixed(1).replace('.0', '') : Math.round(w / 10)} cm of the table.`} ${d < 0.05 ? `The glass is only ${Math.max(1, Math.round(d * 100))} cm from the watch, so it easily shades it.` : `The front of the lens is ${distanceText(d)} from the watch.`}`;
}
