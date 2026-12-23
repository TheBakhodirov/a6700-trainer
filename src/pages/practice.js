/* Practice: games and what leads away from the screen. */

import { THUMBS } from '#assets';
import { plainBody } from '../body/drawing.js';
import { LENS_MISSIONS } from '../content/lens-missions.js';
import { PLAY } from '../games/index.js';
import { GAMES } from '../games/list.js';
import { $, fromHtml } from '../lib/dom.js';
import { daySeed } from '../lib/random.js';
import { nextButton } from '../progress/daily.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress } from '../progress/store.js';
import { cleanups, section, subnav } from '../ui/section.js';
import { levelBar } from '../ui/status.js';

export const PRACTICE_TABS = [
  ['practice', 'Games'],
  ['field', 'Phone missions'],
  ['real', 'Real camera'],
  ['reader', 'Photo reader']
];
export function practicePage(id) {
  const g = GAMES.find(x => x.id === id);
  const fresh = GAMES.filter(x => !progress.best[x.id] && x.id !== id);
  if (!g) {
    const u = fresh[0] || GAMES[daySeed('g') % GAMES.length];
    section(
      'pg',
      `<h1>Practice</h1><p>Games of two minutes for the reflexes that lessons cannot give you, and missions for the camera you already carry.</p>${subnav('Practice pages', PRACTICE_TABS, 'practice')}`
    );
    const b = section(
      '',
      `<h2 class="vh">Games</h2><div class="rows" style="max-width:900px;margin-inline:0">${GAMES.map(x => `<a class="pc" href="#game-${x.id}">${x.im === 'body' ? '<span class="gb"></span>' : `<img src="${THUMBS[x.im] || ''}" alt=""${x.id === 'detect' ? ' style="filter:blur(2px)"' : ''}>`}<span><b>${x.t}</b><small>${x.d}</small></span><span class="e${progress.best[x.id] ? '' : x === u ? ' y' : ''}">${progress.best[x.id] ? 'Best: ' + x.rec(progress.best[x.id]) : x === u ? 'Try this one' : 'Not played yet'}</span></a>`).join('')}${[
        [
          'lab-guess',
          'Guess the lens',
          'Eight photos. Which of four real lenses took each one?',
          progress.best.lens ? `Best: ${progress.best.lens} of 8` : 'Not played yet',
          'lookout'
        ],
        [
          'lab-jobs',
          'Right lens for the job',
          'Ten short missions with real lenses.',
          (n => (n ? `${n} of ${LENS_MISSIONS.length} done` : 'Not played yet'))(
            LENS_MISSIONS.filter((x, i) => progress.chk['lj' + i]).length
          ),
          'close'
        ]
      ]
        .map(
          x =>
            `<a class="pc" href="#${x[0]}"><img src="${THUMBS[x[4]] || ''}" alt=""><span><b>${x[1]}</b><small>${x[2]}</small></span><span class="e">${x[3]}</span></a>`
        )
        .join('')}</div>`
    );
    const q = $('.gb', b);
    if (q) {
      q.style.cssText = 'width:112px;aspect-ratio:3/2;background:var(--wash);display:grid;place-items:center;padding:6px';
      q.append(plainBody('back'));
    }
    return;
  }
  const s = section(
    '',
    `<div class="les" style="max-width:${id === 'buttons' ? 1180 : 860}px"><div class="top"><a class="x" href="#practice" aria-label="Leave the game">✕</a><h1 class="gt">${g.t}</h1></div><div class="gm"></div></div>`
  );
  const box = $('.gm', s);
  let stop;
  const play = () => {
    box.textContent = '';
    try {
      stop =
        PLAY[id](box, {
          end(n, t) {
            if (stop) {
              stop();
            }
            stop = null;
            const b0 = progress.best[id] || 0;
            const rec = n > b0;
            progress.best[id] = Math.max(b0, n);
            countUp('g_' + id);
            gainXp(5 + (rec ? 5 : 0), rec ? 'new best' : 'game');
            box.textContent = '';
            const nx = fresh[0];
            box.append(
              fromHtml(
                `<div class="end"><p class="big">${g.rec(n)}</p><p>${t}</p><p class="soft">${rec ? 'A new personal best.' : `Your best: ${g.rec(b0)}`}</p><div class="row"><button class="btn" type="button">Play again</button>${nx ? `<a class="btn q" href="#game-${nx.id}">Next game: ${nx.t}</a>` : nextButton('q')}<a class="btn q" href="#practice">All games</a></div><div style="max-width:460px;margin:34px 0 0">${levelBar()}</div></div>`
              )
            );
            $('button', box).onclick = play;
          }
        }) || null;
    } catch (e) {
      console.error(e);
      box.innerHTML =
        '<div class="end"><h2>This game did not start</h2><p>Your progress is safe. Try another one.</p><a class="btn" href="#practice">All games</a></div>';
    }
  };
  if (['stops', 'meter', 'buttons'].includes(id)) {
    box.append(
      fromHtml(
        `<div class="end"><p>${g.d} The clock starts when you press the button.</p><button class="btn" type="button">Start</button></div>`
      )
    );
    $('button', box).onclick = play;
  } else {
    play();
  }
  cleanups.push(() => stop && stop());
}
