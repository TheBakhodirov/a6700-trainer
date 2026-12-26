/* One of your own photos over the whole screen. A tap shows a part of it three times as large, to judge what is sharp. */

import { $, escapeHtml, fromHtml } from '../lib/dom.js';
import { ICONS } from '../ui/icons.js';
import { cleanups } from '../ui/section.js';

/* o: {full: the file itself and not a small copy, text: its settings, back: where the focus returns to} */
export function enlarge(url, o) {
  const D = fromHtml(
    `<dialog class="view own" aria-label="Your photo"><div class="ph"><button class="ic x" type="button" aria-label="Close">${ICONS.shut}</button><button class="zm" type="button" aria-pressed="false" aria-label="Three times as large"><img src="${url}" alt="Your photo" draggable="false"></button></div><p><span class="val">${escapeHtml(o.text)}</span> ${o.full ? 'Tap what should be sharp. Move your finger to look around.' : 'This is the small copy kept here. To judge the finest detail, look at the original.'}</p></dialog>`
  );
  const b = $('.zm', D);
  const im = $('img', D);
  let from = null;
  let moved = false;
  const look = e => {
    const r = b.getBoundingClientRect();
    im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  b.onpointerdown = e => {
    from = [e.clientX, e.clientY];
    moved = false;
  };
  b.onpointermove = e => {
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) {
      moved = true;
    }
    if (b.getAttribute('aria-pressed') === 'true' && (moved || e.pointerType === 'mouse')) {
      look(e);
    }
  };
  b.onpointerup = b.onpointercancel = () => (from = null);
  b.onclick = e => {
    if (moved) {
      moved = false;
      return; // the end of looking around, not a tap
    }
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (on && e.detail) {
      look(e);
    } else if (on) {
      im.style.transformOrigin = '50% 50%'; // from the keyboard
    }
    b.setAttribute('aria-pressed', on);
  };
  b.onkeydown = e => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (step && b.getAttribute('aria-pressed') === 'true') {
      e.preventDefault();
      const at = im.style.transformOrigin.split(' ').map(parseFloat);
      im.style.transformOrigin = [0, 1].map(i => Math.max(0, Math.min(100, at[i] + step[i])) + '%').join(' ');
    }
  };
  document.body.append(D);
  const quit = () => D.open && D.close();
  $('.x', D).onclick = quit;
  D.addEventListener('close', () => {
    D.remove();
    if (o.back.isConnected) {
      o.back.focus({ preventScroll: true });
    }
  });
  cleanups.push(quit);
  D.showModal();
  b.focus({ preventScroll: true });
}
