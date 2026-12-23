/* Find a setting in the menus. */

import { menuSimulator } from './menu-simulator.js';
import { MENU, MENU_NOTES, MENU_QUESTS } from '../content/menus.js';
import { $, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { gainXp } from '../progress/points.js';
import { progress } from '../progress/store.js';

/* Quest rows: [text, tab, item, explanation?, {also: [[tab, item], ...]}?] */
export const questWays = q => {
  const x = q.find(y => y && y.also);
  return [[q[1], q[2]]].concat(x ? x.also : []);
};
export const menuGroup = (tab, item) => {
  const T = MENU.find(x => x[0] === tab);
  const G = T && T[1].find(x => x[1].includes(item));
  return G ? G[0] : '';
};
const questPath = w => [w[0], menuGroup(...w), w[1]].filter(Boolean).map(escapeHtml).join(' → ');
export const questsDone = () => MENU_QUESTS.filter((q, i) => progress.chk['q' + i]).length;
export function menuQuests(host) {
  let i = MENU_QUESTS.findIndex((q, k) => !progress.chk['q' + k]);
  let miss = 0;
  let ok = false;
  if (i < 0) {
    i = 0;
  }
  const el = fromHtml(
    '<div class="mq"><div class="card qb"><div class="row"><span class="sm soft n"></span><span class="row" style="flex:none"><button class="btn q s sh" type="button">Show me</button><button class="btn q s nx" type="button">Skip</button></span></div><h3></h3><p class="ms" role="status"></p></div><div class="mm"></div></div>'
  );
  const box = $('.qb', el);
  const ms = $('.ms', el);
  const sh = $('.sh', el);
  const nx = $('.nx', el);
  host.append(el);
  const say = (t, c) => {
    ms.innerHTML = t;
    ms.className = 'ms ' + (c || '');
  };
  const others = w => questWays(MENU_QUESTS[i]).filter(x => x.join() !== w.join() && menuGroup(...x));
  const won = (w, shown) => {
    ok = true;
    const q = MENU_QUESTS[i];
    const o = others(w);
    const why = typeof q[3] === 'string' ? q[3] : MENU_NOTES[q[2]] || '';
    say(
      `<b>${shown ? 'Here it is.' : 'Found it.'}</b> ${escapeHtml(why)}${o.length ? ` You can also open it under ${o.map(questPath).join(' or ')}.${shown ? '' : ' Both ways work.'}` : ''}`,
      'y'
    );
    sh.hidden = true;
    nx.textContent = 'Next quest';
    nx.classList.remove('q');
    nx.focus({ preventScroll: true });
  };
  const m = menuSimulator($('.mm', el), (tab, item, group) => {
    if (ok) {
      return;
    }
    const q = MENU_QUESTS[i];
    const W = questWays(q);
    const w = W.find(x => x[0] === tab && x[1] === item);
    if (w) {
      playSound('yes');
      if (!progress.chk['q' + i]) {
        progress.chk['q' + i] = { v: 1, t: Date.now() };
        progress.best.quests = Math.max(progress.best.quests || 0, questsDone());
        gainXp(miss ? 3 : 5, 'menu quest');
      }
      won(w);
      tally();
      return;
    }
    miss++;
    playSound('no');
    const T = W.find(x => x[0] === tab);
    const gr = menuGroup(q[1], q[2]);
    const near = T
      ? menuGroup(...T) === group
        ? 'Right group. Read the other items here.'
        : 'Right tab. Try another group.'
      : 'It is not in this tab.';
    say(
      `<b>Not this one.</b> ${near}${miss === 2 && !T ? ` Try the tab <b>${q[1]}</b>.` : miss > 2 ? ` It is under <b>${escapeHtml(q[1])} → ${escapeHtml(gr)}</b>.` : ''}`,
      'n'
    );
  });
  const tally = () => ($('.n', el).textContent = `${i + 1} of ${MENU_QUESTS.length}, ${questsDone()} done`);
  function deal() {
    const q = MENU_QUESTS[i];
    miss = 0;
    ok = false;
    tally();
    $('h3', box).textContent = q[0];
    sh.hidden = false;
    nx.textContent = 'Skip';
    nx.classList.add('q');
    say(
      questsDone() === MENU_QUESTS.length
        ? 'You have done them all. Repeat any you like.'
        : progress.chk['q' + i]
          ? 'You have found this one before.'
          : 'Open a tab on the left, then a group, then tap the item.'
    );
  }
  nx.onclick = () => {
    playSound('tick');
    i = (i + 1) % MENU_QUESTS.length;
    let k = 0;
    while (progress.chk['q' + i] && k++ < MENU_QUESTS.length) {
      i = (i + 1) % MENU_QUESTS.length;
    }
    deal();
  };
  sh.onclick = () => {
    playSound('tick');
    m.go(MENU_QUESTS[i]);
    won([MENU_QUESTS[i][1], MENU_QUESTS[i][2]], 1);
  };
  deal();
  return el;
}
