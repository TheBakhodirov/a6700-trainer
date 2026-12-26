/* Progress, backup and settings. */

import { BRIEFS } from '../content/briefs.js';
import { LESSONS } from '../content/lessons/index.js';
import { PHONE_MISSIONS, REAL_MISSIONS } from '../content/missions.js';
import { REPAIR_FAULTS } from '../content/repairs.js';
import { $ } from '../lib/dom.js';
import { saveFile } from '../lib/files.js';
import { reducedMotion } from '../lib/motion.js';
import { buildOfflineCopy } from '../lib/offline-copy.js';
import { OFFLINE_NAME, inClaude, isOfflineCopy } from '../lib/platform.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { bindBackup, restoreBackup } from '../progress/backup.js';
import { BADGES } from '../progress/badges.js';
import { lessonById, lessonsDone } from '../progress/lessons.js';
import { level, streak } from '../progress/levels.js';
import { repairState } from '../progress/repairs.js';
import { progress, saveProgress, startOver } from '../progress/store.js';
import { cloudState } from '../progress/sync.js';
import { photoRoll } from '../studio/album.js';
import {
  BACKGROUNDS,
  backgroundChoice,
  backgroundVolume,
  chooseBackground,
  playBackground,
  setBackgroundVolume,
  stopBackground
} from '../sound/background.js';
import { ownCameraSwitch, slider } from '../ui/controls.js';
import { cleanups, main, section } from '../ui/section.js';
import { cannotSave, saveNote } from '../ui/status.js';

let draftCode = '';
let flashMessage = null; // typed backup code and the last result survive a redraw
/* How to keep the trainer and your progress. It depends on where the page runs: as a website, inside Claude, or as the one-file offline copy. */
const KEEP_NOTES = {
  web: `<div class="keep"><h2>Use it anywhere</h2><p>The trainer needs no account. After your first visit it also works without internet.</p><ol><li><b>Put it on your phone</b>Open the menu of your browser and choose “Add to Home Screen” or “Install app”. The trainer then opens like any other app.</li><li><b>Take your progress with you</b>Your progress stays in the browser where you made it. To move it, press “Save backup file” below, send the file to your other device and open it there on this page.</li><li><b>Keep a copy of everything</b>The offline copy is one file with the whole trainer inside. Double-click it on a computer and it opens in your browser.<span class="row"><a class="btn s dl" href="${OFFLINE_NAME}" download>Download the offline copy</a></span></li></ol></div>`,
  claude: `<div class="keep"><h2>Keep this after your subscription</h2><p>This page runs on claude.ai. The offline copy is one file with the whole trainer inside: lessons, Studio, games and guides. It needs no account and no internet.</p><ol><li><b>Get the offline copy</b>One file of a few megabytes, called ${OFFLINE_NAME}.<span class="row"><button class="btn s of" type="button">Save the offline copy</button></span><span class="os" role="status"></span></li><li><b>Save a backup of your progress</b>Press “Save backup file” below. Do it again shortly before your subscription ends, so the backup is fresh.</li><li><b>Open the offline copy on a computer</b>Put both files on a computer and double-click ${OFFLINE_NAME}. It opens in Chrome, Edge, Firefox or Safari. Many phones only preview a file like this, so use a computer.</li><li><b>Restore your progress there</b>In the offline copy, open Progress, press “Open backup file” and choose your backup file.</li></ol><p class="sm soft">Asking Claude and syncing between devices do not work in the offline copy. Everything else does.</p></div>`,
  offline: `<div class="keep"><h2>This is your offline copy</h2><p>It needs no account and no internet. Your progress is kept in this browser, on this computer.</p><ol><li><b>Bring your progress here</b>On the claude.ai page, open Progress and press “Save backup file”. Then press “Open backup file” below and choose that file.</li><li><b>Save a backup now and then</b>Clearing your browser data also clears your progress. A backup file brings it back.</li><li><b>Keep this file safe</b>Copy ${OFFLINE_NAME} to a second place, such as a backup drive. Some browsers start fresh when the file is moved or renamed, so save a backup first.</li></ol><p class="sm soft">Need this file again? You saved it from the Progress page on claude.ai, or Claude sent it to you in the chat.</p></div>`
};
export function progressPage(redraw) {
  const l = level();
  const md = PHONE_MISSIONS.filter(m => progress.mis[m[0]] && progress.mis[m[0]].d).length;
  const rd = REAL_MISSIONS.filter(m => progress.real[m.id] && progress.real[m.id].d).length;
  const top = section(
    'pg',
    `<h1>Level ${l.i}, ${l.n}</h1><p>${l.x} XP${l.next ? `, ${l.next[1] - l.x} more to ${l.next[0]}` : ''}</p><div class="bar" style="max-width:560px;margin-inline:0"><i style="width:${l.p * 100}%"></i></div><p style="margin:20px 0 0"><button class="btn q s" type="button">${isOfflineCopy ? 'Backup and restore' : inClaude ? 'Backup and offline copy' : 'Backup and other devices'}</button></p>`
  );
  saveNote();
  section(
    '',
    `<h2 class="vh">Totals</h2><div class="tot">${[
      [lessonsDone() + ' of ' + LESSONS.length, 'lessons'],
      [BRIEFS.filter(b => progress.brief[b.id]).length + ' of ' + BRIEFS.length, 'briefs'],
      [md + ' of ' + PHONE_MISSIONS.length, 'phone missions']
    ]
      .concat(REAL_MISSIONS.length && (progress.set.own || rd) ? [[rd + ' of ' + REAL_MISSIONS.length, 'real assignments']] : [], [
        [progress.cnt.shot || 0, 'photos taken here'],
        [streak(), 'day streak']
      ])
      .map(x => `<div><p class="big">${x[0]}</p><p class="soft">${x[1]}</p></div>`)
      .join('')}</div>`
  );
  if (Object.keys(REPAIR_FAULTS).some(f => progress.rep[f])) {
    section(
      '',
      `<h2>Photos you repaired</h2><p class="soft">Each daily review ends with a photo that went wrong. The fault you know least comes back first.</p><div class="rows" style="max-width:900px;margin-inline:0">${Object.entries(
        REPAIR_FAULTS
      )
        .map(
          ([f, x]) =>
            `<a href="#lesson-${x.l}"><span><b>${x.t}</b><small>Lesson: ${lessonById(x.l).t}</small></span><span class="e">${repairState(f)}</span></a>`
        )
        .join('')}</div>`
    );
  }
  const got = BADGES.filter(b => progress.bdg[b[0]]).length;
  section(
    '',
    `<h2>Milestones</h2><p class="soft">${got} of ${BADGES.length} reached.</p><div class="bdgs">${BADGES.slice()
      .sort((a, b) => !progress.bdg[a[0]] - !progress.bdg[b[0]])
      .map(
        b =>
          `<div class="bdg ${progress.bdg[b[0]] ? '' : 'o'}"><svg viewBox="0 0 24 24" aria-hidden="true">${progress.bdg[b[0]] ? '<path d="M4 13l5 5L20 6"/>' : '<circle cx="12" cy="12" r="8"/>'}</svg><div><b>${b[1]}</b><div class="sm soft">${b[2]}${progress.bdg[b[0]] ? '. Reached.' : ''}</div></div></div>`
      )
      .join('')}</div>`
  );
  const kp = section('', KEEP_NOTES[isOfflineCopy ? 'offline' : inClaude ? 'claude' : 'web']);
  const s = section(
    'wash bk',
    `<h2>Backup and restore</h2><p>${cannotSave() ? 'This browser is not keeping your progress.' : `Your progress is saved in this browser.${inClaude ? ' <span class="cs"></span>' : ''}`} A backup holds your lessons, quiz timing, XP, streak, badges, briefs, repairs, missions and notes, game records, checklists and settings, but not the photos in your assignments. Restoring adds to what is here. It never deletes.</p><div class="row"><button class="btn sv" type="button">Save backup file</button><label class="btn q fl">Open backup file<input type="file" class="bf" accept=".txt,.json,text/plain,application/json"></label><button class="btn q cp" type="button">Copy backup code</button></div><label class="row ckl"><input type="checkbox" class="wr" checked> Put my album in the file too (${photoRoll.length || 'your'} Studio photos, small size)</label><p class="st" role="status"></p><details class="pst"><summary>Restore from a copied code</summary><label>Backup code<textarea class="ta" placeholder="Paste your code here"></textarea></label><button class="btn q s rs" type="button">Restore from this code</button><p class="sm">The code leaves out the album, which is too large to copy.</p></details>`
  );
  const say = bindBackup(s);
  const ta = $('.ta', s);
  $('button', top).onclick = () => kp.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  ta.value = draftCode;
  if (draftCode) {
    $('.pst', s).open = true;
  }
  ta.oninput = () => (draftCode = ta.value);
  if (flashMessage) {
    say(...flashMessage);
    flashMessage = null;
  }
  const back = (t, bad) => {
    try {
      flashMessage = [1, restoreBackup(t)];
      draftCode = '';
      playSound('yes');
      redraw();
      $('.bk .st', main).scrollIntoView({ block: 'center' });
    } catch (e) {
      say(0, bad);
    }
  };
  $('.rs', s).onclick = () =>
    ta.value.trim()
      ? back(ta.value, 'That code is not complete. Copy all of it and paste it again.')
      : say(0, 'Paste your backup code first.');
  $('.bf', s).onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) {
      return;
    }
    const no = `“${f.name}” is not a trainer backup, or it is damaged. Choose the file called a6700-trainer-backup.`;
    if (f.size > 3e7) {
      return say(0, no);
    }
    let t;
    try {
      t = await f.text();
    } catch (x) {
      return say(0, 'That file could not be read. Try again.');
    }
    back(t, no);
  };
  const cs = $('.cs', s);
  const pc = () => {
    cs.textContent = cloudState.replace(/\.?$/, '.');
  };
  if (cs) {
    pc();
    const q = setInterval(pc, 1500);
    cleanups.push(() => clearInterval(q));
  }
  const of = $('.of', kp);
  const os = $('.os', kp);
  if (of) {
    of.onclick = async () => {
      const tell = (ok, t) => {
        os.textContent = t;
        os.classList.toggle('bad', !ok);
      };
      const ask1 = ' Ask Claude in the chat for a fresh ' + OFFLINE_NAME + ', and save the file it sends you.';
      of.disabled = true;
      let t = '';
      let on = true;
      try {
        tell(1, 'Collecting the files…');
        t = await buildOfflineCopy((a, b) => on && tell(1, `Collecting file ${a} of ${b}…`));
      } catch (e) {
        on = false;
        console.error(e);
        tell(0, 'The page could not collect its own files here.' + ask1);
      }
      if (t) {
        tell(1, `Ready: ${(t.length / 1048576).toFixed(1)} MB. Waiting for you to confirm…`);
        const [ok, m] = await saveFile(OFFLINE_NAME, t, 'text/html');
        tell(ok, ok ? m + ' Now save a backup too.' : m + (/^Not saved|^Another/.test(m) ? '' : ask1));
      }
      of.disabled = false;
    };
  }
  // settings and start over
  const z = section(
    '',
    `<h2>Settings</h2><div class="row"><label class="row ckl"><input type="checkbox" class="sn" ${progress.set.snd ? 'checked' : ''}> Clicks and signals</label><span class="o"></span></div><div class="row bgs"><label>Music and sounds in the Studio <select>${BACKGROUNDS.map(([k, n]) => `<option value="${k}"${k === backgroundChoice() ? ' selected' : ''}>${n}</option>`).join('')}</select></label><span class="v"></span></div><p class="sm soft">The music is made by the trainer itself while it plays, so it is never quite the same twice. Lessons stay quiet, because music makes reading harder.</p><h2 class="h3" style="margin-top:28px">Start over</h2><p>Erases your progress and begins again from the first lesson.</p><button class="btn q s wipe" type="button" aria-expanded="false">Start over</button><div class="card wp" hidden><h3>Erase everything?</h3><p>This removes your lessons, XP, streak, badges, briefs, missions, notes, game records, checklists, album and the photos in your assignments. ${inClaude ? 'It also clears every other device that is synced to your Claude account. ' : ''}It cannot be undone, except by restoring a backup.</p><div class="row"><button class="btn sv" type="button">Save a backup first</button><button class="btn q er" type="button">Erase everything</button><button class="btn q no" type="button">Keep my progress</button></div><p class="st" role="status"></p></div>`
  );
  const wp = $('.wp', z);
  const wb = $('.wipe', z);
  const flip = on => {
    wp.hidden = !on;
    wb.hidden = on;
    wb.setAttribute('aria-expanded', on);
    (on ? $('.sv', wp) : wb).focus();
  };
  ownCameraSwitch($('.o', z));
  $('.sn', z).onchange = e => {
    progress.set.snd = e.target.checked ? 1 : 0;
    saveProgress(true);
    playSound('yes');
  };
  const vol = slider('How loud', 10, 100, backgroundVolume(), (n, out) => {
    out.textContent = n + ' %';
    if (n !== backgroundVolume()) {
      progress.set.vol = n;
      saveProgress(true);
      setBackgroundVolume();
    }
  });
  vol.go();
  $('.v', z).replaceWith(vol);
  /* What you choose here is heard for a few seconds, or one would have to go to the Studio to find out. */
  let trial = 0;
  const hearIt = () => {
    clearTimeout(trial);
    playBackground('stars');
    trial = setTimeout(stopBackground, 9000);
  };
  cleanups.push(() => {
    clearTimeout(trial);
    stopBackground();
  });
  $('.bgs select', z).onchange = e => {
    chooseBackground(e.target.value);
    hearIt();
  };
  $('input', vol).onchange = hearIt;
  bindBackup(wp);
  wb.onclick = () => flip(true);
  $('.no', z).onclick = () => flip(false);
  $('.er', z).onclick = () => {
    startOver();
    draftCode = '';
    location.hash = 'today';
    toast('Fresh start');
  };
  return 'Progress';
}
