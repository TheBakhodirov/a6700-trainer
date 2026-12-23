/* The corner of the header: streak, search and level. */

import { $ } from '../lib/dom.js';
import { bindBackup } from '../progress/backup.js';
import { level } from '../progress/levels.js';
import { canSave } from '../progress/storage.js';
import { whenSaved } from '../progress/store.js';
import { cloudDoc } from '../progress/sync.js';
import { ICONS } from './icons.js';
import { section } from './section.js';

export function drawStatus() {
  const e = $('#stat');
  if (!e) {
    return;
  }
  const n = location.hash.slice(1).split('-')[0];
  e.innerHTML = `<a href="#pocket" aria-label="Pocket guide and search" title="Pocket guide and search"${n === 'pocket' ? ' aria-current="page"' : ''}>${ICONS.find}</a><a href="#progress" aria-label="Your progress" title="Your progress"${n === 'progress' ? ' aria-current="page"' : ''}>${ICONS.me}</a>`;
}
// one message at a time; when more are waiting each one gets a shorter turn
whenSaved(() => drawStatus());
export const levelBar = () => {
  const l = level();
  return `<div class="lv"><div class="row sp" style="margin-bottom:7px"><b>Level ${l.i}, ${l.n}</b><span class="soft">${l.next ? `${l.next[1] - l.x} XP to ${l.next[0]}` : l.x + ' XP'}</span></div><div class="bar"><i style="width:${l.p * 100}%"></i></div></div>`;
};
export const cannotSave = () => !canSave;
export function saveNote() {
  // shown when the browser refuses to store anything
  if (!cannotSave()) {
    return;
  }
  const on = !!cloudDoc;
  const s = section(
    'wash',
    `<div role="alert"><h2>This browser is not keeping your progress</h2><p>${on ? 'Your Claude account still has it, so you lose nothing while you are online. This browser itself stores nothing.' : 'What you do now is lost when you close this page.'} The usual reasons are a private window, blocked site data or full storage. Open the trainer in a normal window, or save a backup before you leave.</p></div><div class="row"><button class="btn sv" type="button">Save backup file</button><button class="btn q cp" type="button">Copy backup code</button></div><p class="st" role="status"></p>`
  );
  bindBackup(s);
}
