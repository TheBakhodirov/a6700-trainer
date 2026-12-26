/* Your progress while the trainer is open, and how it is saved. Several tabs may be open at once. */

import { randomId } from '../lib/random.js';
import { toast } from '../lib/toast.js';
import { mergeProgress } from './merge.js';
import { blankProgress, canonicalText, cleanProgress, isObject, packProgress } from './record.js';
import { STORE_KEY, canSave, disk, setCanSave } from './storage.js';

export let progress = blankProgress();
export function setProgress(value) {
  return (progress = value);
}
/* Several tabs share one stored text. Each write carries its id and the ids it grew from (w), so a tab can tell "this already includes
   what I have" (take it as it is, including removed ticks) from "we both wrote at once" (join). */
let lastStored = disk.get(STORE_KEY);
let writeIds = [];
let lastText = ''; // the stored text this tab has taken in, its ids, and this tab's own state at that moment
function takeStored(raw) {
  let o = null;
  try {
    o = JSON.parse(raw);
  } catch (e) {}
  lastStored = raw;
  if (!isObject(o)) {
    lastText = '';
    writeIds = [];
    return false;
  }
  const n = cleanProgress(o);
  const w = Array.isArray(o.w) ? o.w : [];
  const was = packProgress(progress);
  const ep = progress.ep;
  const tidy = canonicalText(progress) === lastText;
  progress = tidy && writeIds[0] && w.includes(writeIds[0]) ? n : mergeProgress(progress, n);
  writeIds = w.slice(0, 40);
  lastText = canonicalText(n);
  if (progress.ep > ep) {
    forgetPlace();
  }
  return packProgress(progress) !== was;
}
export const pullStored = () => {
  const raw = disk.get(STORE_KEY);
  return raw !== lastStored && takeStored(raw);
}; // read what another tab stored a moment ago
try {
  const o = JSON.parse(lastStored);
  progress = cleanProgress(o);
  if (Array.isArray(o.w)) {
    writeIds = o.w.slice(0, 40);
  }
} catch (e) {}
lastText = canonicalText(progress);
/* Other parts of the trainer may ask to hear about these two moments, so this file needs to know nothing about them. */
const saveListeners = [];
export const whenSaved = f => {
  saveListeners.push(f);
}; // f(quiet) runs after every save. quiet: no need to tell other devices
const forgetListeners = [];
export const whenForgotten = f => {
  forgetListeners.push(f);
}; // f() runs when the half-finished lesson, the plan of the day, the final job and the album are dropped
export function forgetPlace() {
  for (const k of ['.at', '.day', '.roll', '.job']) {
    disk.del(STORE_KEY + k);
  }
  forgetListeners.forEach(f => f());
}
function writeStore(t) {
  let ok = disk.set(STORE_KEY, t);
  if (!ok) {
    const k = STORE_KEY + '.roll';
    const p = disk.get(k);
    if (p && p.length > 2) {
      disk.del(k);
      ok = disk.set(STORE_KEY, t);
      if (!ok) {
        disk.set(k, p);
      }
    }
  } // full: the photo roll goes last, and only if that helps
  if (canSave && !ok) {
    toast('This browser is not keeping your progress');
  }
  setCanSave(ok);
  return ok;
}
let newsTimer = 0;
export const announceChange = () => {
  clearTimeout(newsTimer);
  newsTimer = setTimeout(() => onChange && onChange(), 60);
};
export let onChange = null;
export const whenProgressChanges = f => {
  onChange = f;
}; // f runs when progress arrives from another tab or device
export function saveProgress(quiet) {
  pullStored();
  const t = canonicalText(progress);
  if (t !== lastText || !canSave) {
    const w = [randomId()].concat(writeIds).slice(0, 40);
    const raw = JSON.stringify(Object.assign({}, progress, { w }));
    if (writeStore(raw)) {
      lastStored = raw;
      writeIds = w;
      lastText = t;
    }
  }
  saveListeners.forEach(f => f(quiet));
}
addEventListener('storage', e => {
  // another tab saved. Written back only when both saved at once, so this always comes to rest
  if (e.key !== STORE_KEY && e.key !== null) {
    return;
  }
  const raw = disk.get(STORE_KEY);
  if (raw === lastStored) {
    return;
  }
  if (raw === null) {
    lastStored = null;
    lastText = '';
    return;
  }
  const ch = takeStored(raw);
  if (canonicalText(progress) !== lastText) {
    saveProgress(true);
  }
  saveListeners.forEach(f => f(true));
  if (ch) {
    announceChange();
  }
});
export function startOver() {
  pullStored();
  const k = progress.set;
  const ep = progress.ep + 1;
  progress = blankProgress();
  progress.ep = ep;
  progress.set = k;
  forgetPlace();
  saveProgress();
} // counts as newer than everything before, on every device
export const countUp = (k, n) => {
  pullStored();
  progress.cnt[k] = (progress.cnt[k] || 0) + (n || 1);
};
