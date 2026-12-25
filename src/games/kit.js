/* What the games share: score, countdown, pause and answer buttons. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { progress } from '../progress/store.js';

export let usedKeys = false;
addEventListener('keydown', () => (usedKeys = true), true);
addEventListener('pointerdown', () => (usedKeys = false), true); // was the last input the keyboard? Then keep its place.
const GAME_AIMS = { stops: 12, meter: 14, buttons: 15, fox: 60 };
export function scoreRow(host, a, b, id) {
  // returns [left text, right text, the row]
  const n = (id && progress.best[id]) || 0;
  const u = id === 'fox' ? '%' : '';
  const g = GAME_AIMS[id];
  const e = fromHtml(
    `<div class="hud"><span>${a}</span>${n || g ? `<small class="soft">${[n ? `Best ${n}${u}` : '', g && n < g ? (n ? 'aim ' : 'Aim for ') + g + u : ''].filter(Boolean).join(', ')}</small>` : ''}<span>${b}</span></div>`
  );
  const q = $$('span', e);
  host.append(e);
  return [q[0], q[1], e];
}
export function countdown(sec, on, end) {
  // a countdown that can wait: hold(why) and go(why), cut(seconds), left()
  let used = 0;
  let t0 = performance.now();
  let dead = false;
  const why = new Set();
  const now = () => used + (why.size ? 0 : (performance.now() - t0) / 1000);
  const left = () => Math.max(0, sec - now());
  let shown = Infinity;
  const id = setInterval(() => {
    if (why.size) {
      return;
    }
    const n = Math.ceil(left());
    on(n);
    if (n && n <= 5 && n < shown) {
      playSound('tick'); // the last seconds can be heard, because the eyes are busy
    }
    shown = n;
    if (!left()) {
      clearInterval(id);
      if (!dead) {
        dead = true;
        end();
      }
    }
  }, 200);
  return Object.assign(
    () => {
      dead = true;
      clearInterval(id);
    },
    {
      left,
      cut: s => {
        used += s;
        on(Math.ceil(left()));
      },
      hold(k) {
        if (!why.size) {
          used = now();
        }
        why.add(k);
      },
      go(k) {
        if (why.delete(k) && !why.size) {
          t0 = performance.now();
        }
      }
    }
  );
}
export function pauseButton(host, row, clock, api) {
  // pause button; also pauses when the page is hidden. Returns its clean-up.
  const b = fromHtml(
    '<button class="pz" type="button" aria-label="Pause"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg></button>'
  );
  row.append(b);
  let card = null;
  const pause = () => {
    if (card) {
      return;
    }
    clock.hold('pause');
    const from = document.activeElement;
    const rest = [...host.children].filter(x => x !== row && !x.hidden);
    rest.forEach(x => (x.hidden = true));
    b.hidden = true;
    card = fromHtml(
      `<div class="card end"><h2 class="h3">Paused</h2><p>${Math.ceil(clock.left())} seconds left. The clock waits for you.</p><div class="row" style="justify-content:center"><button class="btn" type="button">Go on</button><button class="btn q" type="button">Start again</button></div></div>`
    );
    host.append(card);
    const [x, y] = $$('button', card);
    x.onclick = () => {
      card.remove();
      card = null;
      rest.forEach(q => (q.hidden = false));
      b.hidden = false;
      clock.go('pause');
      if (from && from.isConnected) {
        from.focus({ preventScroll: true });
      }
    };
    y.onclick = api.again;
    x.focus({ preventScroll: true });
  };
  const hide = () => {
    if (document.hidden) {
      pause();
    }
  };
  b.onclick = pause;
  document.addEventListener('visibilitychange', hide);
  return () => document.removeEventListener('visibilitychange', hide);
}
export function choices(host, list, right, cb, ask) {
  // answers as buttons; keys 1 to 9 work too
  const el = fromHtml(`<div class="choices" role="group"></div>`);
  let open = true;
  el.setAttribute('aria-label', ask || 'Answers');
  list.forEach(t => {
    const b = fromHtml('<button class="opt" type="button"></button>');
    b.textContent = t;
    b.onclick = () => {
      if (!open) {
        return;
      }
      open = false;
      removeEventListener('keydown', key);
      $$('button', el).forEach(x => {
        x.disabled = true;
        if (x.textContent === right) {
          x.classList.add('y');
        }
      });
      const ok = t === right;
      if (!ok) {
        b.classList.add('n');
      }
      playSound(ok ? 'yes' : 'no');
      cb(ok, t);
    };
    el.append(b);
  });
  const key = e => {
    if (!el.isConnected) {
      removeEventListener('keydown', key);
      return;
    }
    const b = $$('button', el)[+e.key - 1];
    if (b && el.offsetParent && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      b.click();
    }
  };
  addEventListener('keydown', key);
  host.append(el);
  if (usedKeys) {
    $('button', el).focus({ preventScroll: true });
  }
  return el;
}
/* A run of questions. make(box, i, done) asks one; done(right, why, topic). o: {id, end(right, missed topics)} */
export function playRounds(host, api, total, make, o) {
  o = o || {};
  const [a, b] = scoreRow(host, `1 of ${total}`, '0 right', o.id);
  const box = fromHtml('<div></div>');
  host.append(box);
  let i = 0;
  let n = 0;
  let dead = false;
  const marks = [];
  const miss = [];
  const step = async () => {
    if (dead) {
      return;
    }
    if (i >= total) {
      return api.end(n, `${n} of ${total} right.${o.end ? ' ' + o.end(n, miss) : ''}`, marks);
    }
    a.textContent = `${i + 1} of ${total}`;
    box.textContent = '';
    if (i && host.getBoundingClientRect().top < 60) {
      host.scrollIntoView({ block: 'start' });
    }
    await make(box, i, (ok, why, topic) => {
      if (dead) {
        return;
      }
      i++;
      marks.push(ok);
      if (ok) {
        n++;
      } else if (topic && !miss.includes(topic)) {
        miss.push(topic);
      }
      b.textContent = n + ' right';
      box.append(fromHtml(`<div class="why ${ok ? '' : 'n'}" role="status"><b>${ok ? 'Right' : 'Not this time'}</b>${why || ''}</div>`));
      const f = fromHtml('<button class="btn" type="button" style="scroll-margin-bottom:96px"></button>');
      f.textContent = i >= total ? 'See result' : 'Next';
      f.onclick = next;
      box.append(f);
      f.focus({ preventScroll: true });
      f.scrollIntoView({ block: 'nearest' });
    });
  };
  const next = async () => {
    try {
      await step();
    } catch (e) {
      console.error(e);
      box.textContent = '';
      box.append(
        fromHtml(
          Sim.works()
            ? '<p>The photo did not load. Check your connection and reopen this page.</p>'
            : '<div class="card"><h2 class="h3">This game cannot draw its photos here</h2><p>It needs WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari. Stop swap, Button hunt, Recipe match, Frame it and Gull chase work without it.</p></div>'
        )
      );
    }
  };
  next();
  return () => (dead = true);
}
export const photoBox = box => {
  const s = fromHtml(
    '<div class="vf" style="margin-bottom:14px"><canvas class="v" width="1080" height="720" style="cursor:default" role="img" aria-label="Photo to judge"></canvas><div class="osd"><div class="msg">Developing…</div></div></div>'
  );
  box.append(s);
  return s;
};
