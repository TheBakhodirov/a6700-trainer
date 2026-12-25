/* The drive mode: how many photos one press of the shutter button takes. */

/* rate: photos per second, by Sony's figures for the a6700. steps: the exposures of a bracket, in third-stops, from dark to bright. The keys are saved with photos. */
export const DRIVES = {
  single: { n: 'Single' },
  hi: { n: 'Continuous Shooting Hi', rate: 8 },
  lo: { n: 'Continuous Shooting Lo', rate: 3 },
  bracket1: { n: 'Bracketing 1 EV', steps: [-3, 0, 3] },
  bracket2: { n: 'Bracketing 2 EV', steps: [-6, 0, 6] },
  bracket5: { n: 'Bracketing 2 EV, 5 photos', steps: [-12, -6, 0, 6, 12] }
};
export const isDrive = k => Object.hasOwn(DRIVES, k);
/* The settings of one photo in a bracket. Like the camera: compensation where the camera decides about the brightness, the shutter speed in M with a fixed ISO. */
export const bracketed = (c, step) => Object.assign({}, c, c.mode === 'M' && !c.auto ? { T: c.T - step } : { ec: c.ec + step });
/* The settings of every photo that a picture is made of: the whole bracket when its photos were joined (c.joined, with the drive mode of the bracket), otherwise only the one. */
export const photosOf = c => {
  const steps = c.joined && DRIVES[c.drive].steps;
  return steps ? steps.map(step => Object.assign(bracketed(c, step), { joined: false })) : [c];
};
