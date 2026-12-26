/* Learn: the contents pages of a book. */

import { plainBody } from '../body/drawing.js';
import { LESSONS, UNITS } from '../content/lessons/index.js';
import { fromHtml } from '../lib/dom.js';
import { jobDone } from '../progress/daily.js';
import { lessonsDone, nextLesson } from '../progress/lessons.js';
import { progress } from '../progress/store.js';
import { thumbnail } from '../ui/pictures.js';
import { section } from '../ui/section.js';

const UNIT_PICTURES = ['cafe', 'portrait', 'window', 'fox', 'birthday', 'living', 'night', 'body', 'sea']; // one photo for each unit
export function learnPage() {
  const n = nextLesson();
  const d = lessonsDone();
  section(
    'pg',
    `<h1>The course</h1><p>${LESSONS.length} short lessons. Go in order, or open what you need. Nothing is locked.</p><div class="row" style="gap:10px 20px;margin-top:20px">${n ? `<a class="btn" href="#lesson-${n.id}">${d ? 'Continue' : 'Start'}: ${n.t}</a>` : jobDone() ? '' : '<a class="btn" href="#job">Next: The final job</a>'}<span class="soft">${d} of ${LESSONS.length} finished</span></div>`
  );
  const s = section('', '<div></div>').firstElementChild;
  UNITS.forEach((u, i) => {
    const L = LESSONS.filter(l => l.u === i);
    const k = L.filter(l => progress.les[l.id]).length;
    if (!L.length) {
      return;
    }
    const e = fromHtml(
      `<section class="unit"><div>${UNIT_PICTURES[i] === 'body' ? '' : thumbnail(UNIT_PICTURES[i]).replace(/alt="[^"]*"/, 'alt=""')}<h2>${u[0]}</h2><p class="soft">${u[1]}</p><p class="sm soft">${k ? `${k} of ${L.length} finished` : `${L.length} lessons, about ${L.reduce((a, l) => a + l.min, 0)} minutes`}</p></div><div class="steps">${L.map(l => `<a class="step ${progress.les[l.id] ? 'd' : ''} ${l === n ? 'n' : ''}" href="#lesson-${l.id}"><i>${progress.les[l.id] ? '✓<span class="vh"> finished, </span>' : LESSONS.indexOf(l) + 1}</i><b>${l.t}</b><small>${l === n ? 'Up next' : l.min + ' min'}</small></a>`).join('')}</div></section>`
    );
    if (UNIT_PICTURES[i] === 'body') {
      const v = plainBody('back');
      v.style.cssText += ';margin-bottom:16px;background:var(--wash);padding:16px';
      e.firstElementChild.prepend(v);
    }
    s.append(e);
  });
  const best = progress.best.job;
  s.append(
    fromHtml(
      `<section class="unit"><div>${thumbnail('falls').replace(/alt="[^"]*"/, 'alt=""')}<h2>The final job</h2><p class="soft">What you can do now, without any help</p></div><div class="steps"><a class="step ${jobDone() ? 'd' : ''} ${n || jobDone() ? '' : 'n'}" href="#job"><i>${jobDone() ? '✓<span class="vh"> finished, </span>' : ''}</i><b>Five photos for a travel magazine</b><small>${jobDone() ? 'All printed' : best ? `${best} of 5 printed` : n ? '15 min' : 'Up next'}</small></a></div></section>`
    )
  );
}
