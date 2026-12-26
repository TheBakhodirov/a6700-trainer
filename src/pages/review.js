/* The daily review: quiz questions that are due again, then a photo to repair. */

import { choices } from '../games/kit.js';
import { $, focusOn, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { markDone, nextButton } from '../progress/daily.js';
import { allQuestions, answerQuestion, dueQuestions } from '../progress/lessons.js';
import { nextRepair } from '../progress/repairs.js';
import { gainXp } from '../progress/points.js';
import { saveProgress } from '../progress/store.js';
import { cleanups, section } from '../ui/section.js';
import { repairStep } from './repair-step.js';

const REPAIR_WORDS = {
  first: 'You found the fault and repaired the photo at once.',
  later: 'The photo is repaired. This kind of fault comes back soon.',
  left: 'The photo is not repaired yet. This kind of fault comes back soon.'
};
export function reviewPage() {
  const D = dueQuestions();
  const repair = nextRepair();
  const pool = shuffle(D.length ? D : allQuestions()).slice(0, D.length || !repair ? 8 : 3); // when nothing is due, the photo is what one comes for
  const steps = pool.length + (repair ? 1 : 0);
  const sec = section(
    '',
    '<div class="les"><div class="top"><a class="x" href="#today" aria-label="Leave the review">✕</a><div class="bar"><i></i></div></div><h1 class="lh s">Quick review</h1><div class="lb"></div></div>'
  );
  const lb = $('.lb', sec);
  if (!pool.length) {
    lb.innerHTML =
      '<h2>Nothing to review yet</h2><p>Finish a lesson first. Its questions will appear here the next day.</p><a class="btn" href="#learn">Go to lessons</a>';
    return;
  }
  let i = 0;
  let n = 0;
  const end = words => {
    lb.textContent = '';
    const text =
      n < pool.length
        ? 'Missed questions return tomorrow.'
        : D.length
          ? 'Perfect. These will wait longer before they return.'
          : 'Perfect. Extra practice does not change when questions return.';
    lb.append(
      fromHtml(
        `<div class="end"><p class="big">${n} of ${pool.length}</p><p>${text}${words ? ' ' + words : ''}</p><div class="row">${nextButton()}<a class="btn q" href="#today">Back to today</a></div></div>`
      )
    );
    $('.end .btn', lb).focus({ preventScroll: true });
    if (lb.getBoundingClientRect().top < 60) {
      lb.scrollIntoView({ block: 'start' });
    }
  };
  const show = () => {
    $('.bar i', sec).style.width = (i / steps) * 100 + '%';
    lb.textContent = '';
    if (i >= pool.length) {
      // the questions count from here on, also for someone who leaves before the photo
      markDone('a');
      gainXp(4 + n * 2, 'review');
      if (repair) {
        const stop = repairStep(lb, repair, how => {
          if (how === 'first' || how === 'later') {
            gainXp(how === 'first' ? 6 : 4, 'photo repaired');
          }
          $('.bar i', sec).style.width = '100%';
          end(REPAIR_WORDS[how] || '');
        });
        cleanups.push(stop);
        focusOn($('h2', lb));
      } else {
        end('');
      }
      return;
    }
    const x = pool[i];
    lb.append(
      fromHtml(
        `<div>${D.length ? '' : '<p class="soft">Extra practice: nothing is due today.</p>'}<p class="soft">From “${x.l.t}”</p><h2>${x.q[0]}</h2></div>`
      )
    );
    choices(lb, shuffle(x.q[1]), x.q[1][x.q[2]], ok => {
      if (ok) {
        n++;
      }
      answerQuestion(x.k, ok);
      saveProgress();
      i++;
      const w = fromHtml(
        `<div><div class="why ${ok ? '' : 'n'}" role="status"><b>${ok ? 'Right' : 'Not this time'}</b>${x.q[3]}</div><button class="btn" type="button">${i < steps ? 'Next' : 'Finish'}</button></div>`
      );
      $('button', w).onclick = show;
      lb.append(w);
      $('button', w).focus({ preventScroll: true });
    });
    if (i) {
      focusOn($('h2', lb));
    }
  };
  show();
}
