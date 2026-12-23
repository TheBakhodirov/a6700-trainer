/* Finds the right Lens Lab page. */

import { firstLensPage } from './first-lens.js';
import { guessPage } from './guess.js';
import { lensMissionsPage } from './missions.js';
import { bagPage } from './pack-bag.js';
import { lensPage } from './try-a-lens.js';

export const labPage = id => {
  const [a, ...r] = (id || '').split('-');
  return a === 'bag'
    ? bagPage()
    : a === 'first'
      ? firstLensPage()
      : a === 'jobs'
        ? lensMissionsPage(r[0])
        : a === 'guess'
          ? guessPage()
          : lensPage('');
};
