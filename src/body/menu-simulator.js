/* A working copy of the camera menus. */

import { MENU, MENU_NOTES } from '../content/menus.js';
import { $, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

const TAB_ICONS = {
  Main: '★',
  Shooting: 'Sh',
  'Exposure/Color': 'Ex',
  Focus: 'AF',
  Playback: '▶',
  Network: 'Net',
  Setup: 'Set',
  'My Menu': 'My'
};
export function menuSimulator(host, onPick) {
  let t = 1;
  let g = 0;
  let it = null;
  const el = fromHtml(
    '<div><div class="lcd" role="group" aria-label="Practice camera menu. Arrow keys move, Enter chooses."><div class="tb"></div><div class="g"></div><div class="i"></div></div><p class="mdesc" style="min-height:3.2em;margin:12px 0 0" aria-live="polite"></p></div>'
  );
  const cols = ['.tb', '.g', '.i'].map(x => $(x, el));
  const [a, b, c] = cols;
  const d = $('.mdesc', el);
  const col = (box, list, cur, f, lab) => {
    const st = box.scrollTop;
    const had = box.contains(document.activeElement);
    box.textContent = '';
    list.forEach((x, i) => {
      const n = fromHtml('<button type="button"></button>');
      n.textContent = lab ? lab(x) : x;
      if (lab) {
        n.setAttribute('aria-label', x + ' tab' + (/[a-z]/i.test(n.textContent) ? ', ' + n.textContent : ''));
      }
      n.setAttribute('aria-pressed', i === cur);
      n.onclick = () => {
        playSound('tick');
        f(i);
      };
      box.append(n);
    });
    box.scrollTop = st;
    if (had && box.children[cur]) {
      box.children[cur].focus({ preventScroll: true });
    }
  };
  const paint = () => {
    const T = MENU[t];
    const G = T[1][g];
    col(
      a,
      MENU.map(x => x[0]),
      t,
      i => {
        t = i;
        g = 0;
        it = null;
        b.scrollTop = c.scrollTop = 0;
        paint();
      },
      x => TAB_ICONS[x]
    );
    col(
      b,
      T[1].map(x => x[0]),
      g,
      i => {
        g = i;
        it = null;
        c.scrollTop = 0;
        paint();
      }
    );
    col(c, G[1], it, i => {
      it = i;
      paint();
      if (onPick) {
        onPick(MENU[t][0], G[1][i], G[0]);
      }
    });
    d.innerHTML =
      it == null
        ? `<b>${T[0]}</b> → ${escapeHtml(G[0])}`
        : `<b>${escapeHtml(T[0])} → ${escapeHtml(G[0])} → ${escapeHtml(G[1][it])}</b><br>${escapeHtml(MENU_NOTES[G[1][it]] || 'An option you can leave at its default for now.')}`;
  };
  $('.lcd', el).addEventListener('keydown', e => {
    const n = e.target;
    const x = cols.indexOf(n.parentNode);
    const k = e.key;
    if (x < 0) {
      return;
    }
    let to;
    if (k === 'ArrowDown') {
      to = n.nextSibling;
    } else if (k === 'ArrowUp') {
      to = n.previousSibling;
    } else if (k === 'Home') {
      to = n.parentNode.firstChild;
    } else if (k === 'End') {
      to = n.parentNode.lastChild;
    } else if (k === 'ArrowRight' || k === 'ArrowLeft') {
      const q = cols[x + (k === 'ArrowRight' ? 1 : -1)];
      to = q && ($('[aria-pressed=true]', q) || q.firstChild);
    } else {
      return;
    }
    e.preventDefault();
    if (to) {
      to.focus();
    }
  });
  paint();
  host.append(el);
  return {
    el,
    at: () => [MENU[t][0], MENU[t][1][g][0]],
    go(q) {
      t = MENU.findIndex(x => x[0] === q[1]);
      g = MENU[t][1].findIndex(x => x[1].includes(q[2]));
      it = MENU[t][1][g][1].indexOf(q[2]);
      paint();
      cols.forEach(x => {
        const p = $('[aria-pressed=true]', x);
        if (p) {
          x.scrollTop = p.offsetTop - x.offsetTop - x.clientHeight / 2 + 20;
        }
      });
    }
  };
}
