/* Giving points. */

import { dayKey } from '../lib/dates.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { checkBadges } from './badges.js';
import { level } from './levels.js';
import { DEVICE_ID } from './storage.js';
import { progress, pullStored, saveProgress } from './store.js';

export function gainXp(n, why, quiet) {
  pullStored();
  const l0 = level().i;
  const k = DEVICE_ID + ':' + dayKey();
  progress.xp[k] = (progress.xp[k] || 0) + n;
  progress.act[dayKey()] = (progress.act[dayKey()] || 0) + n;
  const l = level();
  saveProgress();
  checkBadges();
  if (!quiet || l.i > l0) {
    toast(l.i > l0 ? `Level ${l.i}: ${l.n}` : `+${n} XP${why ? ', ' + why : ''}`);
  }
  if (l.i > l0) {
    playSound('win');
  }
}
