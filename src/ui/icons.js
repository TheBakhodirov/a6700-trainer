/* Icons, drawn for a 24 × 24 grid. */

export const ICONS = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7.5.6-5.7 4.9 1.800 7.300L12 17.800 5.400 21.800l1.800-7.300L1.500 9.600 9 9z"/></svg>',
  find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>',
  me: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6M12 20V10M19 20V4"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 9 2c0 3.300-2 6.800-9 11.800z"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  small: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  shut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
export const stars = n =>
  `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => ICONS.star.replace('<svg', `<svg class="${i <= n ? 'y' : ''}"`)).join('')}</span>`;
