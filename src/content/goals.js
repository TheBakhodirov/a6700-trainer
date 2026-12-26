/* Checks that lessons, briefs and games use to decide whether a photo reaches its goal. */

/* Where the light on the breakfast table counts as good for something. The numbers of every light: lamp-light.js */
const CRUST = 0.6; // relief: from here one sees every layer
const GLOW = 4.5; // the light comes through the honey, not off it
const GENTLE = 4.1; // stops between the light and the dark side of the bread. A croissant has deep folds, so even light from the front leaves nearly four
const DRAMA = 5.5;
const LOST = 6; // from here the side that one sees is too dark to show anything

export const GOALS = {
  px: v => v * 1080,
  bright: x => Math.abs(x.r.off) <= 2,
  frozen: x => x.b.motion * 1080 < 5,
  steady: x => x.b.shake * 1080 < 1.6,
  sharp: x => x.b.defocus * 1080 < (x.sub.points ? 1.5 : 3),
  points: x => x.b.trail * 1080 < 1.2,
  clean: x => x.r.S <= 15,
  tracks: x => x.c.area === 'track' && x.c.af === 'C' && x.c.track === 'main',
  crust: x => !!x.lamp && x.lamp.relief >= CRUST && x.lamp.shade < LOST,
  glow: x => !!x.lamp && x.lamp.glow >= GLOW,
  gentle: x => !!x.lamp && x.lamp.shade <= GENTLE,
  drama: x => !!x.lamp && x.lamp.shade >= DRAMA,
  at: (k, px) => x => x.at(k) < (px || 3)
}; // at: a named thing is sharp, see lookAt() in src/engine/review.js
/* k: checks shown to the learner. When all pass, the review must have nothing to correct about brightness, focus, motion or shake (tests/quality.js proves it). */
export const CHECKS = {
  hand: ['Handheld', x => !x.c.tripod],
  focus: ['Sharp focus', GOALS.sharp],
  steady: ['No camera shake', GOALS.steady],
  bright: ['Correct brightness', GOALS.bright],
  crust: ['Every layer of the crust shows', GOALS.crust],
  glow: ['The honey glows', GOALS.glow],
  gentle: ['Detail in the shadows of the bread', GOALS.gentle]
};
