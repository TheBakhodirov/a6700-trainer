/* Parts of the a6700 section inside a lesson. */

import { checklist } from '../body/checklist.js';
import { fnPractice } from '../body/fn-practice.js';
import { bodyTour } from '../body/tour.js';
import { SETUP_STEPS } from '../content/setup.js';

export function bodyExercise(w) {
  bodyTour(w);
}
export function fnExercise(w, c, ok) {
  fnPractice(w, ok);
}
export function setupExercise(w) {
  checklist(w, 'set', SETUP_STEPS);
}
