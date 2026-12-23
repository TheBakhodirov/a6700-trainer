/* Quiz questions that are due again. */

import { choices } from '../games/kit.js';
import { $, focusOn, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { markDone, nextButton } from '../progress/daily.js';
import { allQuestions, answerQuestion, dueQuestions } from '../progress/lessons.js';
import { gainXp } from '../progress/points.js';
import { saveProgress } from '../progress/store.js';
import { section } from '../ui/section.js';

export function reviewPage() {
  const D = dueQuestions();
  const pool = shuffle(D.length ? D : allQuestions()).slice(0, 8);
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
  const show = () => {
    $('.bar i', sec).style.width = (i / pool.length) * 100 + '%';
    lb.textContent = '';
    if (i >= pool.length) {
      markDone('a');
      gainXp(4 + n * 2, 'review');
      lb.append(
        fromHtml(
          `<div class="end"><p class="big">${n} of ${pool.length}</p><p>${n < pool.length ? 'Missed questions return tomorrow.' : D.length ? 'Perfect. These will wait longer before they return.' : 'Perfect. Extra practice does not change when questions return.'}</p><div class="row">${nextButton()}<a class="btn q" href="#today">Back to today</a></div></div>`
        )
      );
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
        `<div><div class="why ${ok ? '' : 'n'}" role="status"><b>${ok ? 'Right' : 'Not this time'}</b>${x.q[3]}</div><button class="btn" type="button">${i < pool.length ? 'Next' : 'Finish'}</button></div>`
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
