/* Finds the page for an address (#studio, #lesson-iso) and draws it. */

import { comparePage } from './lens-lab/compare.js';
import { labPage } from './lens-lab/index.js';
import { lensPage } from './lens-lab/try-a-lens.js';
import { dayKey } from './lib/dates.js';
import { $, $$, focusOn } from './lib/dom.js';
import { cameraPage } from './pages/camera.js';
import { learnPage } from './pages/learn.js';
import { lessonPage } from './pages/lesson.js';
import { phoneMissionsPage, realCameraPage } from './pages/missions.js';
import { photoReaderPage } from './pages/photo-reader.js';
import { pocketPage } from './pages/pocket.js';
import { practicePage } from './pages/practice.js';
import { progressPage } from './pages/progress.js';
import { reviewPage } from './pages/review.js';
import { todayPage } from './pages/today.js';
import { dailyPlan } from './progress/daily.js';
import { dueQuestions, lessonsDone } from './progress/lessons.js';
import { streak, xpTotal } from './progress/levels.js';
import { progress, whenProgressChanges } from './progress/store.js';
import { pushNow } from './progress/sync.js';
import { finalJobPage } from './studio/final-job.js';
import { studioPage } from './studio/studio-page.js';
import { scrollToCamera } from './studio/viewfinder.js';
import { labelCells } from './ui/controls.js';
import { cleanups, main, section, setCleanups, setSkipAddress, setTitle, skipAddress } from './ui/section.js';
import { drawStatus } from './ui/status.js';

const PAGES = {
  today: [todayPage, 'today'],
  learn: [learnPage, 'learn'],
  lesson: [lessonPage, 'learn'],
  job: [finalJobPage, 'learn'],
  review: [reviewPage, 'today'],
  studio: [() => studioPage(), 'studio'],
  brief: [studioPage, 'studio'],
  a6700: [cameraPage, 'a6700'],
  lens: [lensPage, 'a6700'],
  compare: [comparePage, 'a6700'],
  lab: [labPage, 'a6700'],
  practice: [() => practicePage(), 'practice'],
  games: [() => practicePage(), 'practice'],
  game: [practicePage, 'practice'],
  field: [() => phoneMissionsPage(), 'practice'],
  mission: [phoneMissionsPage, 'practice'],
  real: [realCameraPage, 'practice'],
  reader: [photoReaderPage, 'practice'],
  pocket: [pocketPage, ''],
  progress: [() => progressPage(redraw), '']
};
let shownDay = '';
export function route(quiet) {
  cleanups.forEach(f => {
    try {
      f();
    } catch (e) {}
  });
  setCleanups([]);
  const [a, ...r] = (location.hash.slice(1) || 'today').split('-');
  const P = Object.hasOwn(PAGES, a) ? PAGES[a] : PAGES.today;
  const home = P === PAGES.today;
  main.textContent = '';
  shownDay = dayKey();
  let t = '';
  try {
    t = P[0](r.join('-'));
  } catch (e) {
    console.error(e);
    cleanups.forEach(f => {
      try {
        f();
      } catch (x) {}
    });
    setCleanups([]);
    main.textContent = '';
    const b = section(
      '',
      `<h1>Something went wrong on this page</h1><p>Your progress is safe. Reload the trainer, or go on somewhere else.</p><div class="row"><button class="btn" type="button">Reload</button><a class="btn q" href="#today">Go to Today</a>${home ? '<a class="btn q" href="#learn">Go to the lessons</a>' : ''}<a class="btn q" href="#progress">Save a backup</a></div>`
    );
    $('button', b).onclick = () => location.reload();
  }
  $$('#nav a').forEach(x => (x.dataset.n === P[1] ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  labelCells(main);
  $$('.tabs [aria-pressed=true],.tabs [aria-current]').forEach(b => {
    const t = b.parentNode;
    const r = t.getBoundingClientRect();
    const q = b.getBoundingClientRect();
    if (q.right > r.right) {
      t.scrollLeft += q.left - r.left - 24;
    }
  });
  drawStatus();
  const H = $('h1', main) || main;
  setTitle(t || H.textContent);
  if (route.on && !quiet) {
    scrollTo(0, 0);
    focusOn(H);
  }
  if ($('.stu') && !quiet) {
    scrollToCamera(1);
  }
  route.on = 1;
}
function redraw() {
  const y = scrollY;
  const Q = 'a,button,input,textarea,summary,[tabindex="0"]';
  const k = $$(Q, main).indexOf(document.activeElement);
  route(1);
  scrollTo(0, y);
  const e = k >= 0 && $$(Q, main)[k];
  if (e) {
    e.focus({ preventScroll: true });
  }
} // same page again, without moving the reader
addEventListener('hashchange', () => {
  const s = skipAddress;
  setSkipAddress(null);
  if (s !== location.hash) {
    route();
  }
});
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.getAttribute('href') === (location.hash || '#today')) {
    e.preventDefault();
    route();
  }
}); // a link to the page you are on opens it again
const currentAddress = () => location.hash.slice(1) || 'today';
const pageSignature = () => {
  const D = dailyPlan();
  return [
    currentAddress(),
    lessonsDone(),
    xpTotal(),
    streak(),
    dueQuestions().length,
    D.a,
    D.bd,
    D.md,
    Object.keys(progress.brief).length,
    Object.keys(progress.bdg).length
  ].join();
};
let lastSignature = '';
whenProgressChanges(() => {
  if (!['today', 'learn', 'progress'].includes(currentAddress())) {
    return;
  }
  const s = pageSignature();
  if (s === lastSignature) {
    return;
  }
  const w = $('.wp', main);
  const f = document.activeElement;
  if ((w && !w.hidden) || (f && main.contains(f) && f.closest('.cam,textarea,input'))) {
    return;
  }
  lastSignature = s;
  redraw();
}); // progress arrived from another device or tab
const wake = () => {
  if (document.hidden) {
    return;
  }
  if (shownDay !== dayKey()) {
    drawStatus();
    if (['today', 'progress'].includes(currentAddress())) {
      redraw();
    }
    shownDay = dayKey();
  }
}; // a page left open overnight
document.addEventListener('visibilitychange', () => {
  wake();
  if (document.hidden) {
    pushNow();
  }
});
addEventListener('focus', wake);
addEventListener('pageshow', wake);
setInterval(wake, 60000);
