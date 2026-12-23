/* Assignments away from the simulator: with a phone, and later with the real camera. */

import { BRIEFS } from './briefs.js';

export const PHONE_MISSIONS = [
  [
    'm1',
    'Light',
    'Eight sides of a cup',
    'Put one cup by a window. Photograph it from eight directions.',
    ['Eight photos', 'Picked the most dramatic one', 'Can say where the light was']
  ],
  [
    'm2',
    'Light',
    'Golden and grey',
    'Photograph the same corner at golden hour and at midday.',
    ['Same framing twice', 'Compared shadow length', 'Compared colour']
  ],
  [
    'm3',
    'Light',
    'Shadow is the subject',
    'Make a photo where a shadow is more interesting than the thing casting it.',
    ['Shadow fills a third of the frame', 'No distracting edges']
  ],
  [
    'm4',
    'Light',
    'Backlit outline',
    'Place a person or plant between you and the sun. Expose for the glowing edge.',
    ['Bright rim visible', 'Tried darker and brighter versions']
  ],
  [
    'm5',
    'Light',
    'One lamp',
    'Turn off all lights except one lamp. Photograph a face or an object.',
    ['Only one light', 'Moved the lamp at least twice']
  ],
  [
    'm6',
    'Composition',
    'Ten steps',
    'Pick a boring object. Take ten photos, moving at least one step each time.',
    ['Ten different angles', 'One from the floor', 'One from above']
  ],
  [
    'm7',
    'Composition',
    'Frame in a frame',
    'Shoot through a doorway, window, branches or arms.',
    ['Clear frame around the subject', 'Subject readable']
  ],
  [
    'm8',
    'Composition',
    'Follow the line',
    'Find three lines that lead to a subject: road, rail, shadow.',
    ['Three photos', 'Line ends at something interesting']
  ],
  ['m9', 'Composition', 'Empty space', 'Leave at least two thirds of the frame empty.', ['Tiny subject', 'Clean background']],
  [
    'm10',
    'Composition',
    'Lead room',
    'Photograph a walker or cyclist with space in front of them, then behind.',
    ['Both versions', 'Decided which feels right']
  ],
  [
    'm11',
    'Composition',
    'Edge patrol',
    'Take five photos and check all four edges before each press.',
    ['No cut-off feet or poles', 'Moved to fix at least one']
  ],
  [
    'm12',
    'Composition',
    'Symmetry',
    'Find a perfectly symmetrical view and centre it exactly.',
    ['Vertical lines straight', 'Centre is truly centre']
  ],
  [
    'm13',
    'Focus',
    'Real blur',
    'Without portrait mode, get as close as focus allows with a distant background.',
    ['Background clearly soft', 'Subject sharp when zoomed in']
  ],
  [
    'm14',
    'Focus',
    'Three layers',
    'Something near, something in the middle, something far.',
    ['Three clear layers', 'Tapped to focus on the middle one']
  ],
  [
    'm15',
    'Focus',
    'Eyes first',
    'Portrait of a person or pet with the nearest eye perfectly sharp.',
    ['Zoomed in to check', 'Eye level with the subject']
  ],
  ['m16', 'Time', 'Freeze it', 'Freeze splashing water or a jump in bright light.', ['Droplets or feet are crisp', 'Used burst']],
  [
    'm17',
    'Time',
    'Let it flow',
    'Use long exposure or night mode on water or traffic, with the phone resting on something.',
    ['Still parts are sharp', 'Moving parts streak']
  ],
  [
    'm18',
    'Time',
    'The moment after',
    'Photograph someone and keep shooting five seconds after they relax.',
    ['Kept a frame from after the pose']
  ],
  [
    'm19',
    'Time',
    'Wait for it',
    'Choose a good background and wait up to ten minutes for someone to walk into it.',
    ['Background chosen first', 'One person in the right place']
  ],
  ['m20', 'Exposure', 'Too dark on purpose', 'Drag exposure down until only the brightest shape remains.', ['Strong silhouette or shape']],
  [
    'm21',
    'Exposure',
    'White on white',
    'Photograph something white on white and keep it white, not grey.',
    ['Raised exposure by hand', 'Texture still visible']
  ],
  [
    'm22',
    'Exposure',
    'Read your numbers',
    'Find ISO and shutter speed for five photos in your gallery.',
    ['Five written down', 'Darkest scene had the highest ISO?']
  ],
  ['m23', 'Colour', 'Two colours', 'Build a frame with only two main colours.', ['Nothing else distracts']],
  ['m24', 'Colour', 'Blue hour', 'Photograph lit windows 20 to 40 minutes after sunset.', ['Sky is blue, not black', 'Phone braced']],
  [
    'm25',
    'Colour',
    'See in black and white',
    'Shoot one hour in black and white mode.',
    ['Five frames', 'Best one has strong light and dark']
  ],
  [
    'm26',
    'Story',
    'Five-frame story',
    'Tell a story in five photos: place, person, detail, action, end.',
    ['All five', 'Makes sense without words']
  ],
  ['m27', 'Story', 'Hands at work', 'Photograph someone’s hands doing what they are good at.', ['Asked first', 'Hands fill the frame']],
  ['m28', 'Story', 'My street', 'Ten photos within 100 metres of home.', ['Ten photos', 'Three you would show']],
  ['m29', 'Story', 'One lens day', 'Use only 2× or 3× all day.', ['Never pinched to zoom', 'Moved your feet']],
  [
    'm30',
    'Story',
    'Best three',
    'Pick your best three photos from this month and write one line about each.',
    ['Three chosen', 'Three reasons']
  ]
];
/* Assignments for the real a6700, from easy to hard. {id, t title, d what to photograph, set suggested settings (read after “Start with”), ok: [three things to check in the photo], b: id of the studio brief it repeats} */
export const REAL_MISSIONS = [
  {
    id: 'r1',
    t: 'One cup by the window',
    b: 'b7',
    d: 'Put a cup near a window, with at least a metre of empty room behind it. Make the cup the only sharp thing in the photo.',
    set: 'A mode at the lowest f-number, Auto ISO, AF-S and a Spot on the nearest rim. A prime at f/1.8 blurs the room easily. With a 16-50 or 18-135 mm zoom, zoom in to about 50 mm and go as close as the lens will focus, because closeness makes the blur that f/5.6 cannot.',
    ok: ['Enlarged, the nearest rim is sharp', 'The room behind is clearly soft', 'Nothing is smeared by shake']
  },
  {
    id: 'r2',
    t: 'Bright against the sky',
    b: 'b1',
    d: 'Photograph a person, a plant or a statue outdoors with bright sky behind it. The subject should look bright, not like a shadow. Keep the sun itself out of the frame.',
    set: 'A mode at the lowest f-number, Auto ISO and exposure compensation at +1, because the bright sky fools the meter. Take a second photo at +2 and compare. With a bright prime in strong light the shutter may reach its limit of 1/4000 and blink. Then close the aperture to f/2.8 or f/4.',
    ok: [
      'The subject is bright enough to show detail',
      'Enlarged, the subject is sharp and not the background',
      'You can say which compensation worked better'
    ]
  },
  {
    id: 'r3',
    t: 'Quiet corner at home',
    b: 'b3',
    d: 'In the evening, photograph something that stands still in the light of one lamp. Hold the camera in your hands.',
    set: 'A mode at the lowest f-number, SteadyShot on, Auto ISO, and ISO AUTO Min. SS at 1/15, because nothing moves. With a kit zoom, stay at its wide end, where it opens to f/3.5. A prime at f/1.8 will use a much lower ISO.',
    ok: ['Enlarged, fine edges or letters are sharp', 'ISO stayed at 3200 or lower', 'You held the camera by hand']
  },
  {
    id: 'r4',
    t: 'Focus by hand',
    b: 'b13',
    d: 'Stand three small things at different distances. Focus on the middle one yourself.',
    set: 'A mode at the lowest f-number, Focus Mode MF, Peaking Display on. Turn the focus ring slowly past the sharp point and back again. A prime gives thin peaking lines that are easy to place. With a kit zoom, zoom in and go close to see them move. The 16-50 mm has one ring for both jobs, so zoom with the small lever on its side.',
    ok: [
      'Enlarged, the middle thing is the sharpest',
      'You found the point by turning past it and back',
      'You tried all three things in turn'
    ]
  },
  {
    id: 'r5',
    t: 'Kit lens after dark',
    b: 'b12',
    d: 'Indoors at night, photograph something that does not move, five times in a row, by hand.',
    set: 'S mode at 1/15, Auto ISO, SteadyShot on, zoom at the wide end, because a kit zoom opens to f/3.5 there and only to f/5.6 when zoomed in. If you have a prime, use A mode at f/4 to feel the same limit.',
    ok: ['Enlarged, at least three of the five are sharp', 'ISO stayed at 3200 or lower', 'The photo is bright enough without editing']
  },
  {
    id: 'r6',
    t: 'A portrait from further back',
    b: 'b11',
    d: 'Photograph one person from the waist up, standing about three metres away. Ask first.',
    set: 'A mode at the lowest f-number, AF-C, recognition on Human, and ISO AUTO Min. SS at 1/125, because people never stand quite still. Use 50 mm on a 16-50, about 85 mm on an 18-135, or a 56 mm prime. Add a little compensation if the background is bright.',
    ok: ['Enlarged, the nearest eye is sharp', 'Nothing grows out of the head', 'The face is as bright as you want it']
  },
  {
    id: 'r7',
    t: 'Face by the window',
    b: 'b18',
    d: 'Stand someone beside a window indoors, then in front of it. Keep the face bright both times.',
    set: 'A mode at the lowest f-number, AF-C with recognition on Human, ISO AUTO Min. SS at 1/125. Beside the window, start with no compensation. In front of it, start at +1, because the bright glass fools the meter. A prime keeps ISO lower than a kit zoom.',
    ok: ['The face is bright in both photos', 'Enlarged, the nearest eye is sharp', 'You can say which direction of light you prefer']
  },
  {
    id: 'r8',
    t: 'Three things, all sharp',
    b: 'b8',
    d: 'Line up three things on a table, one near, one in the middle and one further away. Get all three sharp.',
    set: 'A mode at f/11, ISO 100, the wide end of your zoom, and a Spot on the middle thing. That needs a slow shutter, so stand the camera on a tripod or a pile of books, turn SteadyShot off and use the 2 second self-timer. With a 30 mm or longer prime, step back and use f/16.',
    ok: ['Enlarged, the nearest thing is sharp', 'Enlarged, the furthest thing is sharp', 'ISO is 100 and nothing is shaken']
  },
  {
    id: 'r9',
    t: 'A postcard of your town',
    b: 'b10',
    d: 'Find a view with something near and something far. Go in the last hour before sunset.',
    set: 'A mode at f/8, where most lenses are crispest, ISO 100, AF-S with a Spot on something about a third of the way into the scene, and White Balance on Cloudy to keep the warmth. Use the wide end of a zoom. With a prime, move until the view fits. If the shutter gets slower than 1/30, rest the camera on a wall.',
    ok: ['Enlarged, near and far are both sharp', 'The sky has colour and is not plain white', 'The horizon is level']
  },
  {
    id: 'r10',
    t: 'The street after dark',
    b: 'b9',
    d: 'Walk a lit street after sunset and take one photo by hand that still feels like night. Stay off the road.',
    set: 'A mode at the lowest f-number, ISO AUTO Min. SS at 1/60, ISO AUTO Maximum at 6400, and exposure compensation at −1, because the meter tries to turn night into day. A kit zoom needs its wide end and the light of a shop window. A prime can go into darker streets.',
    ok: ['The photo looks like night, and you can still read it', 'Enlarged, signs or windows are sharp', 'ISO stayed at 6400 or lower']
  },
  {
    id: 'r11',
    t: 'Catch a runner',
    b: 'b2',
    d: 'Ask a friend, a child or a dog to run past you in daylight. Freeze them.',
    set: 'S mode at 1/1000, Auto ISO, AF-C, focus area Wide, recognition on Human or Animal, Continuous Shooting Hi. In daylight a kit zoom manages this as well as a prime. Zoom to about 50 mm and shoot bursts of three to five photos.',
    ok: ['Enlarged, hands or paws are crisp', 'The nearest eye or the face is in focus', 'You kept only the best photo of each burst']
  },
  {
    id: 'r12',
    t: 'Your pet on a walk',
    b: 'b19',
    d: 'Follow a pet, your own or a friend’s, as it walks. Get down to its eye level.',
    set: 'S mode at 1/500, Auto ISO, AF-C, recognition on Animal, Continuous Shooting Hi. Use the long end of a kit zoom, so you can stay out of its way. With a prime, let the animal come to you.',
    ok: ['Enlarged, the nearest eye is sharp', 'The camera was as low as the animal', 'There is space in front of it, not behind']
  },
  {
    id: 'r13',
    t: 'Birthday light',
    b: 'b17',
    d: 'Photograph people at a table in the evening without flash.',
    set: 'A mode at the lowest f-number, AF-C with recognition on Human, ISO AUTO Min. SS at 1/125, ISO AUTO Maximum at 12800. A prime at f/1.8 takes in about ten times as much light as a kit zoom at f/5.6. With a kit zoom, stay at the wide end and move closer.',
    ok: ['Enlarged, at least one face is truly sharp', 'Nobody is smeared', 'The colour of the light feels like the evening did']
  },
  {
    id: 'r14',
    t: 'Water with shape',
    b: 'b16',
    d: 'Photograph a stream, a fountain or the kitchen tap so that the water flows but still has shape.',
    set: 'S mode at 1/2 second, ISO 100, tripod or a solid surface, SteadyShot off, 2 second self-timer. Indoors at the tap this is easy with any lens. Outdoors in daylight the photo comes out too bright even at f/22, so go at dusk or add an ND filter.',
    ok: ['The water shows streaks and not fog', 'Enlarged, everything that stands still is sharp', 'The brightest water still has detail']
  },
  {
    id: 'r15',
    t: 'Stars on the street lamps',
    b: 'b15',
    d: 'From a safe spot, photograph a street with several lamps after dark.',
    set: 'A mode at f/16, ISO 100, tripod, SteadyShot off, 2 second self-timer. The small opening turns lamps into stars and needs several seconds. Every lens draws its own number of rays, so compare your kit zoom with a prime if you have both.',
    ok: ['The lamps have clear points', 'Enlarged, walls and signs are sharp', 'ISO is 100']
  },
  {
    id: 'r16',
    t: 'Rivers of light',
    b: 'b5',
    d: 'From a pavement or a footbridge, photograph traffic as long lines of light. Never stand in the road.',
    set: 'M mode, f/11, 10 seconds, ISO 100, tripod, SteadyShot off, 2 second self-timer. Too bright? Go to f/16. Too dark? Take 20 seconds. The wide end of a kit zoom is ideal, because at f/11 it is as good as an expensive lens.',
    ok: [
      'The trails run through the frame without gaps',
      'Enlarged, the street itself is sharp',
      'Only the lamps and trails are pure white'
    ]
  },
  {
    id: 'r17',
    t: 'Follow a cyclist',
    b: 'b6',
    d: 'Stand beside a cycle path and turn with the riders as they pass. Take at least twenty photos.',
    set: 'S mode at 1/30, Auto ISO, AF-C, Continuous Shooting Hi, 35 to 50 mm on any lens. Turn from the hips and keep turning after the last photo. In bright sun, wait for shade or evening, because the lens cannot close far enough.',
    ok: ['In one photo the rider is clearly readable', 'The background is drawn into streaks', 'You kept turning after you pressed']
  },
  {
    id: 'r18',
    t: 'Glass water',
    b: 'b4',
    d: 'At a lake, a river or the sea, make the water look like frosted glass.',
    set: 'S mode at 8 seconds or longer, ISO 100, tripod, SteadyShot off and the 2 second self-timer. Around sunset you need a 6-stop ND filter. Without one, wait until about half an hour after sunset. Any lens works, because it is closed to about f/11 anyway. Keep away from waves and wet rocks.',
    ok: ['The water is smooth', 'Enlarged, stones or posts are sharp', 'The horizon is level']
  },
  {
    id: 'r19',
    t: 'No autopilot',
    b: 'b14',
    d: 'Photograph someone walking or playing outdoors in steady light, with every setting chosen by you.',
    set: 'M mode, 1/1000, the lowest f-number, AF-C. Then raise ISO from 100 until the meter shows zero, and leave it there. With a kit zoom at f/5.6 the ISO will be higher than with a prime. That is the price of the smaller opening.',
    ok: ['Movement is frozen', 'Enlarged, the face or the nearest eye is sharp', 'You did not change the brightness between photos']
  }
].filter(x => BRIEFS.some(b => b.id === x.b));
