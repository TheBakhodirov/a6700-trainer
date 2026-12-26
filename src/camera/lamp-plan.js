/* The table seen from above, with eight places for the lamp around it. Each place is a button, so it works with a finger and with the keyboard.
   In a product studio there are two lamps and a backdrop. One of them is chosen, and the plan shows the others with it. */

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
const beam = place => (place === Sim.lampOff ? '' : `M${toward(place, 1)}L${toward(place, 0.2, 15)}L${toward(place, 0.2, -15)}z`);
const BREAKFAST = '<rect x="38" y="47" width="17" height="10" rx="2"/><circle cx="60" cy="50" r="4"/><circle cx="54" cy="39" r="5"/>';
const PRODUCT = '<path class="wall" d="M4 3h92"/><rect x="41" y="44" width="18" height="11" rx="2"/>';

/* get() returns the settings of the camera, set(place) is called with the new place. which() is the light that is chosen in a product studio: lamp, lamp2 or back. */
export function lampPlan(get, set, which = () => 'lamp') {
  const studio = Sim.isStudio(get());
  const buttons = Sim.lampPlaces
    .map((name, i) => {
      const [x, y] = PLACES[i];
      return `<button type="button" data-f="lamp ${i}" style="grid-area:${y + 1}/${x + 1}"><i></i></button>`;
    })
    .join('');
  const el = fromHtml(
    `<div class="lamps"><div class="plan" role="group" aria-label="Where the lamp stands, seen from above"><svg viewBox="0 0 100 100" aria-hidden="true"><rect class="way" x="16.7" y="16.7" width="66.6" height="66.6" rx="9"/><path class="beam"/>${studio ? PRODUCT : BREAKFAST}<path class="card"/><path class="me" d="M43 73h14v-7h-4v-3h-6v3h-4z"/></svg>${buttons}</div></div>`
  );
  const places = $$('.plan button', el);
  places.forEach((b, i) => (b.onclick = () => set(i)));
  el.sync = () => {
    const c = get();
    const { lamp, lamp2, soft, soft2, card, back } = c;
    const chosen = which();
    places.forEach((b, i) => {
      const main = i === lamp;
      const second = i === lamp2;
      const here = chosen !== 'back' && i === c[chosen];
      const names = [main && 'main light', second && 'second light'].filter(Boolean).join(' and ');
      const place = Sim.lampPlaces[i].toLowerCase();
      b.setAttribute('aria-pressed', here);
      b.setAttribute('aria-label', studio ? place + (names && ', ' + names) : 'Lamp: ' + place);
      b.disabled = chosen === 'back';
      b.classList.toggle('other', !here && (main || second));
      b.classList.toggle('large', !!((main && soft) || (second && soft2)));
    });
    $('.beam', el).setAttribute('d', beam(lamp) + (lamp2 === lamp ? '' : beam(lamp2)) || 'M0 0');
    const opposite = (lamp + places.length / 2) % places.length;
    $('.card', el).setAttribute(
      'd',
      lamp !== Sim.lampOff && card ? `M${toward(opposite, 0.64, 11)}L${toward(opposite, 0.64, -11)}` : 'M0 0'
    );
    if (studio) {
      $('.wall', el).style.opacity = [0.3, 0.5, 0.75, 1][back];
      $('.plan', el).classList.toggle('wallon', chosen === 'back');
    }
  };
  return el;
}
