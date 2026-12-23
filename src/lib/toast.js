/* Short messages at the bottom of the screen, one after the other. */

import { $ } from './dom.js';

const toasts = [];
let toastShown = null;
let toastStart = 0;
let toastTimer = 0;
const toastEnd = () => {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(toastNext, Math.max(0, toastStart + (toasts.length > 3 ? 1000 : toasts.length ? 1500 : 2400) - Date.now()));
};
function toastNext() {
  const e = $('#toast');
  e.classList.remove('on');
  toastShown = null;
  const t = toasts.shift();
  if (t == null) {
    return;
  }
  toastShown = t;
  toastTimer = setTimeout(() => {
    e.textContent = t;
    e.classList.add('on');
    toastStart = Date.now();
    toastEnd();
  }, 90);
  toastStart = Date.now();
}
export function toast(t) {
  t = String(t);
  if (!toasts.length && toastShown === t) {
    toastStart = Date.now();
  } else if (toasts[toasts.length - 1] !== t) {
    toasts.push(t);
  }
  if (toastShown == null) {
    toastNext();
  } else if ($('#toast').classList.contains('on')) {
    toastEnd();
  }
}
