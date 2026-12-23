/* Inside Claude only: keeps progress in step between devices. Elsewhere it does nothing. */

import { dayKey } from '../lib/dates.js';
import { mergeProgress } from './merge.js';
import { blankProgress, cleanProgress, packProgress } from './record.js';
import { announceChange, forgetPlace, progress, pullStored, saveProgress, setProgress, whenSaved } from './store.js';

export let cloudDoc = null;
let cloudTimer = 0;
export let cloudState = 'This device only';
let cloudBusy = false;
let remoteText = '';
let sentText = '';
let echoes = 0;
let failures = 0;
const pushLater = ms => {
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(pushToCloud, ms);
};
export const pushNow = () => {
  if (cloudDoc) {
    clearTimeout(cloudTimer);
    pushToCloud();
  }
}; // the page is about to be hidden
whenSaved(quiet => {
  if (cloudDoc && !quiet) {
    echoes = 0;
    pushLater(2500);
  }
});
async function pushToCloud() {
  if (!cloudDoc) {
    return;
  }
  if (cloudBusy) {
    return pushLater(1500);
  }
  const d = packProgress(progress);
  if (d === remoteText) {
    return;
  }
  cloudBusy = true;
  sentText = d;
  try {
    await cloudDoc.set({ data: d, at: Date.now() });
    remoteText = d;
    failures = 0;
    cloudState = 'Synced to your Claude account';
  } catch (e) {
    cloudState = 'Sync is paused. Progress is safe on this device.';
    pushLater(Math.min(6e5, 3e4 * Math.pow(2, failures++)));
  }
  cloudBusy = false;
}
export async function startSync() {
  try {
    if (!window.claude || !window.claude.use) {
      return;
    }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) {
      return;
    }
    const id = await user.id();
    if (!id) {
      return;
    }
    const doc = db.doc('data/users/' + id + '/progress');
    doc.onSnapshot(
      sn => {
        // nothing is written until the server itself has answered
        if (sn.metadata && sn.metadata.fromCache) {
          return;
        }
        cloudDoc = doc;
        cloudState = 'Synced to your Claude account';
        let r = null;
        let d = '';
        if (sn.exists) {
          try {
            d = sn.data().data;
            r = JSON.parse(d);
          } catch (e) {
            r = null;
          }
        }
        if (d && d === sentText) {
          remoteText = d;
          return;
        }
        pullStored();
        const before = packProgress(progress);
        const ep = progress.ep;
        const mine = progress.chk.day;
        let all = progress;
        if (r) {
          remoteText = d;
          all = mergeProgress(progress, r);
          setProgress(cleanProgress(all));
          if (progress.ep > ep) {
            forgetPlace();
          } else if (mine && mine.d === dayKey() && progress.chk.day.d !== mine.d) {
            progress.chk.day = mine;
          }
        } // another device may already be in tomorrow
        saveProgress(true);
        if (packProgress(all) !== remoteText && echoes < 8 && (r || before !== packProgress(blankProgress()))) {
          pushLater(2500 * Math.pow(2, echoes++));
        }
        if (before !== packProgress(progress)) {
          announceChange();
        }
      },
      () => {
        cloudState = cloudDoc ? 'Sync is paused. Progress is safe on this device.' : 'This device only';
      }
    );
  } catch (e) {
    cloudState = 'This device only';
  }
}
