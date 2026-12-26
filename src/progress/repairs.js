/* Which photo comes next for repair, and how well each fault is known. */

import { REPAIRS, REPAIR_FAULTS } from '../content/repairs.js';
import { dayKey } from '../lib/dates.js';
import { progress } from './store.js';

const BEST = 4;
/* Only what a finished lesson has taught. */
const openRepairs = () => REPAIRS.filter(r => progress.les[r.after]);
/* The weakest fault comes first, but not the same one twice running: a mix of faults teaches one to tell them apart. What was never asked counts as weak. */
export function nextRepair() {
  const open = openRepairs();
  const state = f => progress.rep[f] || { b: 0, t: 0, p: '' };
  const faults = Object.keys(REPAIR_FAULTS).filter(f => open.some(r => r.f === f));
  const last = Math.max(0, ...faults.map(f => state(f).t));
  const others = faults.filter(f => !last || state(f).t !== last);
  const fault = (others.length ? others : faults).sort((a, b) => state(a).b - state(b).b || state(a).t - state(b).t)[0];
  if (!fault) {
    return null;
  }
  const L = open.filter(r => r.f === fault);
  return L[(L.findIndex(r => r.id === state(fault).p) + 1) % L.length];
}
/* ok: the fault was named and the first new photo was right. One step up a day at most, so that many reviews on one day do not look like something learned. */
export function answerRepair(repair, ok) {
  const was = progress.rep[repair.f];
  const today = dayKey();
  const known = was ? was.b : 0;
  const b = !ok ? 0 : was && was.d === today ? known : Math.min(BEST, known + 1);
  progress.rep[repair.f] = { b, p: repair.id, d: today, t: Date.now() };
}
/* In words, for Progress. */
export function repairState(fault) {
  const r = progress.rep[fault];
  return !r ? 'Not asked yet' : !r.b ? 'Needs practice' : r.b < 3 ? 'Getting better' : 'You know this';
}
