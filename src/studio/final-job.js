/* The final job: five photos for a magazine. #job is the list of them, and after handing in the answer; #job-snow is the camera in one of the places.
   No hint and no mark while one works. The photos wait in this browser, so one can stop and go on another day. */

import { mountCamera } from '../camera/mount-camera.js';
import { JOB_PHOTOS } from '../content/final-job.js';
import { Sim } from '../engine/index.js';
import { $, $$, escapeHtml, focusOn, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';
import { markDone, nextButton } from '../progress/daily.js';
import { lessonLink } from '../progress/lessons.js';
import { gainXp } from '../progress/points.js';
import { isObject } from '../progress/record.js';
import { STORE_KEY, disk } from '../progress/storage.js';
import { progress, whenForgotten } from '../progress/store.js';
import { cleanPhoto, isPhoto, keepPhoto, makePhoto } from './album.js';
import { liveStep } from './living-scenes.js';
import { reviewWords } from './review-words.js';
import { screenButtons, scrollToCamera, showNote, stayWhenTurned } from './viewfinder.js';
import { hearScene, playBackground } from '../sound/background.js';
import { thumbnail } from '../ui/pictures.js';
import { cleanups, main, section, setAddress } from '../ui/section.js';

const KEY = STORE_KEY + '.job';
const TAKES = 6; // photos that wait in each place, so that they fit into the storage of a browser
const ALL = JOB_PHOTOS.length;

/* takes: the photos of each place, the newest first. pick: the id of the chosen one. printed: places whose photo the magazine took. visits: how often photos were handed in. answered: the answer is on the page. */
const newJob = () => ({ takes: {}, pick: {}, printed: [], visits: 0, answered: false });
function readJob() {
  const job = newJob();
  let o = null;
  try {
    o = JSON.parse(disk.get(KEY));
  } catch (e) {}
  if (!isObject(o)) {
    return job;
  }
  for (const { id, s } of JOB_PHOTOS) {
    const L = isObject(o.takes) && Array.isArray(o.takes[id]) ? o.takes[id] : [];
    job.takes[id] = L.filter(p => isPhoto(p) && p.c.scene === s)
      .slice(0, TAKES)
      .map(cleanPhoto);
    if (isObject(o.pick) && job.takes[id].some(p => p.id === o.pick[id])) {
      job.pick[id] = o.pick[id];
    }
  }
  job.visits = Number.isInteger(o.visits) && o.visits > 0 ? o.visits : 0;
  job.printed =
    job.visits && Array.isArray(o.printed) ? JOB_PHOTOS.map(j => j.id).filter(id => o.printed.includes(id) && job.pick[id]) : [];
  job.answered = !!(job.visits && o.answered && JOB_PHOTOS.every(j => job.pick[j.id]));
  return job;
}
let job = readJob();
whenForgotten(() => {
  job = newJob();
});
const save = () => disk.set(KEY, JSON.stringify(job));
const chosen = id => (job.takes[id] || []).find(p => p.id === job.pick[id]);
const isPrinted = id => job.printed.includes(id);
const nextOpen = () => JOB_PHOTOS.find(j => !chosen(j.id));
const missing = j => {
  const x = Sim.look(Sim.make(chosen(j.id).c), true);
  return j.k.filter(k => !k[1](x));
};
const countWord = n => ['none', 'one', 'two', 'three', 'four', 'five'][n];
const upper = t => t[0].toUpperCase() + t.slice(1);

export function finalJobPage(id) {
  const j = JOB_PHOTOS.find(x => x.id === id);
  if (j && !job.answered && !isPrinted(id)) {
    return placePage(j);
  }
  if (id) {
    setAddress('job');
  }
  return job.answered ? answerPage() : listPage();
}

/* Draws this page again, for the same address. */
function again() {
  main.textContent = '';
  finalJobPage('');
  scrollTo(0, 0);
  focusOn($('h1', main));
}

function listPage() {
  const open = JOB_PHOTOS.filter(j => !isPrinted(j.id));
  const next = nextOpen();
  const begun = JOB_PHOTOS.some(j => (job.takes[j.id] || []).length);
  const best = progress.best.job;
  const text = job.visits
    ? `${upper(countWord(job.printed.length))} of your photos ${job.printed.length === 1 ? 'is' : 'are'} printed. Take the others once more.`
    : 'A travel magazine wants five photos, each from another place. Read what they need, set the camera yourself and choose your best photo.';
  const s = section(
    'pg',
    `<h1>The final job</h1><p>${text}</p><p class="rules">There are no hints and no marks on the way. The magazine answers when you hand in all five. You can stop at any time, your photos wait here.</p><div class="row">${
      next
        ? `<a class="btn" href="#job-${next.id}">${begun ? 'Go on' : 'Start'}: ${next.t}</a>`
        : `<button class="btn" type="button">Hand in ${open.length === ALL ? 'all five' : open.length === 1 ? 'the photo' : `the ${countWord(open.length)} photos`}</button>`
    }${best ? `<span class="soft">Your best: ${best} of ${ALL} printed${progress.best.jobfirst ? `, ${progress.best.jobfirst} at the first visit` : ''}</span>` : ''}</div>`
  );
  if (!next) {
    $('button', s).onclick = handIn;
  }
  section(
    '',
    `<h2 class="vh">The photos</h2><div class="rows">${open
      .map(j => {
        const p = chosen(j.id);
        const picture = p ? `<img src="${escapeHtml(p.i)}" alt="">` : thumbnail(j.s).replace(/alt="[^"]*"/, 'alt=""');
        return `<a class="pc" href="#job-${j.id}">${picture}<span><b>${j.t}</b><small>${j.d}</small></span><span class="e${p ? ' y' : ''}">${p ? 'Chosen' : ''}</span></a>`;
      })
      .join('')}</div>`
  );
  return 'The final job';
}

function handIn() {
  const sent = JOB_PHOTOS.filter(j => !isPrinted(j.id));
  sent.forEach(j => {
    const p = chosen(j.id);
    keepPhoto(p);
    job.takes[j.id] = [p]; // the others have done their work, and the storage is small
  });
  job.printed = JOB_PHOTOS.filter(j => isPrinted(j.id) || !missing(j).length).map(j => j.id);
  job.visits++;
  job.answered = true;
  save();
  const n = job.printed.length;
  const old = progress.best.job || 0;
  if (n) {
    progress.best.job = Math.max(old, n);
    if (job.visits === 1) {
      progress.best.jobfirst = Math.max(progress.best.jobfirst || 0, n);
    }
  }
  markDone('bd');
  gainXp(5 + 10 * Math.max(0, n - old), 'final job');
  if (n === ALL) {
    playSound('win');
  }
  again();
}

function answerPage() {
  const n = job.printed.length;
  const left = ALL - n;
  const s = section(
    'pg',
    `<h1>${n === ALL ? 'All five are printed' : n ? `${upper(countWord(n))} of five ${n === 1 ? 'is' : 'are'} printed` : 'None is printed yet'}</h1><p>${
      left
        ? `Read what ${left === 1 ? 'the last one lacks' : 'the others lack'}, then go back and take ${left === 1 ? 'it' : 'them'} again.`
        : job.visits === 1
          ? 'And nobody helped you. You read what was needed, set the camera and chose the photo.'
          : `It took ${job.visits} visits, as it often does. You know now what each of these photos needs.`
    }</p><div class="row">${left ? `<button class="btn back" type="button">Go back for ${left === 1 ? 'one photo' : `${countWord(left)} photos`}</button>` : nextButton()}<button class="btn q new" type="button">Begin a new job</button></div>`
  );
  if (left) {
    $('.back', s).onclick = () => {
      JOB_PHOTOS.filter(j => !isPrinted(j.id)).forEach(j => {
        delete job.takes[j.id];
        delete job.pick[j.id];
      });
      job.answered = false;
      save();
      again();
    };
  }
  $('.new', s).onclick = () => {
    job = newJob();
    disk.del(KEY);
    again();
  };
  const list = section('', '<h2 class="vh">The answer to each photo</h2><div class="prints"></div>');
  for (const j of JOB_PHOTOS) {
    const p = chosen(j.id);
    const lacks = missing(j);
    const x = Sim.look(Sim.make(p.c), true);
    $('.prints', list).append(
      fromHtml(
        `<article><img src="${escapeHtml(p.i)}" alt="Your photo: ${j.t}"><div><h3>${j.t}</h3><p class="val">${escapeHtml(p.e)}</p><div class="goal"><ul>${j.k
          .map(
            k =>
              `<li class="${lacks.includes(k) ? '' : 'y'}">${k[0]}<span class="vh">${lacks.includes(k) ? ': missing' : ': yes'}</span></li>`
          )
          .join(
            ''
          )}</ul></div><p>${lacks.length ? `<b>Not printed.</b> ${j.h}${lessonLink(j.l)}` : `<b>Printed.</b> ${reviewWords(x)[0]}`}</p></div></article>`
      )
    );
  }
  return 'The final job';
}

function placePage(j) {
  const sec = section('stu cs', '');
  const live = liveStep();
  let shown = null; // the photo in the viewfinder, while one looks at it
  const takes = () => (job.takes[j.id] ||= []);
  const K = mountCamera(sec, {
    scene: j.s,
    groups: true,
    studio: true,
    review: false,
    hold: true,
    calm: reducedMotion,
    liveW: 640,
    dials: ['A', 'T', 'S', 'EC', 'WB'],
    cam: j.cam,
    goal: { title: j.t, text: j.d },
    blind: () => true, // also a burst says nothing about its photos
    step(c, t) {
      const r = live(c, t);
      hearScene(c);
      return r;
    },
    onShot(x, ok, shot) {
      const p = makePhoto(shot);
      const L = takes();
      L.unshift(p);
      if (L.length > TAKES) {
        L.splice(
          L.findLastIndex(q => q.id !== job.pick[j.id]),
          1
        );
      }
      save();
      look(p);
    },
    onResume() {
      shown = null;
      task();
      strip();
    }
  });
  const el = K.el;
  const note = $('.note', el);
  const { isFull } = screenButtons(K);
  cleanups.push(K.kill, stayWhenTurned($('.vf', el)));
  el.closest('.band').style.padding = 0;
  $('.hd', el).innerHTML =
    `<h1>${j.t}</h1><p class="hd2 sm" style="margin:4px 0 0;color:var(--soft)">Final job, photo ${JOB_PHOTOS.indexOf(j) + 1} of ${ALL}</p>`;
  $('.goalbox', el).append(fromHtml('<p class="frp"><a class="btn q s" href="#job">All five</a></p>'));
  /* Beside a large picture the task has its own place. On a phone it stands here, until a photo is taken. */
  const task = () => {
    el.classList.remove('says');
    note.innerHTML = `<p class="slim"><b>${j.t}.</b> ${j.d}</p><p class="wide">Take as many photos as you like, then choose one.</p>`;
  };
  const look = p => {
    shown = p;
    const mine = job.pick[j.id] === p.id;
    note.innerHTML = `<p>${mine ? 'This is the photo you chose.' : 'Is this the one? Look closely, then decide.'}</p><p class="row" style="margin-top:6px"><button class="btn s ch" type="button">${mine ? 'Keep it' : 'Choose this photo'}</button><button class="btn q s zo" type="button">Zoom in</button></p>`;
    $('.ch', note).onclick = () => {
      job.pick[j.id] = p.id;
      save();
      const next = nextOpen();
      location.hash = next ? 'job-' + next.id : 'job';
    };
    $('.zo', note).onclick = e => {
      e.target.textContent = K.zoom() ? 'Zoom out' : 'Zoom in';
    };
    el.classList.add('says');
    strip();
    showNote(el, isFull());
  };
  const strip = () => {
    const s = $('.scs', el);
    s.setAttribute('aria-label', 'Your photos of this place');
    s.innerHTML = takes().length
      ? takes()
          .map(
            (p, i) =>
              `<button type="button" class="sc" aria-pressed="${p === shown}"><img src="${escapeHtml(p.i)}" alt="">${i ? 'Photo ' + (takes().length - i) : 'Newest'}${p.id === job.pick[j.id] ? ', chosen' : ''}</button>`
          )
          .join('')
      : '<p class="soft sm">Your photos of this place will be here.</p>';
    $$('.sc', s).forEach((b, i) => {
      b.onclick = () => {
        const p = takes()[i];
        if (!K.show(Sim.make(p.c))) {
          return;
        }
        look(p);
        $$('.sc', s)[i].focus({ preventScroll: true });
        scrollToCamera();
      };
    });
  };
  task();
  strip();
  playBackground(j.s);
  return j.t;
}
