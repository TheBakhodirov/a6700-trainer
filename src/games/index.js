/* Every game. Each game is start(host, api) and may return a function that stops it. api.end(score, text) ends it. */

import { buttonsGame } from './buttons.js';
import { detectGame } from './detective.js';
import { eyeGame } from './eyeball.js';
import { frameGame } from './framing.js';
import { gullGame } from './gull.js';
import { meterGame } from './meter.js';
import { recipeGame } from './recipe.js';
import { stopsGame } from './stops.js';

export const PLAY = {
  stops: stopsGame,
  meter: meterGame,
  detect: detectGame,
  eye: eyeGame,
  recipe: recipeGame,
  buttons: buttonsGame,
  frame: frameGame,
  fox: gullGame
};
for (const k in PLAY) {
  // every game can start again from inside (api.again), and comes into view on a small screen
  const run = PLAY[k];
  PLAY[k] = (host, api) => {
    let stop;
    const again = () => {
      if (stop) {
        stop();
      }
      host.textContent = '';
      stop = run(host, Object.assign({}, api, { again }));
      if (innerHeight < 760) {
        host.scrollIntoView({ block: 'start' });
      }
    };
    again();
    return () => {
      if (stop) {
        stop();
      }
    };
  };
}
