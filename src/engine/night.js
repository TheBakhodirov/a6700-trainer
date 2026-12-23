/* What is different under the stars: the camera's own eyes fail, and the sky turns. */

import { SCENES } from '../content/scenes.js';

/* Sony gives −3 EV as the darkest light in which autofocus and light meter of the a6700 work (autofocus with an f/2 lens). */
const DARKEST = -3;
/* How far a scene is below that, in third-stops. 0 in every scene but the darkest. */
export const beyondReach = c => Math.max(0, (DARKEST - SCENES[c.scene].ev) * 3);

/* The earth turns once in 23 h 56 min, so the sky moves 15 arc seconds in every second. In radians. */
const SKY_TURN = (2 * Math.PI) / 86164;
export const skyTurn = (c, seconds) => (SCENES[c.scene].sky ? SKY_TURN * seconds : 0);
