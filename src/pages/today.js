/* Today: one large photo and one next step. */

import { mountCamera } from '../camera/mount-camera.js';
import { LESSONS } from '../content/lessons/index.js';
import { PHONE_MISSIONS } from '../content/missions.js';
import { addDays, dayKey } from '../lib/dates.js';
import { $ } from '../lib/dom.js';
import { dailyBonus, dailyPlan, realMissionNow } from '../progress/daily.js';
import { allQuestions, dueQuestions, lessonsDone, nextLesson } from '../progress/lessons.js';
import { level, streak } from '../progress/levels.js';
import { nextRepair } from '../progress/repairs.js';
import { progress } from '../progress/store.js';
import { dailyDone, dailyPhoto } from '../studio/photo-of-the-day.js';
import { cleanups, section } from '../ui/section.js';
import { saveNote } from '../ui/status.js';

/* How each scene looks good on the Today page. */
const HERO_SETTINGS = {
  portrait: { mode: 'A', N: 3 },
  fox: { mode: 'S', T: 30, af: 'C', f: 85 },
  cafe: { mode: 'A', N: 5, tripod: true },
  sea: { mode: 'S', T: 3, tripod: true, nd: 3 },
  night: { mode: 'S', T: -9, tripod: true },
  birthday: { mode: 'A', N: 5, tripod: true, wb: -4 },
  window: { mode: 'A', N: 5, ec: 4 },
  living: { mode: 'A', N: 18, auto: false, f: 10, tripod: true, drive: 'bracket5', joined: true },
  lookout: { mode: 'A', N: 9, lens: 'zoom28', f: 200 },
  lounge: { mode: 'A', N: 15, auto: false, lens: 's1018', f: 10, tripod: true },
  bedroom: { mode: 'A', N: 18, auto: false, f: 10, tripod: true, drive: 'bracket5', joined: true },
  snow: { mode: 'A', N: 3, ec: 5 },
  bike: { mode: 'S', T: 30, af: 'C', f: 50 },
  harbour: { mode: 'A', N: 24, auto: false, ec: -2, tripod: true },
  bloom: { mode: 'A', N: 12, mag: 0.4, af: 'C' },
  falls: { mode: 'S', T: 0, auto: false, ec: -3, tripod: true, nd: 6 },
  breakfast: { mode: 'A', N: 12, auto: false, tripod: true, lamp: 5, soft: true, card: true },
  blackcam: { mode: 'A', N: 18, auto: false, tripod: true, lamp: 7, soft: true, lamp2: 3, soft2: true, pow2: 0 },
  goldwatch: { mode: 'A', N: 18, auto: false, tripod: true, lamp: 6, soft: true, card: true },
  perfume: { mode: 'A', N: 18, auto: false, tripod: true, lamp: 3, soft: true },
  camp: { mode: 'A', N: 15 },
  campnoon: { mode: 'A', N: 15 },
  campblue: { mode: 'A', N: 12, auto: false, ec: -1, tripod: true },
  stars: { mode: 'M', auto: false, N: 3, T: -12, S: 15, tripod: true, af: 'M', mf: 0, f: 16 },
  lion: { mode: 'A', N: 6, f: 50 },
  ukulele: { mode: 'A', N: 9, f: 85, ec: -9 }
};
export function todayPage() {
  const n = nextLesson();
  const D = dailyPlan();
  const nd = dueQuestions().length;
  const rep = nextRepair();
  const m = PHONE_MISSIONS.find(x => x[0] === D.m);
  const r = realMissionNow(D);
  const first = !lessonsDone() && !progress.cnt.shot;
  const A = dailyPhoto();
  const got = dailyDone();
  dailyBonus(D);
  saveNote();
  const sc = first || !A ? 'portrait' : A.s;
  const s = section(
    'td',
    `<div class="plate"><div class="cm"></div><div class="cap"><p class="val" aria-hidden="true"></p>${first ? `<h1>Make the trees melt away</h1><p>Turn the aperture dial under the photo and watch what happens behind Ella. That is how you learn here: change something, look, then find out why.</p><p><a class="btn" href="#lesson-${n ? n.id : LESSONS[0].id}">Start the first lesson</a></p>` : `<h1>${A ? A.t : 'Take a photo'}</h1><p>${got ? 'Today’s photo is in your album. A new one comes tomorrow.' : A ? `${A.d} ${A.lim}` : 'Pick a scene and shoot.'}</p><p><a class="btn" href="#studio">${got ? 'Keep shooting' : 'Take this photo'}</a></p>`}</div></div>`
  );
  const V = $('.val', s);
  const cam = HERO_SETTINGS[sc];
  const k = mountCamera($('.cm', s), {
    scene: sc,
    dials: first ? ['A'] : [],
    modes: false,
    noShot: true,
    cam,
    onChange(x) {
      V.innerHTML = [x.c.f + ' mm', x.r.fN, x.r.fT, 'ISO ' + x.r.fS].map(t => `<span>${t}</span>`).join('');
    }
  });
  $('.vf', k.el).classList.add('xp');
  cleanups.push(k.kill);
  if (!first) {
    $('canvas.v', k.el).onclick = () => (location.hash = 'studio');
  }
  if (progress.set.own && !Object.values(progress.real).some(x => x && x.d)) {
    section(
      'wash',
      `<h2>Your a6700 is here</h2><p>Start with the first hour: battery, card, lens, date and one photo, step by step. Then take on your first real assignment.</p><div class="row"><a class="btn" href="#a6700-first">First hour with the camera</a><a class="btn q" href="#real">Real assignments</a></div>`
    );
  }
  const dn = (D.a ? 1 : 0) + (D.bd ? 1 : 0) + (D.md ? 1 : 0);
  const cd = (ok, u, t, p) =>
    `<a class="day ${ok ? 'dn' : ''}" href="#${u}"><b>${ok ? '<em>Done.</em> ' : ''}${t}</b><span>${p}</span></a>`;
  const les = n
    ? cd(
        0,
        'lesson-' + n.id,
        first ? 'Lesson 1: ' + n.t : `Lesson ${LESSONS.indexOf(n) + 1}: ${n.t}`,
        `${n.min} minutes. ${lessonsDone()} of ${LESSONS.length} finished.`
      )
    : cd(1, 'learn', 'The course', 'Every lesson finished. Go back to any of them.');
  const st = streak();
  const l = level();
  const wk = [...Array(7)].map((_, i) => addDays(dayKey(), i - 6));
  const nm = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  section(
    '',
    `<h2 class="vh">Also today</h2><div class="also">${les}${cd(D.a, allQuestions().length ? 'review' : 'lesson-' + LESSONS[0].id, 'Quick review', D.a ? 'New questions come tomorrow.' : !allQuestions().length ? 'Opens after your first lesson.' : nd ? `${Math.min(8, nd)} ${nd === 1 ? 'question' : 'questions'} from lessons you finished${rep ? ', and a photo to repair' : ''}.` : rep ? 'A photo to repair, after a few mixed questions.' : 'Nothing is due. A few mixed questions are ready if you like.')}${r ? cd(D.md, 'real-' + r.id, 'Real camera: ' + r.t, r.d) : cd(D.md, 'mission-' + m[0], 'With your phone: ' + m[2], m[3])}</div>`
  );
  section(
    '',
    `<div class="row sp" style="gap:22px 40px"><div><p style="margin:0"><b>${st ? `${st} ${st > 1 ? 'days' : 'day'} in a row` : 'A new week of photos'}</b><br><span class="soft">${dn === 3 ? 'Photo, review and mission done today, with 15 bonus XP.' : 'Photo, review and mission on one day give 15 bonus XP.'} <a href="#progress">Level ${l.i}, ${l.n}</a></span></p></div><div class="wk">${wk
      .map(d => {
        const [y, mo, da] = d.split('-').map(Number);
        return `<span>${nm[new Date(y, mo - 1, da).getDay()]}<i class="${progress.act[d] ? 'y' : ''} ${d === dayKey() ? 't' : ''}" aria-label="${da}${progress.act[d] ? ', practised' : ''}${d === dayKey() ? ', today' : ''}" role="img"></i></span>`;
      })
      .join('')}</div></div>`
  );
  return 'Today';
}
