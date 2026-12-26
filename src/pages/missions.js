/* Phone missions and assignments for the real camera. */

import { BRIEFS } from '../content/briefs.js';
import { PHONE_MISSIONS, REAL_MISSIONS } from '../content/missions.js';
import { dayKey } from '../lib/dates.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { assignmentPhoto } from '../photos/assignment-photo.js';
import { PRACTICE_TABS } from './practice.js';
import { dailyPlan, markDone, nextButton } from '../progress/daily.js';
import { gainXp } from '../progress/points.js';
import { progress, saveProgress } from '../progress/store.js';
import { chipButtons, ownCameraSwitch } from '../ui/controls.js';
import { section, subnav } from '../ui/section.js';

/* Phone missions and real assignments work the same way. L: [{id, c: group, t, d, set, ok: [checks], b: brief}], st: progress.mis or progress.real. o.photo: one can add an own photo. Returns repaint(group). */
function missionList(host, L, st, o) {
  let cat = 'All';
  const one = m => {
    const s = st()[m.id] || {};
    const br = m.b && BRIEFS.find(b => b.id === m.b);
    const e = fromHtml(
      `<details class="mis" data-id="${escapeHtml(m.id)}" ${m.id === o.open ? 'open' : ''}><summary><h2 class="h3">${s.d ? '<span class="tk">✓<span class="vh">Done: </span></span> ' : ''}${m.t}</h2></summary><p>${m.d}</p>${m.set ? `<p class="set"><b>Start with</b> ${m.set}</p>` : ''}${o.photo ? '<div class="mine"></div>' : ''}<div class="cks">${m.ok.map((c, i) => `<label class="ck"><input type="checkbox" ${s.d || (s.c || []).includes(i) ? 'checked' : ''}><span>${c}</span></label>`).join('')}</div><label style="margin-top:12px" class="sm">What did you learn?<input type="text" maxlength="200"></label><p class="row" style="margin-top:12px"><button class="btn s dn" type="button">${s.d ? 'Save note' : o.done}</button>${br ? `<a class="btn q s" href="#brief-${br.id}">Practise in the studio: ${br.t}</a>` : ''}</p><div class="nx"></div></details>`
    );
    const t = $('input[type=text]', e);
    const bt = $('.dn', e);
    const cb = $$('.cks input', e);
    t.value = s.n || '';
    const sync = () => {
      bt.disabled = !s.d && !cb.every(x => x.checked);
    };
    const keep = d => {
      const v = (st()[m.id] = {
        d: d || s.d || '',
        n: t.value.trim(),
        c: cb.map((x, i) => (x.checked ? i : -1)).filter(i => i >= 0),
        t: Date.now()
      });
      Object.assign(s, v);
      saveProgress();
    };
    cb.forEach(
      x =>
        (x.onchange = () => {
          playSound('tick');
          keep();
          sync();
        })
    );
    t.onchange = () => keep();
    sync();
    if (o.photo) {
      const tick = i => {
        if (!cb[i].checked) {
          cb[i].checked = true;
          keep();
          sync();
        }
      };
      let drawn = false;
      const draw = () => {
        if (e.open && !drawn) {
          drawn = true;
          assignmentPhoto($('.mine', e), m.id, tick);
        }
      };
      e.ontoggle = draw;
      draw();
    }
    bt.onclick = () => {
      if (s.d) {
        keep();
        toast('Note saved');
        return;
      }
      keep(dayKey());
      o.fin(m);
      playSound('win');
      const n = one(m);
      n.open = true;
      e.replaceWith(n);
      $('.nx', n).innerHTML =
        `<div class="why" role="status"><b>Done</b><span class="row" style="margin-top:8px">${nextButton('s')}</span></div>`;
      $('.nx a', n).focus({ preventScroll: true });
    };
    return e;
  };
  const paint = c => {
    cat = c || cat;
    host.textContent = '';
    L.filter(m => cat === 'All' || (cat === 'To do' ? !(st()[m.id] || {}).d : m.c === cat))
      .sort((a, c) => (c.id === o.open) - (a.id === o.open))
      .forEach(m => host.append(one(m)));
    if (!host.children.length) {
      host.append(fromHtml('<p>All done here. Pick “All” to look back at your notes.</p>'));
    }
  };
  paint();
  return paint;
}
export function phoneMissionsPage(mid) {
  const s = section(
    'pg',
    `<h1>Phone missions</h1><p>You already carry a camera. These missions train your eye with it, long before the a6700 arrives.</p>${subnav('Practice pages', PRACTICE_TABS, 'field')}<p class="n sm soft" style="margin:14px 0 0;font-size:16px"></p>`
  );
  const tally = () =>
    ($('.n', s).textContent =
      `${PHONE_MISSIONS.filter(m => progress.mis[m[0]] && progress.mis[m[0]].d).length} of ${PHONE_MISSIONS.length} missions done`);
  tally();
  const b = section('', '<div class="tabs cats" role="group" aria-label="Show" style="margin-bottom:18px"></div><div class="misl"></div>');
  const p = missionList(
    $('.misl', b),
    PHONE_MISSIONS.map(m => ({ id: m[0], c: m[1], t: m[2], d: m[3], ok: m[4] })),
    () => progress.mis,
    {
      open: mid,
      done: 'Mission done',
      fin(m) {
        if (m.id === dailyPlan().m) {
          markDone('md');
        }
        gainXp(15, 'mission done');
        tally();
      }
    }
  );
  chipButtons($('.cats', b), ['All', 'To do'].concat([...new Set(PHONE_MISSIONS.map(m => m[1]))]), p);
}
export function realCameraPage(rid) {
  const s = section(
    'pg',
    `<h1>Real camera</h1><p class="in"></p><div class="o" style="margin-bottom:14px"></div>${subnav('Practice pages', PRACTICE_TABS, 'real')}<p class="n sm soft" style="margin:14px 0 0;font-size:16px"></p>`
  );
  const tally = () =>
    ($('.n', s).textContent =
      `${REAL_MISSIONS.filter(m => progress.real[m.id] && progress.real[m.id].d).length} of ${REAL_MISSIONS.length} assignments done`);
  const say = () => {
    $('.in', s).textContent = progress.set.own
      ? 'Take each assignment with the a6700 itself. Start with the suggested settings, add your photo, and the trainer says which settings fit. Then tick what worked.'
      : 'These assignments repeat what you practised here, with the a6700 in your hands. Turn the switch on when it arrives, and Today will suggest one of them each day.';
  };
  say();
  tally();
  ownCameraSwitch($('.o', s), say);
  if (!REAL_MISSIONS.length) {
    section(
      '',
      '<h2>Assignments are on their way</h2><p>Until then, every Studio brief works as an assignment for the real camera too.</p><a class="btn" href="#studio">See the briefs</a>'
    );
    return;
  }
  const b = section('', '<div class="tabs cats" role="group" aria-label="Show" style="margin-bottom:18px"></div><div class="misl"></div>');
  const p = missionList($('.misl', b), REAL_MISSIONS, () => progress.real, {
    open: rid,
    done: 'Assignment done',
    photo: true,
    fin(m) {
      const D = dailyPlan();
      if (progress.set.own && !D.md) {
        D.r = m.id;
        markDone('md');
      }
      gainXp(20, 'real assignment');
      tally();
    }
  });
  chipButtons($('.cats', b), ['All', 'To do'], p);
  section(
    'wash',
    `<h2>Also useful with the camera beside you</h2><div class="row">${'<a class="btn q" href="#a6700-first">First hour</a>'}<a class="btn q" href="#a6700-setup">Setup day</a><a class="btn q" href="#pocket">Pocket guide</a><a class="btn q" href="#reader">Read a photo</a></div>`
  );
}
