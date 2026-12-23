/* Points, levels and streaks. */

import { addDays, dayKey } from '../lib/dates.js';
import { progress } from './store.js';

export const xpTotal = () => Object.values(progress.xp).reduce((a, b) => a + b, 0);
const LEVELS = [
  ['Phone shooter', 0],
  ['Curious beginner', 80],
  ['Light spotter', 200],
  ['Dial turner', 400],
  ['Focus finder', 700],
  ['Scene reader', 1050],
  ['Manual shooter', 1500],
  ['Street ready', 2100],
  ['a6700 ready', 2800],
  ['Photographer', 3800]
];
export const level = () => {
  const x = xpTotal();
  let i = 0;
  while (i < LEVELS.length - 1 && x >= LEVELS[i + 1][1]) {
    i++;
  }
  const a = LEVELS[i][1];
  const b = LEVELS[i + 1] ? LEVELS[i + 1][1] : a;
  return { i: i + 1, n: LEVELS[i][0], x, a, b, p: b > a ? (x - a) / (b - a) : 1, next: LEVELS[i + 1] };
};
export function streak() {
  let n = 0;
  let d = dayKey();
  if (!progress.act[d]) {
    d = addDays(d, -1);
  }
  while (progress.act[d]) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
