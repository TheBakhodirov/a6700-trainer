/* The top of every page in the a6700 section. */

import { progress } from '../progress/store.js';
import { section, subnav } from '../ui/section.js';

export const cameraTabs = () => {
  const T = [
    ['body', 'Body'],
    ['menu', 'Menu quests'],
    ['setup', 'Setup day'],
    ['recall', 'Dial 1, 2, 3'],
    ['specs', 'Specs in plain words'],
    ['lenses', 'Lens Lab']
  ];
  T.splice(progress.set.own ? 0 : 1, 0, ['first', 'First hour']);
  return T;
};
export const cameraHead = sub =>
  section(
    'pg camhd' + (sub === 'lenses' ? ' lbh' : ''),
    `<h1>The camera</h1>${sub === 'lenses' ? '' : '<p>Learn the a6700 before it is in your hands. Layout and menu names follow Sony’s own Help Guide.</p>'}${subnav(
      'Camera pages',
      cameraTabs().map(t => ['a6700-' + t[0], t[1]]),
      'a6700-' + sub
    )}`
  );
