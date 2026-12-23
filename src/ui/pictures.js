/* Thumbnails, and what to show when a picture did not load. */

import { THUMBS } from '#assets';
import { Sim } from '../engine/index.js';
import { escapeHtml, fromHtml } from '../lib/dom.js';

export const thumbnail = s =>
  THUMBS[s]
    ? `<img src="${THUMBS[s]}" alt="${Sim.scenes[s] ? escapeHtml(Sim.scenes[s].name) : ''}" loading="lazy">`
    : '<div class="nopic"></div>';
export const pictureFailed = e => () => {
  if (e.isConnected) {
    e.append(fromHtml('<p style="margin:0">The pictures did not load. Check your connection and reopen this page.</p>'));
  }
};
