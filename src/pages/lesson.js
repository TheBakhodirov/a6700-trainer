/* The lesson player. */

import { LESSONS } from '../content/lessons/index.js';
import { EXERCISES } from '../exercises/index.js';
import { $, $$, focusOn, fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { playSound } from '../lib/sound.js';
import { learnPage } from './learn.js';
import { jobDone, nextButton } from '../progress/daily.js';
import { answerQuestion, lessonById } from '../progress/lessons.js';
import { gainXp } from '../progress/points.js';
import { STORE_KEY } from '../progress/storage.js';
import { progress, saveProgress } from '../progress/store.js';
import { labelCells } from '../ui/controls.js';
import { cleanups, section } from '../ui/section.js';
import { levelBar } from '../ui/status.js';

export function lessonPage(id) {
  const l = lessonById(id);
  if (!l) {
    return learnPage();
  }
  const sec = section(
    '',
    `<div class="les"><div class="top"><a class="x" href="#learn" aria-label="Leave the lesson">✕</a><div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><h1 class="lh">${l.t}</h1><div class="lb"></div><div class="foot"></div></div>`
  );
  const lb = $('.lb', sec);
  const ft = $('.foot', sec);
  const C = l.cards.length;
  const n = C + l.q.length + 1;
  let i = 0;
  let un = null;
  let right = 0;
  let an = {}; // an: questions answered in this run, 1 tried, 2 solved
  try {
    const a = JSON.parse(localStorage.getItem(STORE_KEY + '.at') || 'null');
    if (a && a.id === id && a.i > 0 && a.i < n - 1) {
      i = a.i;
      right = a.r || 0;
      an = a.a || {};
      if (!a.a) {
        for (let k = C; k < i; k++) {
          an[k - C] = 2;
        }
      }
    }
  } catch (e) {} // pick up where you stopped
  const keep = () => {
    try {
      localStorage.setItem(STORE_KEY + '.at', JSON.stringify({ id, i: i < n - 1 ? i : 0, r: right, a: an }));
    } catch (e) {}
  };
  const turn = d => {
    i += d;
    show();
    focusOn($('h2', lb) || lb);
  };
  const show = () => {
    if (un) {
      try {
        un();
      } catch (e) {}
      un = null;
    }
    keep();
    const pc = Math.round((i / (n - 1)) * 100);
    $('.bar', sec).setAttribute('aria-valuenow', pc);
    $('.bar i', sec).style.width = pc + '%';
    $('.lh', sec).classList.toggle('s', i > 0);
    lb.textContent = '';
    ft.textContent = '';
    const back = fromHtml('<button class="btn q s" type="button">Back</button>');
    const go = fromHtml('<button class="btn" type="button">Continue</button>');
    back.style.visibility = i ? '' : 'hidden';
    back.onclick = () => turn(-1);
    go.onclick = () => turn(1);
    if (i < C) {
      const c = l.cards[i];
      if (typeof c === 'string') {
        lb.append(fromHtml(`<div>${c}</div>`));
      } else {
        if (c.text) {
          lb.append(fromHtml(`<div>${c.text}</div>`));
        }
        const w = fromHtml('<figure></figure>');
        lb.append(w);
        try {
          un =
            EXERCISES[c.w](w, c, () => {
              go.textContent = 'Continue';
              go.classList.remove('q');
            }) || null;
          if (c.goal || (c.o && c.o.goal)) {
            go.textContent = 'Skip';
            go.classList.add('q');
          }
        } catch (e) {
          console.error(e);
          w.textContent = '';
          w.append(
            fromHtml('<div class="card"><p>This exercise did not start. You can go on without it. Your progress is safe.</p></div>')
          );
        }
      }
      ft.append(back, go);
      labelCells(lb);
    } else if (i < n - 1) {
      quiz(i - C, go);
      ft.append(back, go);
    } else {
      finish();
    }
    if (i) {
      scrollTo(0, 0);
    }
  };
  const quiz = (qi, go) => {
    const q = l.q[qi];
    const good = q[1][q[2]];
    const why = ok => {
      const w = $('.why', lb);
      if (w) {
        w.remove();
      }
      lb.append(
        fromHtml(`<div class="why ${ok ? '' : 'n'}" role="status"><b>${ok ? 'Right' : 'Not quite. Try again.'}</b>${ok ? q[3] : ''}</div>`)
      );
    };
    lb.append(fromHtml(`<h2>${q[0]}</h2>`));
    go.disabled = an[qi] !== 2;
    shuffle(q[1]).forEach(t => {
      const b = fromHtml('<button class="opt" type="button"></button>');
      b.textContent = t;
      if (an[qi] === 2) {
        b.disabled = true;
        if (t === good) {
          b.classList.add('y');
        }
      }
      b.onclick = () => {
        const ok = t === good;
        if (!an[qi]) {
          if (ok) {
            right++;
          }
          answerQuestion(l.id + ':' + qi, ok);
          saveProgress();
        }
        an[qi] = ok ? 2 : an[qi] || 1;
        keep();
        playSound(ok ? 'yes' : 'no');
        b.classList.add(ok ? 'y' : 'n');
        why(ok);
        if (ok) {
          $$('.opt', lb).forEach(x => (x.disabled = true));
          go.disabled = false;
          go.focus({ preventScroll: true });
        } else {
          b.disabled = true;
        }
      };
      lb.append(b);
    });
    if (an[qi] === 2) {
      why(true);
    }
  };
  const finish = () => {
    const was = progress.les[l.id];
    progress.les[l.id] = Math.max(progress.les[l.id] || 0, 1 + right);
    gainXp(was ? 3 : 15 + right * 3, was ? 'practice' : 'lesson finished');
    const nx = LESSONS[LESSONS.indexOf(l) + 1];
    playSound('win');
    lb.append(
      fromHtml(
        `<div><h2>Lesson finished</h2><p>${right} of ${l.q.length} right on the first try. The questions come back in your daily review.</p></div>`
      )
    );
    lb.append(
      fromHtml(
        `<div style="margin-top:8px"><div class="rows" style="margin-bottom:28px"><div class="rw" style="display:block"><b>On the a6700</b><p style="margin:4px 0 0">${l.cam}</p></div><div class="rw" style="display:block"><b>Try it on your phone</b><p style="margin:4px 0 0">${l.ph}</p></div></div>${levelBar()}</div>`
      )
    );
    ft.append(fromHtml('<a class="btn q" href="#learn">All lessons</a>'));
    ft.append(
      fromHtml(
        nx
          ? `<a class="btn" href="#lesson-${nx.id}">Next: ${nx.t}</a>`
          : jobDone()
            ? nextButton()
            : '<a class="btn" href="#job">Next: The final job</a>'
      )
    );
  };
  cleanups.push(() => un && un());
  show();
}
