/* The places of the Lens Lab. */

import { ringMarksOf } from '../content/lenses.js';
import { WALK } from '../content/scenes.js';
import { $$, fromHtml } from '../lib/dom.js';
import { toast } from '../lib/toast.js';

/* The walk: the statue always fills the same part of the photo, because you step back as you zoom in. Each step has its own picture. */
export const walkStep = f => WALK.reduce((a, w, i) => (Math.abs(Math.log(w / f)) < Math.abs(Math.log(WALK[a] / f)) ? i : a), 0);
const walkLengths = l => [
  ...new Set(WALK.map(w => Math.max(l.f[0], Math.min(l.f[1], w))).filter(f => Math.abs(Math.log(f / WALK[walkStep(f)])) < 0.29))
];
export const PLACES = {
  lookout: {
    t: 'Lookout',
    d: 'A wide valley. An owl sits on a post 22 m away, a raven at 28 m.',
    ring: l => ringMarksOf(l),
    scene: () => 'lookout',
    no: ''
  },
  lounge: {
    t: 'Evening room',
    d: 'Ella sits 2 m away under warm lamps. There is little light.',
    ring: l => ringMarksOf(l, 10, 135),
    scene: () => 'lounge',
    no: 'too long for a room'
  },
  walk: {
    t: 'Portrait walk',
    d: 'The statue stays the same size, because you step back as you zoom in. Watch the background.',
    ring: walkLengths,
    scene: f => 'walk' + walkStep(f),
    no: 'too wide for this portrait'
  },
  close: { t: 'Close-up', d: 'Each lens is as near to the watch as it can focus.', ring: l => ringMarksOf(l), scene: () => 'close', no: '' }
};
export const fitsPlace = (l, p) => PLACES[p].ring(l).length > 0;
export const placeTabs = (host, cur, can, on) => {
  const t = fromHtml('<div class="tabs pls" role="group" aria-label="Places"></div>');
  const sync = () =>
    $$('button', t).forEach(b => {
      const k = b.dataset.p;
      const y = can(k);
      b.setAttribute('aria-pressed', k === cur());
      b.setAttribute('aria-disabled', !y);
      b.classList.toggle('dim', !y);
    });
  for (const k in PLACES) {
    const b = fromHtml(`<button type="button" data-p="${k}">${PLACES[k].t}</button>`);
    b.onclick = () => {
      if (!can(k)) {
        toast(`${PLACES[k].t}: ${PLACES[k].no}`);
        return;
      }
      on(k);
      sync();
    };
    t.append(b);
  }
  host.append(t);
  sync();
  return { sync };
};
