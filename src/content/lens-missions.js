/* Lens missions, with their checks. */

import { walkDistance } from './scenes.js';
import { owlPercent } from '../lens-lab/describe.js';

/* L: the lenses on offer. k: [label, x => bool] with x = Sim.look(). h: help when the learner asks for it. */
const farBlur = x => x.b.k * x.b.fo.q; // blur of the far background, as a part of the frame width
export const LENS_MISSIONS = [
  {
    t: 'The whole room',
    p: 'lounge',
    f: 50,
    L: ['s1850', 's56', 's1018', 'p70350'],
    d: 'A friend sells the house and wants one photo of this whole room, from ceiling lamp to carpet.',
    k: [['12 mm or wider', x => x.c.f <= 12]],
    h: 'Rooms need the shortest length you can get. Look at the first number in the name.',
    w: 'Only the 10-18 goes that wide. From 18 mm you would have to stand in the next room.'
  },
  {
    t: 'Owl at breakfast',
    p: 'lookout',
    f: 50,
    L: ['p18135', 's50120', 'p70350', 's56'],
    d: 'The owl on the post is 22 m away. Make it fill at least a third of the height of the photo.',
    k: [
      ['Owl a third of the height or more', x => owlPercent(x.c.f) >= 33],
      ['Owl sharp', x => x.b.defocus * 1080 < 4]
    ],
    h: 'Reach comes from the last number in the name.',
    w: 'At 350 mm the owl fills more than a third of the height. The others leave it small.'
  },
  {
    t: 'Melt the park',
    p: 'walk',
    f: 24,
    L: ['p1650', 's56', 's1018', 's1850'],
    d: 'The park behind the statue is busy. Turn it into soft colour.',
    k: [['Background melted', x => farBlur(x) >= 0.032]],
    h: 'Blur grows with length, and with a low f-number. Try the lowest f-number on offer.',
    w: '56 mm at f/1.4 beats every zoom here. That is why people buy portrait primes.'
  },
  {
    t: 'Ella by lamplight',
    p: 'lounge',
    f: 35,
    L: ['p1650', 'p18135', 's30', 'p1020'],
    d: 'Keep the grain away: ISO 800 or lower, without a tripod.',
    k: [
      ['Mostly Ella: 28 mm or longer', x => x.c.f >= 28],
      ['ISO 800 or lower', x => x.r.Sv <= 810],
      ['No shake', x => x.b.shake * 1080 < 1.7]
    ],
    h: 'Little light needs a wide aperture. Which lens opens the most?',
    w: 'f/1.4 lets in 8 times the light of f/4, so the ISO can stay 8 times lower.'
  },
  {
    t: 'Read the watch',
    p: 'close',
    f: 50,
    L: ['p1655', 's1850', 'v75', 'p35'],
    d: 'Show at most 7 cm of the table, so that every numeral is easy to read.',
    k: [['7 cm or less in the photo', x => x.c.mag >= 0.33]],
    h: 'Look at how near each lens can focus. Zooms can be better at one end than the other.',
    w: 'The small Sigma focuses 12 cm from the sensor at 18 mm. Few normal zooms get this close.'
  },
  {
    t: 'A kind portrait',
    p: 'walk',
    f: 16,
    L: ['p1020', 's15', 's1740', 's50120'],
    d: 'From close by, a nose looks large. Fill the frame with the statue from at least 1.6 m away.',
    k: [['1.6 m away or more', x => walkDistance(x.c.f) >= 1.6]],
    h: 'To stand further back and still fill the frame, you need a longer lens.',
    w: 'From 50 mm on, you stand far enough away for a natural face.'
  },
  {
    t: 'Bring the huts closer',
    p: 'walk',
    f: 50,
    L: ['s56', 's1850', 'p70350', 's50120'],
    d: 'The painted huts behind the statue look tiny. Make them large, without changing the size of the statue.',
    k: [['Huts large behind the statue', x => x.c.f >= 180]],
    h: 'Walk back and zoom in. The further you go, the larger the background looks.',
    w: 'From 7 m away with 200 mm, the huts fill the background. Only distance does this, not the lens itself.'
  },
  {
    t: 'One lens for the trip',
    p: 'lookout',
    f: 50,
    L: ['p18135', 's1850', 't18300', 'p70350'],
    d: 'You may take one lens. Photograph the wide valley, then the owl at a quarter of the height, with the same lens.',
    k: [
      ['Valley at 20 mm or wider', x => x.got.wide],
      ['Owl a quarter of the height', x => x.got.far]
    ],
    h: 'You need a very low first number and a very high last number.',
    w: 'Only a superzoom does both. The price is a darker lens and some sharpness.'
  },
  {
    t: 'Steady hands',
    p: 'lounge',
    f: 70,
    L: ['p1655', 't1770', 's1740', 'v75'],
    d: 'Photograph Ella at 60 mm or longer, at f/4 or higher, from the hand. The photo may not shake and the ISO must stay at 5000 or lower.',
    k: [
      ['60 mm or longer', x => x.c.f >= 60],
      ['f/4 or higher', x => x.r.N >= 12],
      ['Shutter does the work: ISO 5000 or lower', x => x.r.Sv <= 5100],
      ['No shake', x => x.b.shake * 1080 < 1.7]
    ],
    h: 'Which of these reaches 60 mm and is not a prime with f/1.2 as its only trick? Look for the stabilizer.',
    w: 'The Tamron reaches 70 mm and steadies itself.'
  },
  {
    t: 'Two birds, one sharp',
    p: 'lookout',
    f: 200,
    L: ['p200600', 's100400', 'p70350', 't70300'],
    d: 'Focus on the raven instead: tap it. It should fill the photo at 400 mm or longer, and the background must be soft.',
    k: [
      ['400 mm or longer', x => x.c.f >= 400],
      ['Raven sharp', x => Math.abs(x.b.fo.q - 1.686 / 27.75) * x.b.k * 1080 < 4]
    ],
    h: 'Zoom out until you see both birds. Tap the raven on the left, then zoom in.',
    w: 'Two of these reach 400 mm. The camera follows the bird you tapped.'
  }
];
