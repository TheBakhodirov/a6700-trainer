/* The scales of the camera, in third-stops: shutter speeds, apertures and ISO values. */

/* Simulator engine.
 Every scene is a stack of 3D-rendered layers with real distances (see scenes/*.js).
 Settings are kept as whole third-stops, so the exposure maths is simple addition:
 aperture + shutter = light in the scene + ISO. */
export const SHUTTERS = [];
export const APERTURES = [];
export const ISOS = [];
const SHUTTER_NAMES =
  '30" 25" 20" 15" 13" 10" 8" 6" 5" 4" 3.2" 2.5" 2" 1.6" 1.3" 1" 0.8" 0.6" 0.5" 0.4" 1/3 1/4 1/5 1/6 1/8 1/10 1/13 1/15 1/20 1/25 1/30 1/40 1/50 1/60 1/80 1/100 1/125 1/160 1/200 1/250 1/320 1/400 1/500 1/640 1/800 1/1000 1/1250 1/1600 1/2000 1/2500 1/3200 1/4000'.split(
    ' '
  );
SHUTTER_NAMES.forEach((s, i) => SHUTTERS.push({ i: i - 15, s, v: Math.pow(2, -(i - 15) / 3) }));
'f/1.4 f/1.6 f/1.8 f/2 f/2.2 f/2.5 f/2.8 f/3.2 f/3.5 f/4 f/4.5 f/5 f/5.6 f/6.3 f/7.1 f/8 f/9 f/10 f/11 f/13 f/14 f/16 f/18 f/20 f/22'
  .split(' ')
  .forEach((s, i) => APERTURES.push({ i: i + 3, s, v: Math.pow(2, (i + 3) / 6) }));
'100 125 160 200 250 320 400 500 640 800 1000 1250 1600 2000 2500 3200 4000 5000 6400 8000 10000 12800 16000 20000 25600 32000'
  .split(' ')
  .forEach((s, i) => ISOS.push({ i, s, v: 100 * Math.pow(2, i / 3) }));
/* Real lenses also open to f/1.2 and close to f/40. Those steps are kept apart, because N[0] = f/1.4 is used as an index in many places. */
const EXTRA_APERTURES = { 2: 'f/1.2', 28: 'f/25', 29: 'f/29', 30: 'f/32', 31: 'f/36', 32: 'f/40' };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const shutterAt = i => SHUTTERS[clamp(i + 15, 0, SHUTTERS.length - 1)];
export const apertureAt = i =>
  EXTRA_APERTURES[i] ? { i, s: EXTRA_APERTURES[i], v: Math.pow(2, i / 6) } : APERTURES[clamp(i - 3, 0, APERTURES.length - 1)];
export const isoAt = i => ISOS[clamp(i, 0, ISOS.length - 1)];
export const shutterIndex = s => SHUTTERS.find(x => x.s === s).i;
export const apertureIndex = s => APERTURES.find(x => x.s === 'f/' + s).i;
export const isoIndex = v => ISOS.find(x => x.s === '' + v).i;
