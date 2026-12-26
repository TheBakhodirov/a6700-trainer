/* What is remembered about you, and how a stored record is cleaned before it is used.
   les: finished lessons, box: quiz questions with their next date, xp and act: points and activity per day, mis: phone missions, real: real camera,
   brief: stars per brief, best: game records, chk: ticks and the plan of the day, bdg: badges, cnt: counters, set: settings, ep: how often you started over,
   rep: how well each fault in a photo is known (b: 0 to 4, p: the photo that came last, d: its day). */

import { BRIEFS } from '../content/briefs.js';
import { PHONE_MISSIONS } from '../content/missions.js';
import { addDays, dayKey, isDayKey } from '../lib/dates.js';

export const blankProgress = () => ({
  v: 1,
  ep: 0,
  les: {},
  box: {},
  xp: {},
  act: {},
  mis: {},
  best: {},
  brief: {},
  chk: {},
  bdg: {},
  cnt: {},
  real: {},
  rep: {},
  set: { snd: 1 }
});
const cleanNumber = x => (typeof x !== 'object' && +x > 0 && +x < 1e15 ? +x : 0);
export const NUMBER_FIELDS = ['les', 'xp', 'act', 'best', 'brief', 'cnt', 'bdg'];
const CLEANERS = {
  // cleans one saved record of each kind, or returns null when it makes no sense
  mis: (o, i, no) => ({
    d: isDayKey(o.d) ? o.d : no === undefined ? 0 : no,
    n: typeof o.n === 'string' ? o.n.slice(0, 2000) : '',
    c: Array.isArray(o.c) ? [...new Set(o.c.filter(x => Number.isInteger(x) && x >= 0 && x < 50))].sort((a, b) => a - b) : [],
    t: cleanNumber(o.t)
  }),
  real: (o, i) => CLEANERS.mis(o, i, ''),
  box: o => ({ b: Math.min(4, Math.floor(cleanNumber(o.b))), d: isDayKey(o.d) ? o.d : '2000-01-01', t: cleanNumber(o.t) }),
  rep: o => ({
    b: Math.min(4, Math.floor(cleanNumber(o.b))),
    p: typeof o.p === 'string' ? o.p.slice(0, 20) : '',
    d: isDayKey(o.d) ? o.d : '2000-01-01',
    t: cleanNumber(o.t)
  }),
  chk(o, i) {
    const r = {};
    for (const k in o) {
      if (k !== '__proto__' && ['string', 'number', 'boolean'].includes(typeof o[k])) {
        r[k] = o[k];
      }
    }
    r.v = cleanNumber(o.v) ? 1 : 0;
    r.t = cleanNumber(o.t);
    if (i !== 'day') {
      return r;
    }
    if (!isDayKey(r.d) || r.d > addDays(dayKey(), 1)) {
      return null;
    }
    let x = 7;
    for (const c of r.d) {
      x = (x * 31 + c.charCodeAt(0)) % 99991;
    } // a day from a wrong clock would block today
    if (typeof PHONE_MISSIONS !== 'undefined' && !PHONE_MISSIONS.some(m => m[0] === r.m)) {
      r.m = PHONE_MISSIONS[x % PHONE_MISSIONS.length][0];
    }
    if (typeof BRIEFS !== 'undefined' && !BRIEFS.some(m => m.id === r.b)) {
      r.b = BRIEFS[x % BRIEFS.length].id;
    }
    return r;
  }
};
export const isObject = o => o && typeof o === 'object' && !Array.isArray(o);
/* Clean saved data: whatever is damaged is dropped, so no page can break on it. */
export function cleanProgress(o) {
  const b = blankProgress();
  if (!isObject(o)) {
    return b;
  }
  b.ep = Math.floor(cleanNumber(o.ep));
  const each = (k, f) => {
    if (isObject(o[k])) {
      for (const i of Object.keys(o[k])) {
        if (i !== '__proto__') {
          const v = f(o[k][i], i);
          if (v) {
            b[k][i] = v;
          }
        }
      }
    }
  };
  NUMBER_FIELDS.forEach(k => each(k, cleanNumber));
  for (const k in CLEANERS) {
    each(k, (v, i) => (isObject(v) ? CLEANERS[k](v, i) : null));
  }
  each('set', v => (['string', 'number', 'boolean'].includes(typeof v) ? v : 0));
  if (isObject(o.set) && o.set.snd != null && !o.set.snd) {
    b.set.snd = 0;
  }
  return b;
}
const canonical = o =>
  Array.isArray(o)
    ? o.map(canonical)
    : o && typeof o === 'object'
      ? Object.keys(o)
          .sort()
          .reduce((r, k) => ((r[k] = canonical(o[k])), r), {})
      : o;
export const canonicalText = o => JSON.stringify(canonical(o));
export const packProgress = s => {
  const o = Object.assign({}, s);
  delete o.set;
  return canonicalText(o);
};
