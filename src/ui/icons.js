/* Icons, drawn for a 24 × 24 grid. */

export const ICONS = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7.5.6-5.7 4.9 1.800 7.300L12 17.800 5.400 21.800l1.800-7.300L1.500 9.600 9 9z"/></svg>',
  find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>',
  me: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6M12 20V10M19 20V4"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 9 2c0 3.300-2 6.800-9 11.800z"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  small: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  sound:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>',
  silent:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>',
  shut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
/* What the viewfinder shows for a metering mode, in the manner of the camera: the frame, and which part of it counts. */
const meterIcon = part => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="1.5"/>${part}</svg>`;
export const METER_ICONS = {
  center: meterIcon('<circle cx="12" cy="12" r="4"/><path stroke-width="4.5" d="M12 12h.01"/>'),
  spot: meterIcon('<path stroke-width="4.5" d="M12 12h.01"/>'),
  average: meterIcon('<rect x="6" y="8.5" width="12" height="7"/>'),
  highlight: meterIcon('<path stroke-width="4.5" d="M9.5 12h.01"/><path d="M15.5 8v4M13.800 9l3.400 2M17.200 9l-3.400 2"/>')
};
/* The same for the drive mode: a stack of photos with H or L, and for a bracket one with plus and minus. Single has no icon, because nothing is unusual then. */
const stackIcon = part =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8V4.5h15v10.5H18"/><rect x="2.5" y="8" width="15.5" height="11.5" rx="1"/>${part}</svg>`;
const bracketIcon = stackIcon('<path d="M5 13.8h4M7 11.8v4M11.5 13.8h4"/>');
export const DRIVE_ICONS = {
  hi: stackIcon('<path d="M8 11v5.5M12.5 11v5.5M8 13.8h4.5"/>'),
  lo: stackIcon('<path d="M8.5 11v5.5h4"/>'),
  bracket1: bracketIcon,
  bracket2: bracketIcon,
  bracket5: bracketIcon
};
export const stars = n =>
  `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => ICONS.star.replace('<svg', `<svg class="${i <= n ? 'y' : ''}"`)).join('')}</span>`;
