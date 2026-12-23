/* The list of games. */

/* Eight short games. Each: start(host, api) -> optional cleanup. api.end(score, text) */
export const GAMES = [
  { id: 'detect', t: 'Photo detective', d: 'A photo went wrong. Name the cause.', im: 'fox', rec: v => v + ' of 8' },
  { id: 'meter', t: 'Meter rush', d: 'Balance as many exposures as you can in 60 seconds.', im: 'portrait', rec: v => v + ' balanced' },
  { id: 'eye', t: 'Eyeball the setting', d: 'Guess the setting from the photo alone.', im: 'cafe', rec: v => v + ' of 8' },
  { id: 'fox', t: 'Gull chase', d: 'Keep autofocus on a flying gull.', im: 'fox', rec: v => v + '% sharp' },
  { id: 'stops', t: 'Stop swap', d: 'Trade stops in your head against the clock.', im: 'sea', rec: v => v + ' right' },
  { id: 'buttons', t: 'Button hunt', d: 'Find a6700 controls by what they do.', im: 'body', rec: v => v + ' found' },
  { id: 'frame', t: 'Frame it', d: 'Compose to an editor’s request.', im: 'pano', rec: v => v + ' points' },
  { id: 'recipe', t: 'Recipe match', d: 'Pick the right setup for the situation.', im: 'night', rec: v => v + ' of 8' }
];
