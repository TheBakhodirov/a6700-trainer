/* The top of every Lens Lab page. */

import { cameraHead } from '../body/camera-head.js';
import { section, subnav } from '../ui/section.js';

const LAB_TABS = [
  ['a6700-lenses', 'Try a lens'],
  ['compare', 'Compare two'],
  ['lab-bag', 'Pack my bag'],
  ['lab-first', 'Which lens first?'],
  ['lab-jobs', 'Lens missions'],
  ['lab-guess', 'Guess the lens']
];
export const labHead = (cur, t, d, quiet) => {
  cameraHead('lenses');
  return section(
    'labh',
    `${subnav('Lens Lab', LAB_TABS, cur).replace('<nav class="tabs"', '<nav class="tabs chips"')}<h2${quiet ? ' class="vh"' : ''}>${t}</h2>${quiet ? '' : `<p class="soft">${d.replace(/(\d) (m|cm|mm)\b/g, '$1\u00a0$2')}</p>`}`
  );
};
export const labNote = () =>
  section(
    'wash',
    '<h2 class="h3">What is real here, and what is not</h2><p>The view, the widest aperture, the blur, the closest focus, the size and the weight follow each maker’s own numbers. How well a stabilizer works is a typical value. Sharpness, focus speed, flare, build quality and prices are not simulated, so read a review and check today’s price before you buy.</p>'
  );
