/* The pocket guide. */

import { checklist } from '../body/checklist.js';
import { SPECS } from '../content/body.js';
import { BRIEFS } from '../content/briefs.js';
import { CREDITS } from '../content/credits.js';
import { LENS_LIST } from '../content/lenses.js';
import { LESSONS } from '../content/lessons/index.js';
import { PHONE_MISSIONS, REAL_MISSIONS } from '../content/missions.js';
import { CHEAT_SHEETS, GLOSSARY, PHONE_TO_CAMERA } from '../content/pocket.js';
import { CAN_WAIT, SHOPPING_LIST } from '../content/setup.js';
import { Sim } from '../engine/index.js';
import { GAMES } from '../games/list.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { claudeAnswers } from '../lib/platform.js';
import { section } from '../ui/section.js';

/* One search for everything: settings by situation, the glossary, phone words, lessons, briefs, missions, games and the camera pages. */
function bindSearch(inp, out) {
  const strip = t => String(t).replace(/<[^>]*>/g, '');
  const B = []
    .concat(
      CHEAT_SHEETS.map(x => ['Settings', x[0], `${x[1]}, ${x[2]}, ${x[3]}, ISO ${x[4]}. ${x[6]}`, '']),
      GLOSSARY.map(x => ['Word', x[0], x[1], '']),
      PHONE_TO_CAMERA.map(x => ['From the phone', x[0], x[1], '']),
      LESSONS.map(l => ['Lesson', l.t, l.cam, 'lesson-' + l.id]),
      BRIEFS.map(x => ['Brief', x.t, x.d, 'brief-' + x.id]),
      PHONE_MISSIONS.map(m => ['Phone mission', m[2], m[3], 'mission-' + m[0]]),
      REAL_MISSIONS.map(m => ['Real assignment', m.t, m.d, 'real-' + m.id]),
      GAMES.map(g => ['Game', g.t, g.d, 'game-' + g.id]),
      SPECS.map(x => ['The a6700', x[0], x[1] + '. ' + x[2], 'a6700-specs']),
      [
        ['The a6700', 'First hour', 'Battery, card, lens, date and one photo', 'a6700-first'],
        ['The a6700', 'Setup day', 'About 30 minutes of settings, once', 'a6700-setup'],
        ['Lens Lab', 'Lens Lab', 'Try 25 real lenses on the a6700', 'a6700-lenses'],
        ['Lens Lab', 'Compare two lenses', 'The same place through both', 'compare'],
        ['Lens Lab', 'Pack my bag', 'What one, two or three lenses can do', 'lab-bag'],
        ['Lens Lab', 'Which lens first?', 'Six questions and an answer', 'lab-first'],
        ['Lens Lab', 'Lens missions', 'The right lens for ten jobs', 'lab-jobs'],
        ['Lens Lab', 'Guess the lens', 'Eight photos, four lenses each', 'lab-guess'],
        ...LENS_LIST.map(l => ['Lens', l.n, l.good + ' ' + l.but, 'lens-' + l.id]),
        ['The trainer', 'Backup and offline copy', 'Keep your progress and the whole trainer', 'progress']
      ]
    )
    .map(x => x.map(strip));
  inp.oninput = () => {
    const q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    out.textContent = '';
    if (!q.length || q.join('').length < 2) {
      return;
    }
    const L = B.map(x => {
      const t = x[1].toLowerCase();
      const a = (x[0] + ' ' + x[1] + ' ' + x[2]).toLowerCase();
      return [q.every(w => a.includes(w)) ? q.reduce((s, w) => s + (t === w ? 6 : t.startsWith(w) ? 4 : t.includes(w) ? 3 : 1), 0) : 0, x];
    })
      .filter(x => x[0])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 12);
    out.append(
      fromHtml(
        L.length
          ? `<div class="rows" style="margin-top:14px;max-width:760px">${L.map(([, x]) => (x[3] ? `<a href="#${x[3]}"><span><b>${escapeHtml(x[1])}</b><small>${escapeHtml(x[2])}</small></span><span class="e">${x[0]}</span></a>` : `<div class="rw"><span><b>${escapeHtml(x[1])}</b><small>${escapeHtml(x[2])}</small></span><span class="e">${x[0]}</span></div>`)).join('')}</div>`
          : '<p style="margin-top:14px">Nothing found. Try a shorter word.</p>'
      )
    );
  };
}
export function pocketPage() {
  const hd = section(
    'pg',
    '<h1>Pocket guide</h1><label><span class="vh">Search the whole trainer</span><input type="search" class="fnd" placeholder="Search settings, words, lessons, briefs" autocomplete="off" style="max-width:640px"></label><div class="fr" aria-live="polite"></div><div class="tabs jp" style="margin-top:16px"></div>'
  );
  const J = $('.jp', hd);
  const sec = (cls, id, t, html) => {
    const s = section(cls, `<h2>${t}</h2>${html}`);
    s.id = 'p-' + id;
    const b = fromHtml('<button type="button"></button>');
    b.textContent = t;
    b.onclick = () => s.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    J.append(b);
    return s;
  };
  bindSearch($('.fnd', hd), $('.fr', hd));
  const a = sec(
    '',
    'sheets',
    'Settings by situation',
    `<div class="tabs" style="margin-bottom:14px">${CHEAT_SHEETS.map((x, i) => `<button type="button" aria-pressed="${!i}">${x[0]}</button>`).join('')}</div><div class="x"></div>`
  );
  const sh = i => {
    const x = CHEAT_SHEETS[i];
    $$('.tabs button', a).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('.x', a).innerHTML = `<div style="max-width:760px"><h3>${x[0]}</h3><dl>${[
      ['Mode', x[1]],
      ['Aperture', x[2]],
      ['Shutter', x[3]],
      ['ISO', x[4]],
      ['Focus', x[5]]
    ]
      .map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`)
      .join('')}</dl><p style="margin-top:14px">${x[6]}</p></div>`;
  };
  $$('.tabs button', a).forEach((b, i) => (b.onclick = () => sh(i)));
  sh(0);
  const c = sec('wash', 'calc', 'Calculators', '<div class="grid" style="--m:290px"></div>');
  const G = $('.grid', c);
  const opt = (l, d) => l.map(v => `<option value="${v[0]}" ${v[0] === d ? 'selected' : ''}>${v[1]}</option>`).join('');
  const card = (t, f, fn) => {
    const e = fromHtml(
      `<div class="card"><h3>${t}</h3>${f}<p class="r" style="margin-top:14px;font-weight:650" aria-live="polite"></p></div>`
    );
    const u = () => ($('.r', e).textContent = fn(...$$('input,select', e).map(i => +i.value)));
    $$('input,select', e).forEach(i => (i.oninput = u));
    u();
    G.append(e);
  };
  const FL = [11, 16, 18, 24, 30, 35, 50, 56, 70, 85, 135, 200, 350].map(v => [v, v + ' mm']);
  const NN = [1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16].map(v => [v, 'f/' + v]);
  card(
    'Depth of field',
    `<label>Focal length<select>${opt(FL, 50)}</select></label><label>Aperture<select>${opt(NN, 2)}</select></label><label>Distance in metres<input type="number" min="0.3" max="100" step="0.1" value="2" inputmode="decimal"></label>`,
    (f, N, d) => {
      if (!(d > 0.1)) {
        return 'Enter a distance.';
      }
      d *= 1000;
      const H = (f * f) / (N * 0.02) + f;
      const n = (d * (H - f)) / (H + d - 2 * f);
      const F = d >= H ? null : (d * (H - f)) / (H - d);
      return `Sharp from ${(n / 1000).toFixed(2)} m to ${F ? (F / 1000).toFixed(2) + ' m' : 'the horizon'}`;
    }
  );
  card(
    'Safe handheld shutter',
    `<label>Focal length<select>${opt(FL, 50)}</select></label><label>SteadyShot<select><option value="0">Off</option><option value="3" selected>On, careful estimate</option></select></label>`,
    (f, s) => {
      const t = (f * 1.5) / Math.pow(2, s);
      const l = Sim.shutters.filter(x => 1 / x.v >= t - 0.01)[0];
      return `About ${l ? l.s : '1/4000'}${l && l.s.includes('"') ? '' : ' s'} or faster for still subjects`;
    }
  );
  card(
    'ND filter time',
    `<label>Shutter without filter<select>${opt(
      [1, 2, 4, 8, 15, 30, 60, 125, 250, 500, 1000].map(v => [v, v === 1 ? '1 s' : '1/' + v + ' s']),
      60
    )}</select></label><label>Filter strength<select>${opt(
      [
        [3, 'ND8, 3 stops'],
        [6, 'ND64, 6 stops'],
        [10, 'ND1000, 10 stops']
      ],
      6
    )}</select></label>`,
    (t, s) => {
      const v = Math.pow(2, s) / t;
      return `New shutter: ${v >= 60 ? (v / 60).toFixed(1) + ' min (use Bulb over 30 s)' : v >= 0.4 ? v.toFixed(1) + ' s' : '1/' + Math.round(1 / v) + ' s'}`;
    }
  );
  card(
    'Stars without trails',
    `<label>Focal length<select>${opt(FL.slice(0, 7), 16)}</select></label>`,
    f => `Up to about ${Math.round(500 / (f * 1.5))} s before stars turn into lines`
  );
  card(
    'Same view on another camera',
    `<label>Lens on the a6700<select>${opt(FL, 35)}</select></label>`,
    f => `Looks like ${Math.round(f * 1.5)} mm on full frame, or ${((f * 1.5) / 24).toFixed(1)}× on a typical phone`
  );
  sec('', 'trans', 'Phone to camera', `<dl>${PHONE_TO_CAMERA.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`);
  const g = sec(
    '',
    'gloss',
    'Glossary',
    '<label>Search <input type="search" placeholder="e.g. histogram"></label><dl style="margin-top:12px"></dl>'
  );
  const gp = () => {
    const q = $('input', g).value.trim().toLowerCase();
    const L = GLOSSARY.filter(x => !q || (x[0] + x[1]).toLowerCase().includes(q));
    $('dl', g).innerHTML = L.length
      ? L.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')
      : '<p>No match. Try a shorter word.</p>';
  };
  $('input', g).oninput = gp;
  gp();
  const b = sec('wash', 'buy', 'Buying checklist', '<div class="two"><div class="x"></div><div><h3>Can wait</h3><ul></ul></div></div>');
  checklist($('.x', b), 'buy', SHOPPING_LIST);
  $('ul', b).innerHTML = CAN_WAIT.map(x => `<li>${x}</li>`).join('');
  claudeAnswers.then(ask => {
    if (!ask || !hd.isConnected) {
      return;
    }
    const q = sec(
      'wash',
      'ask',
      'Ask a question',
      '<div class="les" style="margin:0"><label>Anything about photography or the a6700<textarea id="askbox" maxlength="600" placeholder="e.g. Why are my indoor photos orange?"></textarea></label><p style="margin-top:12px"><button class="btn" type="button">Ask Claude</button></p><p class="an" style="white-space:pre-wrap" aria-live="polite"></p><p class="sm">Uses your Claude plan. Check exact camera steps against Sony’s guide.</p></div>'
    );
    const B = $('button', q);
    const A = $('.an', q);
    const bx = $('textarea', q);
    try {
      bx.value = sessionStorage.getItem('ask') || '';
    } catch (e) {}
    bx.oninput = () => {
      try {
        sessionStorage.setItem('ask', bx.value);
      } catch (e) {}
    };
    B.onclick = async () => {
      const t = $('textarea', q).value.trim();
      if (!t) {
        return;
      }
      B.disabled = true;
      A.textContent = 'Thinking…';
      try {
        const r = await ask.fn(
          `You are a friendly photography teacher. The student uses a phone and is preparing for a first camera, the Sony a6700 (APS-C, E-mount). Answer in plain text without markdown, under 150 words, simple words, with exact settings where useful. If unsure about a camera menu, say so. Question: ${t}`,
          { onText: x => (A.textContent = x.text) }
        );
        A.textContent = r.text;
      } catch (z) {
        A.textContent =
          z && z.code === 'rate_limited'
            ? 'Claude is busy or your limit is reached. Try again later.'
            : 'Claude could not answer this time.';
      }
      B.disabled = false;
    };
    cr.before(q);
  });
  const cr = sec(
    '',
    'cred',
    'Credits',
    `<p class="soft">This trainer is an independent study aid and is not made or endorsed by Sony. α and the model names belong to Sony.</p><dl>${CREDITS.map(x => `<div><dt>${x[0]}</dt><dd>${x[1].replace(/<a /g, '<a target="_blank" rel="noopener" ')}.</dd></div>`).join('')}</dl>`
  );
}
