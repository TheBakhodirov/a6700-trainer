/* Checks that lessons, briefs and games use to decide whether a photo reaches its goal. */

export const GOALS = {
  px: v => v * 1080,
  bright: x => Math.abs(x.r.off) <= 2,
  frozen: x => x.b.motion * 1080 < 5,
  steady: x => x.b.shake * 1080 < 1.6,
  sharp: x => x.b.defocus * 1080 < (x.sub.points ? 1.5 : 3),
  points: x => x.b.trail * 1080 < 1.2,
  clean: x => x.r.S <= 15,
  tracks: x => x.c.area === 'track' && x.c.af === 'C' && x.c.track === 'main',
  at: (k, px) => x => x.at(k) < (px || 3)
}; // at: a named thing is sharp, see lookAt() in src/engine/review.js
/* k: checks shown to the learner. When all pass, the review must have nothing to correct about brightness, focus, motion or shake (tests/quality.js proves it). */
export const CHECKS = {
  hand: ['Handheld', x => !x.c.tripod],
  focus: ['Sharp focus', GOALS.sharp],
  steady: ['No camera shake', GOALS.steady],
  bright: ['Correct brightness', GOALS.bright]
};
