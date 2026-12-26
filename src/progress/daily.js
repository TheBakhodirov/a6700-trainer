/* The plan of the day. */

import { BRIEFS } from '../content/briefs.js';
import { PHONE_MISSIONS, REAL_MISSIONS } from '../content/missions.js';
import { dayKey } from '../lib/dates.js';
import { daySeed } from '../lib/random.js';
import { dueQuestions, lessonsDone, nextLesson } from './lessons.js';
import { gainXp } from './points.js';
import { nextRepair } from './repairs.js';
import { STORE_KEY } from './storage.js';
import { progress, saveProgress, whenForgotten } from './store.js';
import { dailyPhoto } from '../studio/photo-of-the-day.js';

/* The day's picks stay in this browser until something is ticked. An empty record must not reach the synced state, where it could replace the ticks of another device. */
let todayPlan = null;
whenForgotten(() => {
  todayPlan = null;
});
export function dailyPlan() {
  const t = dayKey();
  let D = progress.chk.day && progress.chk.day.d === t ? progress.chk.day : todayPlan && todayPlan.d === t ? todayPlan : null;
  let ch = 0;
  if (!D) {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(STORE_KEY + '.day') || 'null');
    } catch (e) {}
    D = o && o.d === t ? { d: t, v: 1, m: o.m, b: o.b, r: o.r } : { d: t, v: 1 };
  }
  const pk = (k, L, id, dn, first) => {
    if (!L.length || L.some(x => id(x) === D[k])) {
      return;
    }
    const U = L.filter(x => !dn(x));
    const A = U.length ? U : L;
    D[k] = id(A[first ? 0 : daySeed(k) % A.length]);
    ch = 1;
  }; // also replaces a pick that no longer exists
  pk(
    'm',
    PHONE_MISSIONS,
    x => x[0],
    x => progress.mis[x[0]] && progress.mis[x[0]].d
  );
  pk(
    'b',
    BRIEFS,
    x => x.id,
    x => progress.brief[x.id]
  );
  if (progress.set.own) {
    pk(
      'r',
      REAL_MISSIONS,
      x => x.id,
      x => progress.real[x.id] && progress.real[x.id].d,
      1
    );
  }
  if (ch) {
    try {
      localStorage.setItem(STORE_KEY + '.day', JSON.stringify({ d: t, m: D.m, b: D.b, r: D.r }));
    } catch (e) {}
  }
  return (todayPlan = D);
}
export const dailyBonus = D => {
  if (D.a && D.bd && D.md && !D.x) {
    D.x = 1;
    D.t = Date.now();
    progress.chk.day = D;
    gainXp(15, 'daily set complete');
  }
};
export function markDone(k) {
  const D = dailyPlan();
  if (D[k]) {
    return;
  }
  D[k] = 1;
  D.t = Date.now();
  progress.chk.day = D;
  saveProgress();
  dailyBonus(dailyPlan());
}
export const jobDone = () => progress.best.job >= 5; // all five photos of the final job are printed
export const realMissionNow = D => (progress.set.own && REAL_MISSIONS.find(x => x.id === D.r)) || null;
function nextStep() {
  // the first open part of today's set, then the next lesson
  const D = dailyPlan();
  const n = nextLesson();
  const A = dailyPhoto();
  const r = realMissionNow(D);
  const m = PHONE_MISSIONS.find(x => x[0] === D.m);
  if (n && !lessonsDone()) {
    return [n.t, 'lesson-' + n.id];
  }
  if (!D.a && (dueQuestions().length || nextRepair())) {
    return ['Quick review', 'review'];
  }
  if (!D.bd && A) {
    return ['Photo of the day: ' + A.t, 'studio'];
  }
  if (!D.md) {
    return r ? ['Real camera: ' + r.t, 'real-' + r.id] : ['Phone mission: ' + m[2], 'mission-' + m[0]];
  }
  return n ? [n.t, 'lesson-' + n.id] : jobDone() ? ['Open the Studio', 'studio'] : ['The final job', 'job'];
}
export const nextButton = c => {
  const [t, u] = nextStep();
  return `<a class="btn ${c || ''}" href="#${u}">Next: ${t}</a>`;
};
