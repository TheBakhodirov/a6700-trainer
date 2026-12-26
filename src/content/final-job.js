/* The final job: five photos for a travel magazine, in five places. It is the exam at the end of the course.
   id: the address, #job-breakfast. t title, s scene, d what the magazine wants, cam the settings it starts with, k the checks, h the way to it, which one reads only after the photos are handed in, l the lesson that goes with it.
   The checks are seen only at the end, too. So d has to say in words everything that k asks for.
   Photos and the best result are saved under these ids and by this order: never change them. */

import { allOf } from './briefs.js';
import { CHECKS, GOALS } from './goals.js';

export const JOB_PHOTOS = [
  {
    id: 'breakfast',
    t: 'Breakfast',
    s: 'cafe',
    d: 'The first page shows the flowers on the café table. They are sharp, and the old camera in front of them is in the photo but clearly soft. Taken by hand, at ISO 800 or lower.',
    cam: { subj: 'flowers', mode: 'P' },
    k: [
      ['Flowers sharp', GOALS.at('flowers')],
      ['Old camera in the photo, clearly soft', x => x.seen('camera') && x.at('camera') > 5],
      CHECKS.hand,
      ['ISO 800 or lower', x => x.r.S <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'The camera takes the nearest thing, so tap the flowers. Then open the aperture to f/2 or wider: the old camera goes soft, and the ISO stays low.',
    l: 'dof'
  },
  {
    id: 'ride',
    t: 'On the move',
    s: 'bike',
    d: 'One photo has to feel fast. The whole cyclist is in it, from the helmet to the wheels, and sharp. The street behind is drawn into long lines.',
    cam: { mode: 'P', af: 'S', f: 50 },
    k: [
      ['Whole cyclist in the photo', allOf('main', [0.15, 0.042, 0.073, 0.283])],
      ['Long lines behind', x => x.b.bgMotion > 0.05],
      ['Cyclist sharp', x => GOALS.frozen(x) && GOALS.sharp(x)],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'Under Lens, pan with the cyclist. AF-C keeps the focus on them, and 1/30 in S mode draws the street into lines. Zoom out to 35 mm, or the wheels are cut off.',
    l: 'pan'
  },
  {
    id: 'snow',
    t: 'First snow',
    s: 'snow',
    d: 'Tibu, close, on a winter morning. His eye is sharp and the forest behind him is soft. The snow is white, not grey and not blue, and still has detail.',
    cam: { subj: 'dog', mode: 'P', wb: -1 },
    k: [
      ['Eye sharp', GOALS.at('eye')],
      ['Soft forest', x => x.b.bg * 1080 > 25],
      ['White snow, not grey', x => x.r.off >= -1],
      ['Detail left in the snow', x => x.r.off <= 1],
      ['No colour cast', x => x.c.wb === 0 || x.c.wb === 2],
      CHECKS.steady
    ],
    h: 'The meter turns snow grey: dial exposure compensation to about +1.7. Cloudy takes the blue out of the shade. 85 mm at f/2 lets the forest melt.',
    l: 'meter'
  },
  {
    id: 'gorge',
    t: 'In the gorge',
    s: 'falls',
    d: 'A waterfall at noon. The water is like silk: one second or longer. The fern in front and the waterfall are both sharp, and the white water keeps its detail.',
    cam: { mode: 'P' },
    k: [
      ['1 second or longer', x => x.r.Tv >= 0.99],
      ['Waterfall sharp', GOALS.at('fall')],
      ['Fern sharp', GOALS.at('fern')],
      ['White with detail', x => x.r.off <= 1 && x.r.off >= -2],
      CHECKS.steady
    ],
    h: 'Tripod, ISO 100 and the 6-stop ND filter, or there is too much light for one second. f/11 and 16 mm keep the fern sharp as well. The dark rocks fool the meter: compensation −1.',
    l: 'slow'
  },
  {
    id: 'night',
    t: 'After dark',
    s: 'night',
    d: 'A street that still looks like night. The cars are unbroken lines, 10 seconds or longer, and the lamps are stars. Sharp, at ISO 200 or lower.',
    cam: { mode: 'P' },
    k: [
      ['10 seconds or longer', x => x.r.Tv >= 9.9],
      ['Lamps are stars', x => x.b.star >= 0.5],
      ['Street sharp', GOALS.sharp],
      ['ISO 200 or lower', x => x.r.S <= 3],
      ['Dark but readable', x => x.r.off <= 0 && x.r.off >= -2],
      CHECKS.steady
    ],
    h: 'Tripod, A mode at f/16 and ISO 100. The small aperture draws the stars and makes the time long enough. Compensation of about −1 keeps it night.',
    l: 'night'
  }
];
