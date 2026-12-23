/* Eyeball the setting: guess how a photo was made. */

import { drawInto } from '../camera/draw-into.js';
import { Sim } from '../engine/index.js';
import { choices, photoBox, playRounds } from './kit.js';
import { $, fromHtml } from '../lib/dom.js';
import { pick } from '../lib/random.js';
import { lessonLink } from '../progress/lessons.js';

const EYE_TOPICS = {
  ap: ['aperture', 'ap'],
  sh: ['shutter speed', 'fast'],
  fl: ['focal length', 'focal'],
  long: ['long exposures', 'slow'],
  wb: ['white balance', 'wb']
};
export const eyeGame = (host, api) =>
  playRounds(
    host,
    api,
    8,
    async (box, i, done) => {
      const t = ['ap', 'sh', 'fl', 'long', 'ap', 'wb', 'sh', 'fl'][i];
      const v = photoBox(box);
      let c;
      let opts;
      let right;
      let q;
      let why;
      if (t === 'ap') {
        const L = i ? [3, 9, 15, 21] : [3, 12, 21];
        const n = pick(L);
        c = { scene: i ? 'cafe' : 'portrait', mode: 'A', N: n, bias: 0, tripod: true, auto: false, S: 0, f: i ? 35 : 50 };
        opts = L.map(x => Sim.apertures[x - 3].s);
        right = Sim.apertures[n - 3].s;
        q = 'Which aperture?';
        why = 'Look at the background blur: a smaller f-number means more of it.';
      }
      if (t === 'sh') {
        const L = i < 4 ? [12, 21, 33] : [12, 18, 24, 33];
        const n = pick(L);
        c = { scene: 'fox', mode: 'S', T: n, af: 'C', bias: 0, tripod: true };
        opts = L.map(x => Sim.shutters[x + 15].s);
        right = Sim.shutters[n + 15].s;
        q = 'Which shutter speed?';
        why = 'Judge the length of the smear on the gull.';
      }
      if (t === 'fl') {
        const s = i < 4 ? 'portrait' : 'night';
        const L = s === 'portrait' ? [35, 50, 90] : [24, 35, 60];
        const n = pick(L);
        c = { scene: s, mode: 'A', N: 15, f: n, bias: 0, tripod: true };
        opts = L.map(x => x + ' mm');
        right = n + ' mm';
        q = 'Which focal length?';
        why = 'A longer lens shows a narrower slice of the same view.';
      }
      if (t === 'long') {
        const L = [21, 3, -9];
        const n = pick(L);
        c = { scene: 'sea', mode: 'S', T: n, nd: n < 0 ? 6 : n < 10 ? 3 : 0, tripod: true, auto: true, bias: 0 };
        opts = L.map(x => Sim.shutters[x + 15].s.replace('"', ' s'));
        right = Sim.shutters[n + 15].s.replace('"', ' s');
        q = 'Which shutter speed?';
        why = 'Water freezes at fast speeds, streaks around half a second and turns to mist after several seconds.';
      }
      if (t === 'wb') {
        const L = [
          ['Tungsten', -6],
          ['Daylight', -1],
          ['Shade', 4]
        ];
        const n = pick(L);
        c = { scene: 'cafe', mode: 'A', N: 6, wb: n[1], tripod: true };
        opts = L.map(x => x[0]);
        right = n[0];
        q = 'Which white balance preset?';
        why = 'Tungsten cools the photo and Shade warms it.';
      }
      await drawInto($('canvas', v), Sim.make(c));
      $('.msg', v).textContent = '';
      box.append(fromHtml(`<h2 class="h3">${q}</h2>`));
      choices(box, opts, right, ok => done(ok, `It was ${right}. ${why}`, t), q);
    },
    {
      id: 'eye',
      end: (n, m) =>
        m.length
          ? `Practise next: ${m.map(x => EYE_TOPICS[x][0]).join(', ')}.${lessonLink(EYE_TOPICS[m[0]][1])}`
          : 'You read settings straight from the picture.'
    }
  );
