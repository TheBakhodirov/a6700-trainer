/* The parts that every page is made of. */

import { $, fromHtml } from '../lib/dom.js';

/* Pages and the lesson player. */
export const main = $('#main');
export let cleanups = [];
export function setCleanups(value) {
  return (cleanups = value);
}
export const section = (cls, html) => {
  const s = fromHtml(`<section class="band ${cls || ''}">${html}</section>`);
  main.append(s);
  return s;
};
export const subnav = (name, L, cur) =>
  `<nav class="tabs" aria-label="${name}">${L.map(t => `<a href="#${t[0]}"${t[0] === cur ? ' aria-current="page"' : ''}>${t[1]}</a>`).join('')}</nav>`;
export let skipAddress = null; // the day this page was drawn, and an address change that needs no redraw
export function setSkipAddress(value) {
  return (skipAddress = value);
}
export const setTitle = t => {
  document.title = t + ' | a6700 trainer';
};
export function setAddress(n) {
  if (location.hash === '#' + n) {
    return;
  }
  skipAddress = '#' + n;
  location.replace('#' + n);
  const H = $('h1', main);
  if (H) {
    setTitle(H.textContent);
  }
} // replaces the history entry, so Back still works as expected
