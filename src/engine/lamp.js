/* One lamp that people place themselves. A scene with `rig` has pictures of every light alone: the weak light of the room, and the lamp in eight places, small or large.
   Light adds up, so a photo is their sum. A white card opposite the lamp sends a little of its light back, and that is nearly the same as a large, weak lamp standing there. */

import { SCENES } from '../content/scenes.js';

export const LAMP_OFF = -1;
export const LAMP_PLACES = ['In front', 'Front right', 'Right', 'Back right', 'Behind', 'Back left', 'Left', 'Front left'];
const PLACES = LAMP_PLACES.length;

export const isLampPlace = n => Number.isInteger(n) && n >= LAMP_OFF && n < PLACES;
/* The row of the table for this light. Row 0 is the room alone, then four rows for each place: small, small with card, large, large with card. */
const rowOf = c => (c.lamp === LAMP_OFF ? 0 : 1 + c.lamp * 4 + (c.soft ? 2 : 0) + (c.card ? 1 : 0));
const lightOf = c => {
  const { rig } = SCENES[c.scene];
  return rig && isLampPlace(c.lamp) ? rig[rowOf(c)] : null;
};
/* How much more or less light there is than with the small lamp in front, in third-stops. */
export const lampStops = c => (lightOf(c) || [0])[0];
/* Which pictures of the lamp to add, and how much of each: [room, lamp, card]. null when the scene has no lamp. */
export function lampMix(c) {
  const light = lightOf(c);
  if (!light) {
    return null;
  }
  return {
    parts: light.slice(1, 4),
    lamp: c.lamp === LAMP_OFF ? 0 : c.lamp * 2 + (c.soft ? 1 : 0),
    card: c.lamp === LAMP_OFF ? 0 : ((c.lamp + PLACES / 2) % PLACES) * 2 + 1
  };
}
/* What this light does to the things on the table, measured in the finished pictures:
   relief: how clearly the surface shows, glow: how bright the honey is beside the rest, shade: how much brighter the light side of the bread is than its dark side, in stops. */
export function lampEffect(c) {
  const light = lightOf(c);
  return light && { relief: light[4], glow: light[5], shade: light[6] };
}
