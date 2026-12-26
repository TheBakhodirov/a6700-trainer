/* Milestones. */

import { BRIEFS } from '../content/briefs.js';
import { LENS_MISSIONS } from '../content/lens-missions.js';
import { LESSONS } from '../content/lessons/index.js';
import { MENU_QUESTS } from '../content/menus.js';
import { REAL_MISSIONS } from '../content/missions.js';
import { FIRST_HOUR, SETUP_STEPS } from '../content/setup.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { streak } from './levels.js';
import { progress, saveProgress } from './store.js';

export const BADGES = [
  ['first', 'First frame', 'Take your first photo', () => progress.cnt.shot >= 1],
  ['lens5', 'Warming up', 'Finish 5 lessons', () => Object.keys(progress.les).length >= 5],
  ['lens20', 'Halfway there', 'Finish 20 lessons', () => Object.keys(progress.les).length >= 20],
  ['all', 'Course complete', 'Finish every lesson', () => LESSONS.every(l => progress.les[l.id])],
  ['job', 'In print', 'Deliver all five photos of the final job', () => progress.best.job >= 5],
  ['three', 'Clean shot', 'Score three stars for a photo', () => progress.cnt.three >= 1],
  ['three10', 'Reliable eye', 'Score three stars 10 times', () => progress.cnt.three >= 10],
  ['man', 'Fully manual', 'Three stars in M with ISO set by hand', () => progress.cnt.manual >= 1],
  ['brief5', 'On assignment', 'Finish 5 briefs', () => Object.keys(progress.brief).length >= 5],
  ['brief', 'Staff photographer', 'Finish every brief', () => BRIEFS.every(b => progress.brief[b.id])],
  ['st3', 'Three in a row', 'Practise 3 days running', () => streak() >= 3],
  ['st7', 'One full week', 'Practise 7 days running', () => streak() >= 7],
  ['st30', 'A month of light', 'Practise 30 days running', () => streak() >= 30],
  ['ph5', 'Out the door', 'Finish 5 phone missions', () => Object.keys(progress.mis).filter(k => progress.mis[k].d).length >= 5],
  ['ph20', 'Always shooting', 'Finish 20 phone missions', () => Object.keys(progress.mis).filter(k => progress.mis[k].d).length >= 20],
  ['btn', 'Eyes-free', 'Score 15 in Button hunt', () => progress.best.buttons >= 15],
  ['fox', 'Bird tracker', 'Keep 60% of frames in Gull chase', () => progress.best.fox >= 60],
  ['menu', 'Menu diver', 'Finish every menu quest', () => (progress.best.quests || 0) >= MENU_QUESTS.length],
  [
    'set',
    'Day-one ready',
    'Tick the whole setup checklist',
    () => SETUP_STEPS.every((x, i) => progress.chk['set' + i] && progress.chk['set' + i].v)
  ],
  ['glass', 'Lens reader', 'Finish all ten lens missions', () => LENS_MISSIONS.every((x, i) => progress.chk['lj' + i])],
  [
    'hour1',
    'First hour',
    'Finish the first hour with your a6700',
    () => FIRST_HOUR.length > 0 && FIRST_HOUR.every((x, i) => progress.chk['first' + i] && progress.chk['first' + i].v)
  ],
  [
    'real5',
    'In real hands',
    'Finish 5 assignments with your a6700',
    () => REAL_MISSIONS.filter(x => progress.real[x.id] && progress.real[x.id].d).length >= 5
  ],
  [
    'realall',
    'a6700 photographer',
    'Finish every assignment with your a6700',
    () => REAL_MISSIONS.length > 0 && REAL_MISSIONS.every(x => progress.real[x.id] && progress.real[x.id].d)
  ]
];
export function checkBadges() {
  const got = BADGES.filter(([id, , , f]) => {
    if (progress.bdg[id]) {
      return false;
    }
    try {
      return f();
    } catch (e) {
      return false;
    }
  });
  if (!got.length) {
    return;
  }
  got.forEach(x => (progress.bdg[x[0]] = Date.now()));
  saveProgress();
  setTimeout(() => {
    got.forEach(x => toast('Badge earned: ' + x[1]));
    playSound('win');
  }, 1500);
}
