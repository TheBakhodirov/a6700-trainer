/* The five places in the header. */

import { $ } from '../lib/dom.js';

const NAV_ITEMS = [
  ['today', 'Today', '<rect x="3" y="5" width="18" height="14"/><path d="M3 16l5-5 4 4 3-3 6 5"/>'],
  ['learn', 'Learn', '<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v13"/>'],
  ['studio', 'Studio', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.500"/>'],
  ['a6700', 'Camera', '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>'],
  ['practice', 'Practice', '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2.500"/>']
];
$('#nav').innerHTML = NAV_ITEMS.map(
  n => `<a href="#${n[0]}" data-n="${n[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}</a>`
).join('');
