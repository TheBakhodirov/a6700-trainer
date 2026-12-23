/* Backup codes and files. */

import { dayKey } from '../lib/dates.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { saveFile } from '../lib/files.js';
import { checkBadges } from './badges.js';
import { lessonsDone } from './lessons.js';
import { xpTotal } from './levels.js';
import { mergeProgress } from './merge.js';
import { progress, saveProgress, setProgress } from './store.js';
import { cleanPhoto, isPhoto, photoRoll, saveRoll, setPhotoRoll } from '../studio/album.js';

export const progressCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(progress))));
/* A backup is the saved state as base64 text. The file may also hold the photo roll as an extra field, which older versions ignore. */
const backupText = roll =>
  btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({}, progress, roll && photoRoll.length ? { roll: photoRoll } : {})))));
export function restoreBackup(t) {
  // adds a backup to what is here, throws when it is not one
  t = t.trim();
  const o = JSON.parse(t[0] === '{' ? t : decodeURIComponent(escape(atob(t.replace(/\s+/g, '')))));
  if (!o || o.v !== 1 || !o.les || typeof o.les !== 'object') {
    throw Error('not a backup');
  }
  o.ep = progress.ep;
  setProgress(mergeProgress(progress, o));
  if (o.set && typeof o.set === 'object') {
    progress.set = Object.assign({}, o.set, progress.set);
  }
  const have = new Set(photoRoll.map(x => x.i));
  const add = (Array.isArray(o.roll) ? o.roll : []).filter(x => isPhoto(x) && !have.has(x.i)).map(cleanPhoto);
  setPhotoRoll(photoRoll.concat(add).sort((a, b) => b.t - a.t));
  saveRoll();
  saveProgress();
  checkBadges();
  const nb = Object.keys(progress.brief).length;
  return `Restored. You now have ${lessonsDone()} finished ${lessonsDone() === 1 ? 'lesson' : 'lessons'}, ${nb} ${nb === 1 ? 'brief' : 'briefs'}, ${xpTotal()} XP and ${photoRoll.length} ${photoRoll.length === 1 ? 'photo' : 'photos'} in your album.`;
}
export function bindBackup(s) {
  // wires the save, open and copy buttons inside s. Messages go to .st
  const st = $('.st', s);
  const say = (ok, t) => {
    st.textContent = t;
    st.classList.toggle('bad', !ok);
  };
  const copy = async () => {
    const c = progressCode();
    try {
      await navigator.clipboard.writeText(c);
      say(1, 'Backup code copied. Paste it into a note or a message to yourself.');
    } catch (e) {
      let a = $('.cd', s);
      if (!a) {
        a = fromHtml('<label class="cd" style="margin-top:12px">Your backup code<textarea readonly></textarea></label>');
        st.after(a);
      }
      const t = $('textarea', a);
      t.value = c;
      t.focus();
      t.select();
      say(0, 'This browser did not allow copying. The code is selected below: copy it yourself.');
    }
  };
  $$('.sv', s).forEach(
    b =>
      (b.onclick = async () => {
        b.disabled = true;
        const r = $('.wr', s);
        const [ok, m] = await saveFile(`a6700-trainer-backup-${dayKey()}.txt`, backupText(!r || r.checked));
        b.disabled = false;
        say(ok, ok || /^Not saved/.test(m) ? m : m + ' Use “Copy backup code” instead.');
      })
  );
  $$('.cp', s).forEach(b => (b.onclick = copy));
  return say;
}
