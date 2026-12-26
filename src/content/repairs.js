/* Photos to repair in the daily review. Each has exactly one fault, and tests/repair.js proves it. */

import { GOALS } from './goals.js';

/* The four faults, in the order in which they stand as answers. n: the answer, t: its name on Progress, l: the lesson that explains it. The key is saved in the progress. */
export const REPAIR_FAULTS = {
  focus: { n: 'The focus is in the wrong place', t: 'Missed focus', l: 'plane' },
  move: { n: 'The subject moved during the photo', t: 'Moving subjects', l: 'fast' },
  shake: { n: 'The camera shook during the photo', t: 'Camera shake', l: 'shake' },
  light: { n: 'The photo is too bright or too dark', t: 'Brightness', l: 'meter' }
};
/* A repaired photo has none of the four faults, however one got there. */
export const REPAIR_CHECKS = [
  ['Subject sharp', GOALS.sharp],
  ['Movement frozen', GOALS.frozen],
  ['No camera shake', GOALS.steady],
  ['Correct brightness', GOALS.bright]
];
/* id: saved, so never change it, and never use m2 again. f: the fault. after: the lesson that teaches the way out; before it the photo does not come. s: scene, d: what the photo was meant to be,
   cam: the settings that spoiled it, w: how one sees the fault, h: how it is repaired. */
export const REPAIRS = [
  {
    id: 'f1',
    f: 'focus',
    after: 'plane',
    s: 'cafe',
    d: 'It was meant to show the old camera on the table.',
    cam: { mode: 'A', N: 3, f: 28, isoMax: 12, area: 'spot', fx: 0.71, fy: 0.855 },
    w: 'The teacup is sharp and the old camera behind it is not. When something else is sharp, the focus went there.',
    h: 'Tap the old camera, so that the focus point sits on it.'
  },
  {
    id: 'f2',
    f: 'focus',
    after: 'afsc',
    s: 'fox',
    d: 'It was meant to show the gull’s eye, sharp and close.',
    cam: { mode: 'S', T: 33, f: 200, af: 'S' },
    w: 'At 1/2000 nothing smears. AF-S locked, and then the gull flew on, out of the sharp zone.',
    h: 'Choose AF-C under Focus. It follows until the moment of the photo.'
  },
  {
    id: 'f3',
    f: 'focus',
    after: 'eye',
    s: 'portrait',
    d: 'It was meant to be a portrait of Ella.',
    cam: { mode: 'A', N: 3, ec: 2, f: 50, eye: false },
    w: 'The trees are sharp and Ella is not. With Wide and no recognition, the camera chose for itself.',
    h: 'Turn on subject recognition under Focus, or tap Ella’s eye.'
  },
  {
    id: 'f4',
    f: 'focus',
    after: 'plane',
    s: 'birthday',
    d: 'It was meant to show the bear, the guest of honour.',
    cam: { mode: 'A', N: 3, f: 35, area: 'spot', fx: 0.3086, fy: 0.85 },
    w: 'The cake is sharp and the bear behind it is not. The focus point sat on the cake.',
    h: 'Tap the bear’s eyes.'
  },
  {
    id: 'm1',
    f: 'move',
    after: 'fast',
    s: 'fox',
    d: 'It was meant to show every feather of the gull.',
    cam: { mode: 'S', T: 15, f: 50, af: 'C' },
    w: 'The harbour is sharp and only the gull is smeared. So the camera was still, and the gull was not.',
    h: 'Use a faster shutter, 1/1000 or quicker for a bird in flight.'
  },
  {
    id: 'm3',
    f: 'move',
    after: 'fast',
    s: 'bike',
    d: 'It was meant to stop the cyclist in the middle of the street.',
    cam: { mode: 'S', T: 18, f: 35, af: 'C' },
    w: 'The parked car is sharp and only the cyclist is smeared. 1/60 is long for someone who rides past.',
    h: 'Use a faster shutter, 1/1000 or quicker at this distance.'
  },
  {
    id: 'm4',
    f: 'move',
    after: 'fast',
    s: 'bloom',
    d: 'It was meant to show every hair on the butterfly.',
    cam: { mode: 'S', T: 15, mag: 0.4, af: 'C', tripod: true },
    w: 'The camera stood on a tripod, and still the butterfly is smeared. The wind moves the flower, and so near even a little counts.',
    h: 'A tripod holds only the camera. Use a faster shutter, 1/500 or quicker.'
  },
  {
    id: 's1',
    f: 'shake',
    after: 'shake',
    s: 'cafe',
    d: 'It was meant to be a calm photo of the café table.',
    cam: { mode: 'S', T: -3, f: 35 },
    w: 'Nothing on this table moves, and still everything is smeared the same way. Nobody holds a camera still for two seconds.',
    h: 'Use a faster shutter, or put the camera on a tripod under Lens and support.'
  },
  {
    id: 's2',
    f: 'shake',
    after: 'shake',
    s: 'portrait',
    d: 'It was meant to be a tight portrait of Ella.',
    cam: { mode: 'S', T: 15, f: 135, ec: 2, stab: false },
    w: 'Ella and the trees are smeared the same way. A long lens enlarges the trembling of your hands.',
    h: 'Turn on SteadyShot, or use 1/250 or faster. A tripod helps as well.'
  },
  {
    id: 's3',
    f: 'shake',
    after: 'shake',
    s: 'sea',
    d: 'It was meant to be a sharp view of the posts in the sea.',
    cam: { mode: 'S', T: -3, f: 24, nd: 3 },
    w: 'Even the wooden posts are smeared, and posts do not move. Two seconds are too long to hold by hand.',
    h: 'Put the camera on a tripod under Lens and support, or use a much faster shutter.'
  },
  {
    id: 'l1',
    f: 'light',
    after: 'meter',
    s: 'snow',
    d: 'It was meant to show Tibu in bright, white snow.',
    cam: { mode: 'A', N: 6, f: 50 },
    w: 'Everything is sharp, but the snow is grey. The meter takes white for something too bright.',
    h: 'Turn exposure compensation up, to about +1.7.'
  },
  {
    id: 'l2',
    f: 'light',
    after: 'tri',
    s: 'portrait',
    d: 'It was meant to be a friendly portrait in the park.',
    cam: { mode: 'M', auto: false, N: 6, T: 23, S: 3, f: 50 },
    w: 'Ella is sharp, but her light fur has lost its detail. In M the camera does not correct the light for you.',
    h: 'Use a faster shutter, a higher f-number or a lower ISO, until the meter comes near zero.'
  },
  {
    id: 'l3',
    f: 'light',
    after: 'tri',
    s: 'fox',
    d: 'It was meant to show the gull in full daylight.',
    cam: { mode: 'M', auto: false, N: 15, T: 33, S: 0, f: 85, af: 'C' },
    w: 'The gull is frozen and sharp, but the day looks like evening. Too little light reached the sensor.',
    h: 'Open the aperture or raise the ISO. Keep the fast shutter, because the gull flies.'
  },
  {
    id: 'l4',
    f: 'light',
    after: 'meter',
    s: 'window',
    d: 'It was meant to show the plant on the windowsill.',
    cam: { mode: 'A', N: 9, f: 35 },
    w: 'The plant is sharp, but almost black. The bright window told the meter that there is plenty of light.',
    h: 'Turn exposure compensation up, to about +1.7.'
  }
];
