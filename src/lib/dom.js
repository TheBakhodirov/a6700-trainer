/* Small helpers for working with the page. */

export const $ = (s, e) => (e || document).querySelector(s);
export const $$ = (s, e) => [...(e || document).querySelectorAll(s)];
export const escapeHtml = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fromHtml = html => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const focusOn = e => {
  e.tabIndex = -1;
  e.focus({ preventScroll: true });
};
