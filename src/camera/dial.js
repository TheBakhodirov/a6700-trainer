/* A camera dial that you can drag, scroll and move with the keyboard. */

import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { progress } from '../progress/store.js';

export function Dial(name, items, on, says) {
  // items: [{s, i, a: words for a screen reader}], on(item, index)
  const el = fromHtml(
    `<div class="dial"><span>${name}<small></small></span><div class="wh" role="slider" tabindex="0" aria-label="${says || name}" aria-valuemin="0" aria-valuemax="${items.length - 1}"><div aria-hidden="true"></div></div></div>`
  );
  const w = $('.wh', el);
  const tr = $('div', w);
  let at = 0;
  let off = false;
  let base = 0;
  let note = '';
  let why = '';
  tr.innerHTML = items.map(x => `<b>${x.s}</b>`).join('');
  const bs = $$('b', tr);
  const lw = Math.max(...items.map(x => x.s.length));
  if (lw > 6 || items.some(x => /^\d{3} mm$/.test(x.s))) {
    // “400 mm” is as wide as seven other letters
    el.style.setProperty('--u', lw * 8.6 + 22 + 'px');
  }
  const paint = () => {
    const u = bs[0].offsetWidth || 70;
    tr.style.transform = `translateX(${-(at + 0.5) * u}px)`;
    bs.forEach((b, i) => b.classList.toggle('on', i === at));
    w.setAttribute('aria-valuenow', at);
    w.setAttribute('aria-valuetext', (items[at].a || items[at].s) + (note ? ', ' + note : ''));
  };
  const go = i => {
    i = Math.max(0, Math.min(items.length - 1, i));
    if (i !== at && !off) {
      at = i;
      paint();
      playSound('tick');
      if (progress.set.snd && navigator.vibrate && hot) {
        try {
          navigator.vibrate(4);
        } catch (e) {}
      }
      on(items[i], i);
      return true;
    }
  };
  const stuck = () => {
    if (off) {
      toast(why || (says || name) + ' is set by the camera in this mode');
    }
    return off;
  };
  let x0 = null;
  let a0 = 0;
  let mv = 0;
  let hot = false;
  let vx = 0;
  let lx = 0;
  let lt = 0;
  let spin = 0;
  const roll = (d, wait) => {
    clearTimeout(spin);
    if (wait < 170 && go(at + d)) {
      spin = setTimeout(roll, wait, d, wait * 1.32);
    }
  };
  w.addEventListener('pointerdown', e => {
    clearTimeout(spin);
    if (stuck()) {
      return;
    }
    hot = true;
    vx = 0;
    lx = e.clientX;
    lt = e.timeStamp;
    x0 = e.clientX;
    a0 = at;
    mv = 0;
    w.setPointerCapture(e.pointerId);
  });
  w.addEventListener('pointermove', e => {
    if (x0 == null) {
      return;
    }
    const d = e.clientX - x0;
    const q = e.timeStamp - lt;
    if (q > 0) {
      vx = vx * 0.6 + ((e.clientX - lx) / q) * 0.4;
      lx = e.clientX;
      lt = e.timeStamp;
    }
    mv = Math.max(mv, Math.abs(d));
    go(a0 - Math.round(d / 34));
  });
  w.addEventListener('pointerup', e => {
    if (x0 != null && mv < 5) {
      const r = w.getBoundingClientRect();
      const d = (e.clientX - r.left - r.width / 2) / (bs[0].offsetWidth || 70);
      if (Math.abs(d) > 0.45) {
        go(at + Math.round(d));
      }
    } else if (x0 != null && e.timeStamp - lt < 60 && Math.abs(vx) > 0.55) {
      roll(vx < 0 ? 1 : -1, 34 / Math.abs(vx));
    }
    x0 = null;
  });
  w.addEventListener('pointercancel', () => (x0 = null));
  w.addEventListener('focus', () => (hot = true));
  ['blur', 'pointerleave'].forEach(k => w.addEventListener(k, () => (hot = false))); // the wheel turns a dial only after a click or focus, so scrolling the page never changes a setting
  let acc = 0;
  w.addEventListener(
    'wheel',
    e => {
      if (!hot || off || e.ctrlKey) {
        return;
      }
      e.preventDefault();
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) > 24) {
        go(at + Math.sign(acc));
        acc = 0;
      }
    },
    { passive: false }
  );
  w.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const n = items.length;
    const to = {
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      PageUp: at + 3,
      PageDown: at - 3,
      Home: 0,
      End: n - 1
    }[e.key];
    if (to == null) {
      return;
    }
    e.preventDefault();
    if (!stuck()) {
      go(to);
    }
  });
  return {
    el,
    set(i, dis, small, reason) {
      off = !!dis;
      note = small || '';
      why = reason || '';
      w.setAttribute('aria-disabled', off);
      i = Math.max(0, Math.min(items.length - 1, i));
      if (i !== at || !base) {
        at = i;
        base = 1;
      }
      paint();
      $('small', el).textContent = note;
    },
    paint
  };
}
