/* Compares what a photo file proves with what an assignment asks for. */

import { PHOTO_PROOFS } from '../content/photo-proofs.js';
import { apertureText, isSmallSensor, shutterText } from './settings.js';

/* photo: {e: settings, light}. Returns [{k: what was asked, v: 1 met, 0 not yet, null the file does not say, say: a sentence, tick: the line of the assignment that this proves}],
   or null when the settings cannot be compared, because a phone took it or the file has none. */
export function checkPhoto(id, photo) {
  const x = { ...photo.e, light: photo.light };
  if (!(x.t || x.n || x.iso) || isSmallSensor(x)) {
    return null;
  }
  return (PHOTO_PROOFS[id] || []).map(p => {
    const met = p.is(x);
    const v = met === null ? null : met ? 1 : 0;
    return { k: p.k, v, say: v === null ? p.lost : v ? p.has(x) : `${p.has(x)}. ${p.no(x)}`, tick: v ? p.tick : undefined };
  });
}
const SETTINGS = [
  ['n', apertureText],
  ['t', shutterText],
  ['iso', v => 'ISO ' + v],
  ['f', v => Math.round(v) + ' mm']
];
/* What is different in the newer photo, as [before, now] */
export const changes = (now, before) =>
  SETTINGS.filter(([k]) => now.e[k] && before.e[k])
    .map(([k, text]) => [text(before.e[k]), text(now.e[k])])
    .filter(([a, b]) => a !== b);
/* The same file, chosen again */
export const isSamePhoto = (a, b) => a.size === b.size && a.name === b.name && a.e.at === b.e.at;
