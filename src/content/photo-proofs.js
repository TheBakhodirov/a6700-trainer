/* What a photo file can prove about an assignment for the real camera (REAL_MISSIONS in missions.js, by its id).
   Only settings and brightness: whether the right thing is sharp, only a person can see.
   {k: what is asked, is(x): true, false or null when the file does not say, has(x): the value in the photo, no(x): what to change, lost: said when the file does not say,
   tick: which of the three lines of the assignment this proves completely, counted from 0}
   x holds what readExif() found, and x.light what measureLight() counted, or null when the photo cannot be shown. */

import { apertureText, lengthOf, shutterText } from '../photos/settings.js';

const NOT_SAID = 'The file does not say.';
const known = (v, test) => (v ? test(v) : null);
const part = v => (v < 0.01 ? 'less than 1%' : Math.round(v * 100) + '%');

/* Cameras round their values, so a little more or less still counts. */
const faster = (n, no) => ({
  k: `1/${n} or faster`,
  is: x => known(x.t, t => t <= 1.1 / n),
  has: x => shutterText(x.t),
  no: () => no,
  lost: NOT_SAID
});
/* between two times in seconds, with what to do when it was too short and too long */
const between = (k, from, to, short, long) => ({
  k,
  is: x => known(x.t, t => t >= from * 0.9 && t <= to * 1.1),
  has: x => shutterText(x.t),
  no: x => (x.t < from ? short : long),
  lost: NOT_SAID
});
const isoUpTo = (n, no, tick) => ({
  k: n === 100 ? 'ISO 100' : `ISO ${n} or lower`,
  is: x => known(x.iso, v => v <= n),
  has: x => 'ISO ' + x.iso,
  no: () => no,
  lost: NOT_SAID,
  tick
});
const closed = (n, no) => ({
  k: `f/${n} or higher`,
  is: x => known(x.n, v => v >= n * 0.95),
  has: x => apertureText(x.n),
  no: () => no,
  lost: 'The file does not say. Some lenses do not tell the camera their f-number.'
});
/* The lowest f-number depends on the lens. The file names it for both ends of a zoom, and in between it lies somewhere between the two. */
function lowest(x) {
  if (!x.lens) {
    return 5.6;
  }
  const [from, , atWide, atLong] = x.lens;
  return x.f && x.f <= from * 1.05 ? atWide : Math.max(atWide, atLong);
}
const wideOpen = no => ({
  k: 'The lowest f-number',
  is: x => known(x.n, v => v <= lowest(x) * 1.15),
  has: x => apertureText(x.n),
  no: x => (x.lens ? `This lens opens to about ${apertureText(lowest(x))} here. ` : '') + no,
  lost: 'The file does not say. Some lenses do not tell the camera their f-number.'
});
const length = (k, from, to, short, long) => ({
  k,
  is: x => known(lengthOf(x), v => v >= from && v <= to),
  has: x => Math.round(lengthOf(x)) + ' mm',
  no: x => (lengthOf(x) < from ? short : long),
  lost: NOT_SAID
});
const NO_PICTURE = 'This browser cannot show the photo, so its light was not measured.';
const whiteUnder = (limit, k, no) => ({
  k,
  is: x => (x.light ? x.light.white <= limit : null),
  has: x => `Pure white: ${part(x.light.white)} of the photo`,
  no: () => no,
  lost: NO_PICTURE
});

const BY_HAND = 'A slower shutter easily shows shake. Go nearer to the light, or let ISO rise.';
const BASE_ISO = 'Set ISO to 100 yourself, because Auto ISO goes up when the light is low. On a tripod the shutter may be slow.';

export const PHOTO_PROOFS = {
  r1: [
    wideOpen('Open the aperture all the way and the room gets softer.'),
    length('30 mm or longer', 29, 999, 'Zoom in to about 50 mm and go close. That blurs the room more.'),
    faster(30, BY_HAND)
  ],
  r2: [
    {
      k: 'Exposure compensation at +1 or more',
      is: x => (x.mode === 1 || x.ec === undefined ? null : x.ec >= 0.95),
      has: x => (x.ec > 0 ? '+' : x.ec < 0 ? '−' : '') + Math.abs(+x.ec.toFixed(1)),
      no: () => 'The bright sky fools the meter and the subject gets dark. Try +1, then +2.',
      lost: 'The file does not say, or the photo was taken in M mode, where you set the brightness yourself.'
    },
    {
      k: 'f/5.6 or lower',
      is: x => known(x.n, v => v <= 5.9),
      has: x => apertureText(x.n),
      no: () => 'A lower f-number lets the background go soft, so the subject stands out.',
      lost: NOT_SAID
    }
  ],
  r3: [
    isoUpTo(3200, 'Open the aperture all the way, stay at the wide end and allow 1/15, because nothing moves.', 1),
    wideOpen('One lamp gives little light, so take in all you can.'),
    faster(15, 'Even with SteadyShot that is hard to hold still. Move the thing nearer to the lamp.')
  ],
  r4: [
    wideOpen('With a wide opening only a thin slice is sharp, and you see at once where it lies.'),
    length('30 mm or longer', 29, 999, 'Zoom in and go close. The peaking lines get thinner and easier to place.')
  ],
  r5: [
    isoUpTo(3200, 'Use the wide end of the zoom, where the lens opens furthest, and 1/15.', 1),
    between(
      'About 1/15',
      1 / 30,
      1 / 8,
      'That is easy to hold. Go down to 1/15 and see what SteadyShot can do.',
      'That is hard for anyone to hold still. Go back to 1/15.'
    ),
    {
      k: 'Bright enough',
      is: x => (x.light ? x.light.mean >= 45 : null),
      has: x => `Average brightness ${Math.round(x.light.mean)} of 255`,
      no: () => 'That is a dark photo. Allow a higher ISO, or go nearer to the lamp.',
      lost: NO_PICTURE
    }
  ],
  r6: [
    length(
      'About 50 to 85 mm',
      45,
      95,
      'Go to about 50 mm or longer and step back. From close by, a nose looks too large.',
      'That is longer than you need here. Come nearer, so that you can talk to each other.'
    ),
    faster(125, 'People never stand quite still. Set ISO AUTO Min. SS to 1/125.'),
    wideOpen('Open the aperture all the way, so the background steps back.')
  ],
  r7: [
    faster(125, 'People never stand quite still. Set ISO AUTO Min. SS to 1/125.'),
    wideOpen('A wide opening keeps ISO low beside the window.')
  ],
  r8: [
    closed(11, 'Three things at different distances need more depth. Close the aperture to f/11, or f/16 with a longer lens.'),
    isoUpTo(100, BASE_ISO)
  ],
  r9: [
    {
      k: 'Around f/8',
      is: x => known(x.n, v => v >= 7 && v <= 11.5),
      has: x => apertureText(x.n),
      no: x =>
        x.n < 7
          ? 'Close the aperture to f/8, so near and far are both sharp.'
          : 'Past f/11 the whole photo gets a little softer. Go back to f/8.',
      lost: NOT_SAID
    },
    isoUpTo(100, 'There is enough light before sunset. Set ISO 100 yourself and rest the camera on a wall if the shutter gets slow.'),
    whiteUnder(0.03, 'A sky with colour', 'Part of the sky has probably lost its colour. Set exposure compensation to −1 and compare.')
  ],
  r10: [
    isoUpTo(6400, 'Set ISO AUTO Maximum to 6400 and look for a brighter street or a shop window.', 2),
    faster(60, 'People who walk get smeared, and your hands show. Set ISO AUTO Min. SS to 1/60.'),
    {
      k: 'Still looks like night',
      is: x => (x.light ? x.light.mean < 100 : null),
      has: x => `Average brightness ${Math.round(x.light.mean)} of 255`,
      no: () => 'That is bright for a night. Set exposure compensation to −1.',
      lost: NO_PICTURE
    }
  ],
  r11: [
    faster(1000, 'Hands and paws move faster than the body. Set 1/1000 in S mode.'),
    length('35 mm or longer', 33, 999, 'Zoom to about 50 mm, so the runner fills the frame.')
  ],
  r12: [faster(500, 'Paws need 1/500, even at a walk. Set it in S mode and let Auto ISO do the rest.')],
  r13: [
    faster(125, 'Faces and hands move at a table. Set ISO AUTO Min. SS to 1/125.'),
    wideOpen('In the evening every bit of light counts.'),
    isoUpTo(12800, 'Set ISO AUTO Maximum to 12800, and move closer at the wide end.')
  ],
  r14: [
    between(
      'About 1/2 second',
      1 / 4,
      1,
      'That freezes the water. Set 1/2 second in S mode, on a tripod.',
      'That turns the water into fog. Set 1/2 second in S mode.'
    ),
    isoUpTo(100, 'A higher ISO only makes the photo brighter. Set it to 100.'),
    whiteUnder(0.01, 'Almost nothing pure white', 'If that is the water, wait for less light, close the aperture or use an ND filter.')
  ],
  r15: [
    closed(16, 'Lamps become stars only through a small opening. Set f/16.'),
    isoUpTo(100, BASE_ISO, 2),
    between(
      'One second or longer',
      1,
      60,
      'At f/16 and ISO 100 a street needs several seconds. Check that the photo is bright enough.',
      'Up to 30 seconds is enough here.'
    )
  ],
  r16: [
    between(
      'About 10 to 20 seconds',
      8,
      30,
      'The trails end inside the frame. Set 10 seconds in M mode.',
      'Up to 30 seconds is enough here.'
    ),
    closed(11, 'Close the aperture to f/11, so the lamps do not burn out during the long time.'),
    isoUpTo(100, 'Set ISO to 100 yourself, because the long time already gives light.'),
    whiteUnder(0.05, 'Only little pure white', 'More than the lamps is burnt out. Go to f/16 or take less time.')
  ],
  r17: [
    between(
      'About 1/30',
      1 / 60,
      1 / 15,
      'The background stays sharp, so nothing looks fast. Set 1/30 in S mode.',
      'At that time the rider gets smeared too. Set 1/30 in S mode.'
    ),
    length(
      'About 35 to 50 mm',
      30,
      60,
      'Zoom in to 35 or 50 mm. The background then moves faster through the frame.',
      'A long lens is hard to turn evenly. Start with 35 to 50 mm.'
    )
  ],
  r18: [
    between('8 seconds or longer', 8, 3600, 'That still shows waves. Take 8 seconds or longer, with an ND filter or after sunset.', ''),
    isoUpTo(100, 'Set ISO to 100. The time can then be longer.')
  ],
  r19: [
    {
      k: 'M mode',
      is: x => known(x.mode, m => m === 1),
      has: x => ({ 1: 'M mode', 2: 'P mode', 3: 'A mode', 4: 'S mode' })[x.mode] || 'Another mode',
      no: () => 'Turn the mode dial to M, and take ISO out of Auto.',
      lost: NOT_SAID
    },
    faster(1000, 'Set 1/1000, and pay for it with ISO.'),
    wideOpen('The lowest f-number keeps ISO as low as it can be.')
  ]
};
