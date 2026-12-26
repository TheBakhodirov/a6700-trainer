/* Joins the progress of two devices without losing anything. */

import { NUMBER_FIELDS, canonicalText, cleanProgress } from './record.js';

/* Joining two records. The result never depends on the order, and joining again changes nothing, so devices always agree in the end. */
const largest = (a, b, ...f) => {
  for (const g of f.concat(canonicalText)) {
    const x = g(a);
    const y = g(b);
    if (x !== y) {
      return x > y ? a : b;
    }
  }
  return a;
};
const JOINERS = {
  // a done mission stays done (the earlier date), its ticks from both stay, the newer note stays unless it is empty
  mis: (a, b) => ({
    d: a.d && b.d ? (a.d < b.d ? a.d : b.d) : a.d || b.d,
    n: largest(
      a,
      b,
      x => !!x.n,
      x => x.t,
      x => x.n.length,
      x => x.n
    ).n,
    c: [...new Set(a.c.concat(b.c))].sort((x, y) => x - y),
    t: Math.max(a.t, b.t)
  }),
  real: (a, b) => JOINERS.mis(a, b),
  box: (a, b) => largest(a, b, x => x.t),
  rep: (a, b) => largest(a, b, x => x.t),
  chk: (a, b, i) =>
    i === 'day'
      ? joinDay(a, b)
      : largest(
          a,
          b,
          x => x.t || 0,
          x => x.v
        )
};
function joinDay(a, b) {
  // the same day keeps every tick, and shows the mission and brief that were done
  if (a.d !== b.d) {
    return a.d > b.d ? a : b;
  }
  const o = Object.assign(
    {},
    a,
    b,
    largest(a, b, x => x.t)
  );
  const id = (k, done) => (!a[done] === !b[done] ? (a[k] < b[k] ? a[k] : b[k]) : (a[done] ? a : b)[k]);
  o.m = id('m', 'md');
  o.b = id('b', 'bd');
  for (const k of ['a', 'bd', 'md', 'x']) {
    if (a[k] || b[k]) {
      o[k] = 1;
    }
  }
  return o;
}
export function mergeProgress(a, b) {
  // combine two devices without losing anything
  const o = cleanProgress(a);
  b = cleanProgress(b);
  if (b.ep > o.ep) {
    b.set = o.set;
    return b;
  }
  if (b.ep < o.ep) {
    return o;
  }
  NUMBER_FIELDS.forEach(k => {
    for (const i in b[k]) {
      o[k][i] = Math.max(o[k][i] || 0, b[k][i]);
    }
  });
  for (const k in JOINERS) {
    for (const i in b[k]) {
      o[k][i] = o[k][i] ? JOINERS[k](o[k][i], b[k][i], i) : b[k][i];
    }
  }
  return o;
}
