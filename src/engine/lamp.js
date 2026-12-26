/* Lamps that people place themselves. A scene with `rig` has pictures of every light alone: the weak light of the room, and the lamp in eight places, small or large.
   Light adds up, so a photo is their sum. A white card opposite the lamp sends a little of its light back, and that is nearly the same as a large, weak lamp standing there.
   A product studio has more: a second lamp, which uses the same pictures, a light on the backdrop, and coloured film for both. */

import { SCENES } from '../content/scenes.js';

export const LAMP_OFF = -1;
export const LAMP_PLACES = ['In front', 'Front right', 'Right', 'Back right', 'Behind', 'Back left', 'Left', 'Front left'];
const PLACES = LAMP_PLACES.length;
const BACKDROP = PLACES * 2; // the number of its picture, after those of the lamp

/* How much weaker or stronger than the main light, in stops. */
export const SECOND_POWERS = { '-3': '−3', '-2': '−2', '-1': '−1', 0: '0' };
export const BACKDROP_POWERS = ['Off', 'Dim', 'Medium', 'Bright'];
const BACKDROP_STOPS = [-Infinity, -4, -2, 0];
/* Film in front of a lamp. It changes the colour, and here it leaves the brightness nearly as it was. */
export const FILMS = ['None', 'Amber', 'Blue', 'Magenta'];
const FILM_COLOURS = [
  [1, 1, 1],
  [1.75, 0.85, 0.24],
  [0.3, 0.8, 3.2],
  [2.1, 0.42, 2]
];

export const isLampPlace = n => Number.isInteger(n) && n >= LAMP_OFF && n < PLACES;
export const isStudio = c => !!SCENES[c.scene].rig?.pictures;
/* The lights that only a product studio has: how they begin, and what they may be. */
export const MORE_LIGHTS = { lamp2: LAMP_OFF, soft2: false, pow2: -1, film2: 0, back: 0, film: 0 };
const MAY_BE = {
  lamp2: isLampPlace,
  soft2: v => typeof v === 'boolean',
  pow2: v => Number.isInteger(v) && Object.hasOwn(SECOND_POWERS, v),
  film2: v => Number.isInteger(v) && Object.hasOwn(FILMS, v),
  back: v => Number.isInteger(v) && Object.hasOwn(BACKDROP_POWERS, v),
  film: v => Number.isInteger(v) && Object.hasOwn(FILMS, v)
};
/* Which of them have to change, because they do not exist, or not in this scene. */
export const lightsToMend = c =>
  Object.fromEntries(Object.entries(MORE_LIGHTS).filter(([k, v]) => c[k] !== undefined && c[k] !== v && !(isStudio(c) && MAY_BE[k](c[k]))));
/* All settings of the light in one text, to see whether something changed. */
export const lightKey = c => [c.lamp, c.soft, c.card, ...Object.keys(MORE_LIGHTS).map(k => c[k])].join();

/* The row of the table for this light. Row 0 is the room alone, then four rows for each place: small, small with card, large, large with card. */
const rowOf = c => (c.lamp === LAMP_OFF ? 0 : 1 + c.lamp * 4 + (c.soft ? 2 : 0) + (c.card ? 1 : 0));
const lightOf = c => {
  const { rig } = SCENES[c.scene];
  return rig && isLampPlace(c.lamp) ? rig[rowOf(c)] : null;
};
const pictureOf = (place, soft) => place * 2 + (soft ? 1 : 0);
const opposite = place => (place + PLACES / 2) % PLACES;
const LUMA = [0.2126, 0.7152, 0.0722];
const brightness = colour => colour.reduce((sum, v, i) => sum + v * LUMA[i], 0);

/* What burns in a product studio: {n: number of the picture, −1 is the room, w: how much of it}, and a colour. */
function burning(c) {
  const on = c.lamp !== LAMP_OFF;
  const second = c.lamp2 !== LAMP_OFF;
  return {
    room: { n: -1, w: 1 },
    lamp: { n: on ? pictureOf(c.lamp, c.soft) : 0, w: on ? 1 : 0 },
    card: { n: on ? pictureOf(opposite(c.lamp), true) : 0, w: on && c.card ? SCENES[c.scene].rig.card : 0 },
    second: { n: second ? pictureOf(c.lamp2, c.soft2) : 0, w: second ? 2 ** c.pow2 : 0, colour: FILM_COLOURS[c.film2] },
    back: { n: BACKDROP, w: 2 ** BACKDROP_STOPS[c.back], colour: FILM_COLOURS[c.film] }
  };
}
/* The measured places of the table are written as two hexadecimal digits for each, on the scale of the pictures: see dec() in shaders.js. */
const lightFrom = code => (2 ** ((code / 255) * Math.log2(1 + 60 * 32)) - 1) / 60;
const measured = new Map();
function placesOf(rig) {
  if (!measured.has(rig)) {
    const read = text => Array.from({ length: text.length / 2 }, (_, i) => lightFrom(parseInt(text.slice(i * 2, i * 2 + 2), 16)));
    measured.set(
      rig,
      rig.pictures.map(([own, text]) => read(text).map(v => v / own))
    );
  }
  return measured.get(rig);
}
const middleOf = list => [...list].sort((a, b) => a - b)[list.length >> 1];
const stopsBetween = (a, b) => Math.log2(Math.max(a, 1e-4) / Math.max(b, 1e-4));
/* Adds the lights at every measured place, sets the exposure for the thing on the table, and says what the light does to it. One photo asks many times, so the last answer is remembered. */
let lastKey = '';
let last = null;
function studioLight(c) {
  const key = c.scene + lightKey(c);
  if (key === lastKey) {
    return last;
  }
  const { rig } = SCENES[c.scene];
  const places = placesOf(rig);
  const lights = burning(c);
  const sum = places[0].map(() => 0);
  for (const { n, w, colour } of Object.values(lights)) {
    const much = w * (colour ? brightness(colour) : 1);
    if (much) {
      places[n + 1].forEach((v, i) => (sum[i] += v * much));
    }
  }
  let from = 0;
  const [thing, around, inside, outside, face] = rig.places.map(n => sum.slice(from, (from += n)));
  const mean = list => (list.reduce((s, v) => s + Math.sqrt(v), 0) / list.length) ** 2;
  const seen = 0.75 * mean(thing) + 0.25 * mean(around);
  const stops = Math.round(3 * Math.log2(seen / rig.mid));
  const sorted = [...thing].sort((a, b) => a - b);
  const part = p => sorted[Math.round(p * (sorted.length - 1))];
  lastKey = key;
  last = {
    stops,
    lights,
    effect: {
      edge: middleOf(inside.map((v, i) => stopsBetween(v, outside[i]))),
      shade: stopsBetween(part(0.85), part(0.15)),
      behind: stopsBetween(middleOf(around), middleOf(thing)),
      glare: stopsBetween(Math.max(...face), middleOf(face)),
      face: stopsBetween(middleOf(face), rig.mid) - stops / 3
    }
  };
  return last;
}
/* How much more or less light there is than the scene's ev says, in third-stops. On the breakfast table that is the small lamp in front. */
export const lampStops = c => (isStudio(c) ? studioLight(c).stops : (lightOf(c) || [0])[0]);
/* Which pictures of the lamp to add, and how much of each: [room, lamp, card], then more: the second lamp and the backdrop with their colours. null when the scene has no lamp. */
export function lampMix(c) {
  if (isStudio(c)) {
    const { stops, lights } = studioLight(c);
    const { pictures } = SCENES[c.scene].rig;
    const much = ({ n, w }) => (w * 2 ** (-stops / 3)) / pictures[n + 1][0];
    const inColour = l => ({ n: l.n, w: l.colour.map(v => v * much(l)) });
    return {
      parts: [much(lights.room), much(lights.lamp), much(lights.card)],
      lamp: lights.lamp.n,
      card: lights.card.n,
      more: [inColour(lights.second), inColour(lights.back)]
    };
  }
  const light = lightOf(c);
  if (!light) {
    return null;
  }
  return {
    parts: light.slice(1, 4),
    lamp: c.lamp === LAMP_OFF ? 0 : pictureOf(c.lamp, c.soft),
    card: c.lamp === LAMP_OFF ? 0 : pictureOf(opposite(c.lamp), true),
    more: []
  };
}
/* What this light does to the things on the table, measured in the finished pictures.
   Breakfast: relief: how clearly the surface shows, glow: how bright the honey is beside the rest, shade: how much brighter the light side of the bread is than its dark side, in stops.
   Product studio, all in stops: edge: how much brighter the outline of the thing is than the backdrop beside it (below 0 it is darker), shade: between its light and its dark parts, behind: how much brighter the backdrop is than the thing,
   glare: how much brighter the brightest reflection on its face is than the face, face: how bright the face is, 0 is the middle of the thing's own exposure. */
export function lampEffect(c) {
  if (isStudio(c)) {
    return studioLight(c).effect;
  }
  const light = lightOf(c);
  return light && { relief: light[4], glow: light[5], shade: light[6] };
}
