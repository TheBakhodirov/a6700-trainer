/* Which lessons are done, and which quiz questions are due again. */

import { LESSONS } from '../content/lessons/index.js';
import { addDays, dayKey } from '../lib/dates.js';
import { progress } from './store.js';

export const lessonLink = id => {
  const l = LESSONS.find(x => x.id === id);
  return l ? ` Lesson: <a href="#lesson-${id}">${l.t}</a>.` : '';
}; // where to practise next
export const lessonsDone = () => LESSONS.filter(l => progress.les[l.id]).length;
export const nextLesson = () => LESSONS.find(l => !progress.les[l.id]) || null;
export const lessonById = id => LESSONS.find(l => l.id === id);
export const allQuestions = () => LESSONS.filter(l => progress.les[l.id]).flatMap(l => l.q.map((q, i) => ({ k: l.id + ':' + i, q, l })));
export const dueQuestions = () => allQuestions().filter(x => !progress.box[x.k] || progress.box[x.k].d <= dayKey());
const REVIEW_GAPS = [1, 3, 7, 21, 60];
export function answerQuestion(k, ok) {
  // a question moves further away only when it was due. A wrong answer always brings it back
  const b = progress.box[k];
  if (ok && b && b.d > dayKey()) {
    return;
  }
  const n = ok && b ? Math.min(4, (b.b || 0) + 1) : 0;
  progress.box[k] = { b: n, d: addDays(dayKey(), REVIEW_GAPS[n]), t: Date.now() };
}
