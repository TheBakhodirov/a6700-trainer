/* What the trainer says about a photo. */

import { focalsFor } from '../camera/focals.js';
import { GOALS } from '../content/goals.js';
import { Sim } from '../engine/index.js';
import { lowerFirst } from '../lib/lower-first.js';
import { frameAt, onThird } from './photo-of-the-day.js';

/* A length in mm has to be one that the prime lenses have, because they are on the camera at first. With another lens, a try that names a length it does not have is left out. */
export const NEXT_TRIES = {
  cafe: [
    'Tap the teacup and press again. The settings stay, the story changes.',
    'Try f/8 and count how many things are sharp now.',
    'Zoom to 50 mm and move the frame until the flowers stand behind the camera.',
    'Under Picture, set white balance to Tungsten and compare the two photos.'
  ],
  portrait: [
    'Wait until Ella looks at you, then press.',
    'Zoom to 85 mm and place her on the right third.',
    'Go from f/1.4 to f/8 and watch the trees come back.',
    'A cloud changes the light every few seconds. Watch what the camera does about it.'
  ],
  fox: [
    'Catch the wings at the very top.',
    'Under Lens, pan with the gull at 1/60 and let the harbour streak.',
    'Zoom to 135 mm and keep it in the frame.',
    'Leave room in front of the gull, so it has somewhere to fly.'
  ],
  sea: [
    'Tripod, 6-stop filter, 8 seconds: the water turns to glass.',
    'Try 1/2 second. The waves keep their shape.',
    'Set white balance to Shade for a warmer evening.',
    'Close to f/11 and compare the far shore.'
  ],
  night: [
    'Tripod and 10 seconds: the cars become lines.',
    'f/16 turns the lamps into stars.',
    'Dial exposure compensation to −1.3. Night may look like night.',
    'Press when no car is in sight, then when two are.'
  ],
  birthday: [
    'Tap the candles, then the bear, and compare.',
    'Set white balance to Tungsten and see the cake lose its orange.',
    'Zoom to 85 mm on the candles at f/1.4.',
    'Turn exposure compensation down until only the candles tell the story.'
  ],
  window: [
    'Expose for the garden and let the plant become a shape.',
    'Dial exposure compensation to +1.7 and see the leaves again.',
    'Tap the teacup at f/1.4.',
    'Wait for a cloud. The contrast gets easier.',
    'Under Exp. comp., set metering to Spot. Tap the garden, then the pot, and compare.'
  ],
  lookout: [
    'Under Lens, mount a real 70-350 or 200-600 and look for the owl again.',
    'Find the raven: tap it, then zoom in.',
    'Zoom all the way out. The valley is a photo too.',
    'Wait until the owl glances your way.'
  ],
  lounge: [
    'Under Lens, choose the f/2.8 zoom and go to 10 mm. The whole room fits.',
    'Set white balance to Tungsten and see the walls turn cream.',
    'At 24 mm, move the frame until the floor lamp is in the photo too.',
    'Tripod, f/11 and ISO 100: every corner sharp, without grain.'
  ],
  bedroom: [
    'Tripod, f/8, Bracketing 2 EV, 5 photos: join them, and the sea comes back.',
    'Set compensation to −3. The room goes dark and the view comes out.',
    'Under Exp. comp., set metering to Spot. Tap the sea, then the bed, and compare.',
    'Under Lens, choose the f/2.8 zoom, go to 35 mm and look for a small picture in the room.'
  ],
  bike: [
    'Under Lens, pan with the cyclist at 1/30. The street turns into lines.',
    'Zoom out to 24 mm and press while the cyclist is on the left, with free road ahead.',
    'Pan once more at 1/15. The spokes disappear and the wheels look faster.',
    'Zoom to 85 mm and wait for the face. At this length you need 1/1000.'
  ],
  living: [
    'Tripod, f/8, Bracketing 2 EV, 5 photos: join them, and the garden comes back.',
    'By hand at 10 mm and f/5.6: even 1/15 stays sharp.',
    'Under Lens, choose the f/2.8 zoom, go to 35 mm and tap the cushions.',
    'Tap the chess board and make it the main subject.'
  ],
  snow: [
    'Dial compensation back to 0. The snow turns grey.',
    'Wait until Tibu looks at you, then press.',
    'Under Picture, try Daylight: in the shade, snow turns blue.',
    'Zoom to 85 mm at f/2 and let the forest melt behind him.'
  ],
  harbour: [
    'Tripod, f/8 and ISO 100: the ripples go and the tower stands on its head in the water.',
    'f/16 turns the lamps into stars.',
    'Zoom to 85 mm, drag the frame down to the binoculars and tap them. At f/1.4 the lamps in the water become soft discs.',
    'Dial exposure compensation to −0.7. The sky turns a deeper blue.'
  ],
  falls: [
    'Tripod, 6-stop filter, 1 second: the water turns to silk.',
    'Now at 1/500. The drops stand still in the air.',
    'Zoom to 35 mm, drag the frame down to the fern and tap it. At f/1.4 the waterfall becomes a soft veil.',
    'Under Picture, try Daylight: in the shade everything turns blue.'
  ],
  bloom: [
    'Go to the nearest distance and open to f/2.8. What is still sharp?',
    'Tap the wing, then the head, and compare the two photos.',
    'Close to f/11 and step back a little, until head and wing are both sharp.',
    'Under Lens, take the kit zoom and go as near as it can focus.'
  ],
  stars: [
    'Under Focus, switch to manual, turn the magnifier on and see what the ring does to a star.',
    'Go to 35 mm and 30 seconds. The stars become short lines.',
    'Under Lens, choose the f/2.8 zoom and go to 10 mm. More of the Milky Way fits.',
    'At 16 mm and f/2, find the focus that keeps both the tree and the stars sharp.'
  ],
  breakfast: [
    'Under Light, put the lamp behind the table and look at the honey.',
    'Move the lamp to one side, then to the front. Watch the crust of the croissant.',
    'Make the lamp large and compare the edge of the shadows.',
    'With the lamp at one side, add the white card and look into the shadows.',
    'Tap the copper pot at f/2 and let the croissant go soft.'
  ],
  blackcam: [
    'Under Light, put a second lamp behind the camera. Watch the paper around it.',
    'Under Light, switch the main light off and see what the second one does alone.',
    'Under Light, choose Backdrop and try the blue film. The camera keeps its own colour.',
    'With the main light at one side, add the white card and look at the dark half.',
    'Tap the strap at f/2.8. The camera behind it goes soft.'
  ],
  goldwatch: [
    'Under Light, put a small lamp in front. The dot in the glass is the lamp.',
    'Under Light, make the lamp large and move it round. Watch how the gold rim changes.',
    'With the lamp at the left, add the white card. The rim mirrors that, too.',
    'Under Light, choose Backdrop and try amber film with the bright light.',
    'Tap the watch at f/2 and see how thin the sharp zone is so near.'
  ],
  perfume: [
    'Under Light, switch the main light off and light only the backdrop. The edges turn dark.',
    'Under Light, switch the backdrop off and put the lamp behind the bottle. The edges light up.',
    'Under Light, move a small lamp round the bottle until the golden name shines.',
    'Under Light, choose magenta film for the backdrop. The glass takes its colour.',
    'Under Light, add a weak second light with amber film. The glass turns warm.'
  ],
  camp: [
    'Under Light, go to midday and take the same photo again. Compare the shadows.',
    'Under Light, wait for the blue hour. Then the lantern does the work.',
    'Under Picture, try Shade: the evening gets warmer still.',
    'Zoom to 50 mm, drag the frame to the lantern and open to f/1.4.'
  ],
  campnoon: [
    'Under Light, go to the golden hour and take the same photo again. Compare the shadows.',
    'Zoom to 50 mm and look for the shape of the hat. The high sun hides it.',
    'Close to f/11: at noon there is light enough to keep everything sharp by hand.',
    'Dial exposure compensation to −0.7 and see the colours get stronger.'
  ],
  campblue: [
    'Tripod, f/8 and ISO 100: a long exposure, and no grain in the sky.',
    'Dial exposure compensation to −1. The lantern keeps its flame and the hills turn into shapes.',
    'Under Picture, try Tungsten: the evening turns a deeper blue.',
    'Under Light, go back to midday. The same lantern now does nothing.'
  ],
  lion: [
    'Tap the eye that is nearer, then the other one, at 85 mm and f/2. Compare the two photos.',
    'Go back to 24 mm at f/8. Now the photo also shows where the lion stands.',
    'Tap the white horse and make it the subject.',
    'Dial compensation to −1. The dark side of the bronze gets more mood.'
  ],
  ukulele: [
    'Under Exp. comp., set metering to Spot. Tap the ukulele, then the curtain, and compare.',
    'Zoom to 85 mm and tap the microphone.',
    'At 50 mm, dial compensation to 0 and see what the dark hall does to the wood.',
    'Zoom to 135 mm at f/2.8 and look how soft the curtain gets.'
  ]
};
const nextTryAt = {};
/* “Zoom to 85 mm”: does the lens on the camera go there? A try that begins with another lens always works. */
const canZoom = c => t => {
  const length = !/^Under Lens, (choose|mount)/.test(t) && t.match(/(\d+) mm/);
  return !length || focalsFor(c).includes(+length[1]);
};
export function reviewWords(x, sh) {
  // returns [what worked, what to try]
  const c = x.c;
  const s = x.s;
  const sub = x.sub;
  const L = x.rev.list;
  const by = k => L.find(l => l.k === k);
  const bad = L.filter(l => l.v < 1).sort((a, b) => a.v - b.v)[0];
  const { u, v } = frameAt(x);
  const z = Sim.crop(c).z;
  const Sn = sub.n[0].toUpperCase() + sub.n.slice(1);
  const main = sub.z === Sim.mainSubject(c).z;
  const sharp = (by('Focus') || {}).v === 1; // no word about focus when the subject is not in the photo
  const W = [];
  const T = [];
  const { tone, trails } = c.asks || {};
  if (tone && by('Brightness').v === 1) {
    W.push(by('Brightness').m);
  }
  if (main && s.moment && c.pose === s.moment[0] && sharp) {
    W.push(s.moment[1]);
  }
  if (main && s.looks && by('Focus')) {
    // Drops, flow and silk are three good photos of the same water, so the comment names the one it sees
    W.push(s.looks.find(([time]) => x.r.Tv <= time)[1]);
  }
  if (s.view && c.f <= s.view[0] && s.view[1].every(k => x.seen(k) && x.at(k) < 1) && by('Steadiness').v === 1) {
    // Whoever photographs the place wants to hear about the place, not about an eye in it
    W.push(s.view[2]);
  }
  if (s.passes && !main && !c.pan && x.b.motion > 0.5 && x.across('main') > 0 && x.across('main') < 1 && by('Steadiness').v === 1) {
    W.push(`${s.who[0].toUpperCase() + s.who.slice(1)} passed and left no trace.`);
  }
  if (by('Brightness').why) {
    W.push(by('Brightness').why);
  }
  if (by('Motion') && by('Motion').v === 1 && (c.pan || s.move > 4)) {
    // freezing something this fast is worth a word
    W.push(by('Motion').m);
  }
  // White is only white without a colour cast: Daylight makes snow blue, Shade makes it yellow
  if (s.white && Math.abs(x.r.off) <= 1 && Math.abs(s.wbm[c.wb]) < 1) {
    W.push(`${s.white} is white and still has detail.`);
  }
  if (by('Star rays')) {
    W.push(`The lamps became stars with ${x.b.rays} rays.`);
  }
  if (by('Stars') && by('Stars').v === 1 && sharp) {
    W.push(trails ? by('Stars').m : 'Every star is a point.');
  }
  if (c.joined && by('Steadiness').v === 1) {
    const bright = Object.entries(s.subs || {}).find(([k, t]) => t.ev && x.seen(k) && Math.abs(x.light(k)) <= 2);
    if (bright && Math.abs(x.light('main')) <= 2) {
      W.push(`Joined, the photo keeps both: ${Sim.mainSubject(c).n} and ${bright[1].n}.`);
    }
  }
  if (s.water && !s.looks && x.r.Tv > 5) {
    W.push(s.water === 1 ? 'The waves have melted into mist.' : 'The ripples have gone. The harbour lies still.');
  }
  if (s.cars && x.r.Tv > 5) {
    W.push('The cars drew their own way through the street.');
  }
  if (sharp && x.b.bg > 0.024) {
    W.push(`${Sn} ${sub.pl ? 'are' : 'is'} sharp and the background melts away.`);
  }
  if (z > 1.2 && c.cx != null && onThird(x) && sharp && !sub.points) {
    W.push(`${Sn} on a third, with room beside ${sub.pl ? 'them' : 'it'}: good framing.`);
  }
  if (sharp && !bad) {
    // where people choose the light, they want to hear about the light
    if (GOALS.glow(x) && sub === s.subs?.honey) {
      W.push('The light comes through the honey, and it glows.');
    } else if (GOALS.crust(x) && main) {
      W.push('The light grazes the crust, so every layer shows.');
    } else if (s.light) {
      W.push(s.light);
    }
  }
  if (sharp) {
    W.push(`${Sn} ${sub.pl ? 'are' : 'is'} sharp.`);
  }
  if (by('Brightness').v === 1) {
    W.push('The brightness is right.');
  }
  if (by('Steadiness').v === 1) {
    W.push('Your hands were steady enough.');
  }
  W.push('You pressed the button. That is where every photo starts.');
  if (bad && s.white && bad.k === 'Brightness' && !tone) {
    T.push(`${s.white} ${x.r.off < 0 ? 'turned grey' : 'lost its detail'}. ${bad.m} ${bad.fix}`);
  } else if (bad) {
    T.push(`${bad.k === 'Focus' && bad.fix ? '' : bad.m + ' '}${bad.fix || ''}`.trim() || bad.m);
  } else if (!x.here && c.area === 'wide') {
    // whoever tapped another place wanted that place, so there is nothing to correct
    T.push(`${Sn} ${sub.pl ? 'are' : 'is'} not in the photo. Move the frame, or tap what you want to show.`);
  } else if (x.here && !sub.points && (u < 0.05 || u > 0.95 || v < 0.05 || v > 0.95)) {
    T.push(`${Sn} ${sub.pl ? 'are' : 'is'} cut off by the edge. Move the frame a little.`);
  } else if (!sub.points && z > 1.5 && Math.abs(u - 0.5) < 0.05 && c.cx != null) {
    T.push(
      `${Sn} ${sub.pl ? 'sit' : 'sits'} right in the middle. Move the frame until ${sub.pl ? 'they are' : 'it is'} a third of the way in.`
    );
  }
  if (!T.length) {
    const N = (NEXT_TRIES[c.scene] || []).filter(canZoom(c));
    const i = (nextTryAt[c.scene] = ((nextTryAt[c.scene] == null ? -1 : nextTryAt[c.scene]) + 1) % (N.length || 1));
    T.push(N[i] || 'Change one dial and take it again.');
  }
  return [W[0], T[0]];
}
/* What a brief still lacks. The hint is not part of it, because one asks for it. Two checks are enough to begin with: this has to fit above the dial of a small phone, and the checks themselves show all. */
export function notYet(brief, x) {
  if (x.b.gone) {
    return Sim.notThere(x.sub);
  }
  const L = brief.k.filter(k => !k[1](x)).map(k => lowerFirst(k[0]));
  const rest = L.length - 2;
  return `Not yet: ${L.slice(0, 2).join(', ')}${rest > 0 ? `, and ${rest} more` : ''}.`;
}
export const reviewList = L =>
  `<ul>${L.map(l => `<li class="${l.v === 1 ? '' : l.v ? 'h' : 'n'}"><b>${l.k}</b><span>${l.m}${l.fix ? `<em>${l.fix}</em>` : ''}</span></li>`).join('')}</ul>`;
