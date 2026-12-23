/* Chance, and chance that is the same all day. */

import { dayKey } from './dates.js';

export const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pick = a => a[(Math.random() * a.length) | 0];
export const randomId = () => Math.random().toString(36).slice(2, 8) || 'x';
export const daySeed = s => {
  let x = 7;
  for (const c of dayKey() + (s || '')) {
    x = (x * 31 + c.charCodeAt(0)) % 99991;
  }
  return x;
};
