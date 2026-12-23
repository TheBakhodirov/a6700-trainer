/* Settings recipe: choose the settings for a situation. */

import { choices, playRounds } from './kit.js';
import { fromHtml } from '../lib/dom.js';
import { shuffle } from '../lib/random.js';
import { lessonLink } from '../progress/lessons.js';

/* [situation, right answer, wrong answers, why, 1 if one detail decides it]. Keep all three answers about equally long and equally specific. */
export const RECIPES = [
  [
    'A toddler running at a birthday party indoors',
    'M, 1/500, f/2, Auto ISO, AF-C',
    ['M, 1/30, f/2, Auto ISO, AF-C', 'A, f/11, ISO 100, AF-S, Center Fix'],
    'Children move fast, so 1/500 comes first. The wide aperture and Auto ISO make up for the dim room.',
    1
  ],
  [
    'A mountain lake at sunrise',
    'A, f/8, ISO 100, AF-S, tripod',
    ['A, f/1.4, ISO 3200, AF-C, handheld', 'S, 1/2000, Auto ISO, AF-C, handheld'],
    'Nothing moves, so a tripod allows ISO 100, and f/8 keeps the view sharp from front to back.'
  ],
  [
    'Head-and-shoulders portrait in a park',
    'A, f/2, 56 mm, AF-C, target Human',
    ['A, f/16, 16 mm, AF-C, target Human', 'S, 1/8, 56 mm, AF-S, target Bird'],
    'A wide aperture and a longer lens melt the background, and target Human finds the eye.'
  ],
  [
    'Trails of car lights from a bridge at night',
    'M, 15 s, f/11, ISO 100, tripod',
    ['M, 1/500, f/2, ISO 6400, handheld', 'A, f/1.8, ISO 3200, AF-C, burst'],
    'The trails draw themselves while the shutter stays open. A tripod keeps the bridge sharp.'
  ],
  [
    'A cyclist, sharp in front of a streaked background',
    'S, 1/30, AF-C, turn with the rider',
    ['S, 1/2000, AF-C, turn with the rider', 'S, 1/30, AF-S, camera on a tripod'],
    'You need both: a slow shutter to streak the background, and your turn to hold the rider still.',
    1
  ],
  [
    'A bird taking off',
    'S, 1/2000, AF-C, target Bird, burst',
    ['S, 1/60, AF-C, target Bird, burst', 'S, 1/2000, AF-S, target Human, single'],
    'Wings need about 1/2000, and AF-C with target Bird keeps up with the flight.',
    1
  ],
  [
    'Inside a cathedral, no tripods allowed',
    'A, f/2.8, Auto ISO, SteadyShot on',
    ['A, f/22, ISO 100, SteadyShot off', 'M, 30 s, f/16, ISO 100, handheld'],
    'Nothing moves, so a wide aperture, SteadyShot and a higher ISO let you hold the camera by hand.'
  ],
  [
    'A waterfall like silk, in daylight',
    'S, 1 s, ISO 100, tripod, ND filter',
    ['S, 1/1000, ISO 100, tripod, ND filter', 'S, 1 s, ISO 6400, handheld, no filter'],
    'Silk needs about a second. The ND filter holds back the daylight and the tripod keeps the rocks sharp.',
    1
  ],
  [
    'Three rows of people at a wedding',
    'A, f/8, 1/125 or faster, focus on the middle row',
    ['A, f/1.4, 1/125 or faster, focus on the front row', 'S, 1/8, handheld, focus on the middle row'],
    'f/8 is deep enough for three rows, and 1/125 is fast enough for people who stand still.',
    1
  ],
  [
    'The Milky Way with a wide lens',
    'M, 15 s, f/1.8, ISO 3200, MF, tripod',
    ['M, 15 s, f/11, ISO 100, AF-C, tripod', 'A, f/1.8, Auto ISO, AF-S, handheld'],
    'Starlight is faint: open the lens, raise the ISO, use a tripod and focus by hand.'
  ],
  [
    'A bowl of soup by a window',
    'A, f/3.5, AF-S, Spot on the front edge',
    ['S, 1/2000, AF-C, Tracking on the steam', 'A, f/22, AF-S, Spot on the window frame'],
    'Soup stays still. Pick the depth of field you like and put the Spot on the part that matters.'
  ],
  [
    'A singer under a spotlight on a dark stage',
    'M, 1/200, f/2, Auto ISO, Spot metering',
    ['M, 1/200, f/2, ISO 100, no SteadyShot', 'A, f/11, compensation +3, Multi metering'],
    'Spot metering ignores the black stage, and Auto ISO follows the light as it changes.',
    1
  ],
  [
    'A dragonfly on a reed',
    'A, f/8, 1/500 or faster, target Insect',
    ['A, f/1.4, 1/500 or faster, target Human', 'M, f/8, 1 s, handheld, target Insect'],
    'Close up, depth of field is tiny, so f/8 helps. The reed sways, so keep the shutter fast.'
  ],
  [
    'A snowy street at noon',
    'A, f/8, ISO 100, compensation +1',
    ['A, f/8, ISO 100, compensation −2', 'A, f/8, ISO 6400, compensation −1'],
    'The meter turns white snow grey. Adding light keeps it white.',
    1
  ],
  [
    'A black cat on a dark sofa',
    'A, f/2, Auto ISO, compensation −1',
    ['A, f/2, Auto ISO, compensation +2', 'A, f/22, ISO 100, compensation −1'],
    'The meter turns a black cat grey. Taking light away keeps it black.',
    1
  ],
  [
    'Your dog running towards you on a beach',
    'S, 1/1000, AF-C, Tracking, target Animal',
    ['S, 1/1000, AF-S, Spot on the waves', 'S, 1/30, AF-C, Tracking, target Animal'],
    'The distance changes all the time, so AF-C with Tracking, and 1/1000 to stop the legs.',
    1
  ],
  [
    'Fireworks over a lake',
    'M, 4 s, f/11, ISO 100, MF, tripod',
    ['S, 1/1000, ISO 100, AF-C, tripod', 'A, f/1.8, Auto ISO, AF-C, handheld'],
    'The bursts draw their own lines during a few seconds. They are bright, so ISO 100 is enough.'
  ]
];
export const recipeGame = (host, api) => {
  const bag = shuffle(RECIPES.filter(r => !r[4]))
    .slice(0, 4)
    .concat(shuffle(RECIPES.filter(r => r[4])).slice(0, 4));
  return playRounds(
    host,
    api,
    8,
    (box, i, done) => {
      const r = bag[i];
      box.append(
        fromHtml(
          `<div class="card" style="margin-bottom:14px"><p class="soft" style="margin-bottom:4px">Which setup fits?</p><h2 class="h3" style="margin:0;font-size:clamp(21px,3vw,28px)">${r[0]}</h2></div>`
        )
      );
      choices(box, shuffle([r[1]].concat(r[2])), r[1], ok => done(ok, `${r[1]}. ${r[3]}`, r[0]), r[0]);
    },
    {
      id: 'recipe',
      end: (n, m) =>
        m.length
          ? `Think these through again: ${m.join('; ')}.${lessonLink('choose')}`
          : 'You could walk into any of these and start shooting.'
    }
  );
};
