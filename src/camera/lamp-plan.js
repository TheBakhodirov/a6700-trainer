/* The table seen from above, with eight places for the lamp around it. Each place is a button, so it works with a finger and with the keyboard. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';

/* The places in the order of Sim.lampPlaces, from the front round to the right. Each fills one ninth of the plan, and the table has the middle. */
const PLACES = [
  [1, 2],
  [2, 2],
  [2, 1],
  [2, 0],
  [1, 0],
  [0, 0],
  [0, 1],
  [0, 2]
];
const middle = place => PLACES[place].map(n => (100 * (2 * n + 1)) / 6);
/* A point on the way from the middle of the table to a place: part 1 is the place itself, side moves it across. */
const toward = (place, part, side = 0) => {
  const [x, y] = middle(place).map(n => (n - 50) * part);
  const long = Math.hypot(x, y);
  return `${(50 + x + (side * y) / long).toFixed(1)} ${(50 + y - (side * x) / long).toFixed(1)}`;
};

/* get() returns the settings of the camera, set(place) is called with the new place. */
export function lampPlan(get, set) {
  const buttons = Sim.lampPlaces
    .map((name, i) => {
      const [x, y] = PLACES[i];
      return `<button type="button" data-f="lamp ${i}" aria-label="Lamp: ${name.toLowerCase()}" style="grid-area:${y + 1}/${x + 1}"><i></i></button>`;
    })
    .join('');
  const el = fromHtml(
    `<div class="lamps"><div class="plan" role="group" aria-label="Where the lamp stands, seen from above"><svg viewBox="0 0 100 100" aria-hidden="true"><rect class="way" x="16.7" y="16.7" width="66.6" height="66.6" rx="9"/><path class="beam"/><rect x="38" y="47" width="17" height="10" rx="2"/><circle cx="60" cy="50" r="4"/><circle cx="54" cy="39" r="5"/><path class="card"/><path class="me" d="M43 73h14v-7h-4v-3h-6v3h-4z"/></svg>${buttons}</div></div>`
  );
  const places = $$('.plan button', el);
  places.forEach((b, i) => (b.onclick = () => set(i)));
  el.sync = () => {
    const { lamp, soft, card } = get();
    const on = lamp !== Sim.lampOff;
    places.forEach((b, i) => b.setAttribute('aria-pressed', i === lamp));
    el.classList.toggle('soft', !!soft);
    $('.beam', el).setAttribute('d', on ? `M${toward(lamp, 1)}L${toward(lamp, 0.2, 15)}L${toward(lamp, 0.2, -15)}z` : 'M0 0');
    const back = (lamp + places.length / 2) % places.length;
    $('.card', el).setAttribute('d', on && card ? `M${toward(back, 0.64, 11)}L${toward(back, 0.64, -11)}` : 'M0 0');
  };
  return el;
}
