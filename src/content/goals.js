/* Checks that lessons, briefs and games use to decide whether a photo reaches its goal. */

/* Where the light on the breakfast table counts as good for something. The numbers of every light: lamp-light.js */
const CRUST = 0.6; // relief: from here one sees every layer
const GLOW = 4.5; // the light comes through the honey, not off it
const GENTLE = 4.1; // stops between the light and the dark side of the bread. A croissant has deep folds, so even light from the front leaves nearly four
const DRAMA = 5.5;
/* The product studio, in stops. What lampEffect() in src/engine/lamp.js measures. */
const APART = 1.2; // the outline stands out from what is behind it, brighter or darker
const READABLE = -1; // the front of the thing is not lost in the dark
const CLEAN = 0.35; // a lamp that is reflected in the glass is far brighter than the dial
const SHINE = 2;
const LINE = 3;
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
  apart: x => !!x.lamp && Math.abs(x.lamp.edge) >= APART,
  readable: x => !!x.lamp && x.lamp.face >= READABLE,
  dial: x => !!x.lamp && x.lamp.glare <= CLEAN && x.lamp.face >= 0.5,
  shine: x => !!x.lamp && x.lamp.edge >= SHINE,
  darkLines: x => !!x.lamp && x.lamp.edge <= -LINE && x.lamp.behind > 0,
  brightLines: x => !!x.lamp && x.lamp.edge >= 0.8 && x.lamp.behind <= -1.5,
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
  apart: ['The outline stands out', GOALS.apart],
  readable: ['The front can still be seen', GOALS.readable],
  dial: ['No lamp in the glass of the dial', GOALS.dial],
  shine: ['The gold rim shines', GOALS.shine],
  darkLines: ['Dark edges on a bright background', GOALS.darkLines],
  brightLines: ['Bright edges on a dark background', GOALS.brightLines],
  gentle: ['Detail in the shadows of the bread', GOALS.gentle]
};
