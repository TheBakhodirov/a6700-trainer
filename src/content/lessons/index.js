/* The course: nine units, 51 lessons. The order of the files and of the lessons in them is the order of the course.
   docs/ADDING-CONTENT.md explains how to write a lesson. Never change the id of a lesson: saved progress is stored under it. */

import unit1 from './1-from-phone-to-camera.js';
import unit2 from './2-exposure.js';
import unit3 from './3-modes-and-metering.js';
import unit4 from './4-focus.js';
import unit5 from './5-light-and-colour.js';
import unit6 from './6-lenses-and-composition.js';
import unit7 from './7-real-situations.js';
import unit8 from './8-ready-for-your-a6700.js';
import unit9 from './9-after-the-shot.js';

const units = [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9];

export const UNITS = units.map(unit => [unit.title, unit.about]);

/* One flat list, with the short names that the pages use. u: number of the unit, t: title, min: minutes, q: quiz, cam: on the camera, ph: on the phone. */
export const LESSONS = units.flatMap((unit, u) =>
  unit.lessons.map(lesson => ({
    id: lesson.id,
    u,
    t: lesson.title,
    min: lesson.minutes,
    cards: lesson.cards,
    q: lesson.quiz,
    cam: lesson.onCamera,
    ph: lesson.onPhone
  }))
);
