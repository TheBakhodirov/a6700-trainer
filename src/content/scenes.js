/* The places you can photograph. */

import { LAMP_LIGHT } from './lamp-light.js';
import { STUDIO_LIGHT } from './studio-light.js';

/* The places you can photograph. Pictures: src/assets/scenes/<id>/.
   ev: how bright the light is. f0, fmax: shortest and longest focal length that the picture allows, in mm. zmin: distance of the nearest thing, in m.
   k: sharpness of the picture itself (pixels across). bias: how far Multi metering is fooled, in third-stops. The other metering modes read the pictures themselves. subj: the main subject; x and y are places in the full picture, z is the distance in m. subs: other things to focus on.
   water: 1 when the whole place has pictures of smoother water, or the name of the layer with the ripples, which goes away with time.
      For falling water {layer: times}: the shutter time that each of its pictures shows, and the time when the layer is gone, as powers of two in seconds (−3 is 1/8 s, 0 is 1 s).
   looks: what a comment says about the water, [up to this shutter time in seconds, words].
   view: what a comment says when the whole place is in the photo: [up to this focal length, these things sharp, words].
   trap: where Wide area looks when recognition is off. move: how fast the subject moves, in m/s. mover: the layer that moves, or several. poses: where the subject is in each pose, still: here it stands.
   white: what is white and turns grey when the photo is too dark. The comment on a photo names it. Such a scene needs wbm.
   lens: the lens a scene starts with. goes: this thing moves along with the subject, and poses may name another place for it in subs.
   who: what a comment calls the subject. own: "their", "her" or "his" for a person, otherwise it says "its".
   For someone who rides or walks past: passes: they enter and leave the picture, and the frame goes along when you pan. drift: how much their distance changes while the focus is locked, in m.
   rig: a lamp that people place themselves, or the three lights of a product studio, see src/engine/lamp.js. day: scenes with the same day are one place at different hours, and hour is the name of this one. The Studio shows such a place once, under the scene that day names.
   light: what a comment says about the light of this place.
   sky: the layer n that turns while the shutter is open, and the way to the pole of the sky from the camera: right, up, ahead. points in subj: a star is a point, so less blur is allowed.
   place: the place itself is the subject, and subj only says where it is judged. So a photo of it counts without that thing.
   whole: the middle of the whole subject, and the zoom up to which all of it fits. wheels: the layer n with wheels of the radius r in m; at holds for each its middle and the way from there to the tyre, forward and up. */
/* wbm (optional): how each white balance setting looks under this scene's light, {setting: strength}. In lamp light Daylight looks warm and Tungsten neutral. */
/* The ids market and stage are gone. Old albums and backups may still name them, so never use them again. */
const CAMP = {
  day: 'camp',
  lamps: 0,
  f0: 24,
  fmax: 60,
  k: 4200,
  bias: 0,
  subj: { n: 'the lantern', x: 0.6326, y: 0.6614, z: 3.21 },
  trap: { x: 0.4, y: 0.4, z: 9 },
  subs: {
    hat: { n: 'the hat', x: 0.7462, y: 0.708, z: 3.18, r: 0.05 },
    bush: { n: 'the bush', x: 0.36, y: 0.33, z: 6.4, r: 0.12 }
  }
};
export const SCENES = {
  cafe: {
    name: 'Café table',
    tag: 'Focus and low light',
    ev: 5,
    f0: 24,
    fmax: 85,
    zmin: 0.529,
    k: 3100,
    bias: 0,
    wbm: { '-6': -7, '-4': -4.5, '-1': 2, 0: -1.6, 2: 4, 4: 6 },
    subj: { n: 'the old camera', x: 0.4, y: 0.605, z: 0.857 },
    trap: { x: 0.703, y: 0.82, z: 0.61 },
    subs: {
      cup: { n: 'the teacup', x: 0.71, y: 0.855, z: 0.545, r: 0.12 },
      camera: { n: 'the old camera', x: 0.4, y: 0.605, z: 0.857, r: 0.1 },
      flowers: { n: 'the flowers', x: 0.7809, y: 0.2115, z: 1.327, r: 0.11, pl: 1 },
      candle: { n: 'the candle', x: 0.115, y: 0.455, z: 1.427, r: 0.06 }
    }
  },
  portrait: {
    name: 'Portrait in the park',
    lamps: 0,
    tag: 'Background blur',
    ev: 11,
    f0: 35,
    fmax: 135,
    zmin: 1.656,
    k: 4600,
    bias: 2,
    subj: { n: 'Ella’s eye', of: 'eye', short: 'Ella', x: 0.575, y: 0.298, z: 1.72 },
    trap: { x: 0.18, y: 0.23, z: 24 },
    subs: { lamp: { n: 'the lamp post', x: 0.181, y: 0.18, z: 24.8, r: 0.04 } },
    who: 'Ella',
    moment: [2, 'You pressed just as Ella looked at you.'],
    still: 1
  },
  fox: {
    name: 'Gull over the harbour',
    lamps: 0,
    tag: 'Motion',
    ev: 13,
    f0: 50,
    fmax: 200,
    zmin: 1.688,
    k: 5400,
    bias: 0,
    subj: { n: 'the gull’s eye', of: 'eye', short: 'the gull', x: 0.7, y: 0.42, z: 7.81 },
    trap: { x: 0.16, y: 0.62, z: 1.78 },
    move: 8,
    mover: 'gull',
    who: 'the gull'
  },
  sea: {
    name: 'Sea at dusk',
    lamps: 0,
    tag: 'Long exposure',
    ev: 10,
    f0: 24,
    fmax: 60,
    zmin: 3.668,
    k: 6000,
    bias: 0,
    place: 1,
    subj: { n: 'the wooden posts', pl: 1, x: 0.41, y: 0.8, z: 3.84 },
    trap: { x: 0.5, y: 0.5, z: 76 },
    subs: { light: { n: 'the green marker', x: 0.687, y: 0.487, z: 14.6, r: 0.05 } },
    water: 1
  },
  night: {
    name: 'Night street',
    tag: 'Light trails',
    ev: 4,
    f0: 24,
    fmax: 85,
    zmin: 3.306,
    k: 3600,
    bias: -2,
    place: 1,
    subj: { n: 'the lantern', x: 0.7662, y: 0.6282, z: 4.58 },
    trap: { x: 0.35, y: 0.55, z: 18 },
    subs: { sign: { n: 'the street lamp', x: 0.17, y: 0.37, z: 21, r: 0.05 } },
    cars: 1
  },
  birthday: {
    name: 'Birthday table',
    tag: 'Indoors in the evening',
    ev: 4,
    f0: 30,
    fmax: 105,
    zmin: 0.809,
    k: 2900,
    bias: 0,
    wbm: { '-6': -6, '-4': -3, '-1': 4, 0: 0, 2: 6, 4: 8 },
    subj: { n: 'the guest’s eyes', pl: 1, of: 'eyes', short: 'the bear', x: 0.617, y: 0.352, z: 1.64 },
    trap: { x: 0.3052, y: 0.5726, z: 0.93 },
    subs: {
      cake: { n: 'the cake', x: 0.3086, y: 0.85, z: 0.9, r: 0.1 },
      candles: { n: 'the candles', x: 0.3052, y: 0.5726, z: 0.93, r: 0.07 }
    }
  },
  window: {
    name: 'Window at midday',
    lamps: 0,
    tag: 'Strong backlight',
    ev: 28 / 3,
    f0: 30,
    fmax: 105,
    zmin: 0.837,
    k: 5600,
    bias: 5,
    subj: { n: 'the plant', x: 0.565, y: 0.27, z: 0.913 },
    trap: { x: 0.3, y: 0.3, z: 7 },
    subs: {
      cup: { n: 'the teacup', x: 0.2485, y: 0.8627, z: 0.89, r: 0.1 },
      garden: { n: 'the garden', x: 0.3, y: 0.45, z: 7, r: 0.1, ev: 7 }
    }
  },
  pet: {
    name: 'Dog at home',
    lamps: 0,
    tag: 'Moving indoors',
    ev: 7,
    f0: 35,
    fmax: 135,
    zmin: 1.114,
    k: 5200,
    bias: 0,
    subj: { n: 'Tibu’s eye', of: 'eye', short: 'Tibu', x: 0.4875, y: 0.486, z: 3.02 },
    trap: { x: 0.1, y: 0.85, z: 1.35 },
    subs: { ball: { n: 'the ball', x: 0.8732, y: 0.8883, z: 3.08, r: 0.05 }, sofa: { n: 'the sofa', x: 0.25, y: 0.42, z: 3.85, r: 0.08 } },
    move: 1.4,
    mover: 'dog',
    who: 'Tibu'
  },
  /* Snow is about three times as bright as the grey that a meter expects, so the photo comes out dark until one adds +1 to +2. */
  snow: {
    name: 'Husky in the snow',
    lamps: 0,
    tag: 'White that turns grey',
    white: 'The snow',
    ev: 11,
    f0: 35,
    fmax: 105,
    zmin: 0.896,
    k: 4200,
    bias: 5,
    wbm: { '-6': -8, '-4': -6, '-1': -2.5, 0: 0, 2: 0.8, 4: 2.4 },
    subj: { n: 'Tibu’s eye', of: 'eye', short: 'Tibu', x: 0.3385, y: 0.3166, z: 2.93 },
    poses: [{}, { x: 0.325 }, { x: 0.3089, y: 0.3155 }],
    trap: { x: 0.91, y: 0.83, z: 1 },
    subs: {
      branch: { n: 'the fir branch', x: 0.91, y: 0.83, z: 1, r: 0.06 },
      tree: { n: 'the big tree', x: 0.885, y: 0.35, z: 4.3, r: 0.06 }
    },
    who: 'Tibu',
    moment: [2, 'You pressed just as Tibu looked at you.']
  },
  bike: {
    name: 'Cyclist in the city',
    lamps: 0,
    tag: 'Sport and panning',
    ev: 12,
    f0: 18,
    fmax: 135,
    zmin: 3.986,
    k: 3100,
    bias: 0,
    subj: { n: 'the cyclist’s head', of: 'head', short: 'the cyclist', x: 0.338, y: 0.503, z: 5.39 },
    whole: { x: 0.299, y: 0.624, zoom: 2.8 },
    trap: { x: 0.56, y: 0.55, z: 6.72 },
    subs: {
      car: { n: 'the parked car', x: 0.58, y: 0.55, z: 6.72, r: 0.08 },
      tree: { n: 'the olive tree', x: 0.69, y: 0.25, z: 11.5, r: 0.1 }
    },
    move: 6.5,
    mover: ['shadow', 'wheels', 'cyclist'],
    passes: 1,
    drift: 0.6,
    wheels: {
      n: 'wheels',
      r: 0.336,
      at: [
        [0.3653, 0.7234, 0.0455, 0.0009, -0.0022, -0.0648],
        [0.2335, 0.7229, 0.0452, -0.0003, -0.0035, -0.065]
      ]
    },
    who: 'the cyclist',
    own: 'their'
  },
  harbour: {
    name: 'Harbour at the blue hour',
    tag: 'City, buildings, tripod',
    ev: 5,
    f0: 16,
    fmax: 85,
    zmin: 1.34,
    k: 4200,
    bias: -2,
    subj: { n: 'the church tower', short: 'the tower', x: 0.455, y: 0.37, z: 240 },
    trap: { x: 0.185, y: 0.874, z: 1.61 },
    subs: {
      binoculars: { n: 'the binoculars', x: 0.185, y: 0.874, z: 1.61, r: 0.05, pl: 1 },
      boats: { n: 'the boats', x: 0.78, y: 0.705, z: 23.4, r: 0.06, pl: 1 },
      duck: { n: 'the red duck', x: 0.867, y: 0.632, z: 47, r: 0.03 },
      mirror: { n: 'the reflection of the tower', x: 0.452, y: 0.87, z: 240, r: 0.06 }
    },
    water: 'water'
  },
  /* The pictures show the fall in an instant, in 1/60 s and in 1/8 s. From one second on it is silk. Dark rocks stand around the white water, so Multi metering makes it too bright. */
  falls: {
    name: 'Waterfall in the shade',
    lamps: 0,
    tag: 'ND filter by day',
    white: 'The water',
    ev: 11,
    f0: 16,
    fmax: 85,
    zmin: 1.291,
    k: 4000,
    bias: -3,
    wbm: { '-6': -7, '-4': -5, '-1': -2.6, 0: -1, 2: -0.6, 4: 0.6 },
    subj: { n: 'the waterfall', x: 0.6, y: 0.53, z: 14.4 },
    trap: { x: 0.94, y: 0.88, z: 1.78 },
    subs: {
      fern: { n: 'the fern', x: 0.82, y: 0.78, z: 2.17, r: 0.05 }
    },
    water: { pool: [-4, 1.5], fall: [-10, -6, -3, 0] },
    looks: [
      [1 / 240, 'The water stands still in the air, drop by drop.'],
      [1 / 25, 'The drops became short strokes. The water looks fast.'],
      [0.41, 'The water flows and still has shape.'],
      [Infinity, 'The water turned to silk.']
    ]
  },
  /* The whole picture is 23 cm wide, the butterfly 18 mm long. In the second pose the wings are closed a little further. */
  bloom: {
    name: 'Butterfly in the meadow',
    lamps: 0,
    tag: 'Close-ups',
    ev: 14,
    f0: 10,
    fmax: 600,
    macro: 0.1,
    lens: 's105',
    zmin: 0.228,
    k: 5000,
    bias: 0,
    subj: { n: 'the butterfly’s eye', of: 'eye', short: 'the butterfly', x: 0.4891, y: 0.4611, z: 0.3498 },
    whole: { x: 0.473, y: 0.415, zoom: 7 },
    poses: [{}, { subs: { wing: { z: 0.3468 } } }],
    trap: { x: 0.47, y: 0.51, z: 0.3374 },
    subs: {
      wing: { n: 'the wing', x: 0.452, y: 0.428, z: 0.3447, r: 0.02, goes: 1 },
      flower: { n: 'the front of the flower', x: 0.47, y: 0.51, z: 0.3374, r: 0.025, goes: 1 }
    },
    move: 0.04,
    mover: ['flower', 'fly', 'front'],
    drift: 0.0012,
    who: 'the butterfly'
  },
  /* Nothing here is brighter than starlight. Below −3 EV autofocus and light meter find nothing, see src/engine/night.js. The pole was measured from 17 known stars in the panorama. */
  stars: {
    name: 'Milky Way in the desert',
    lamps: 0,
    tag: 'Stars and long exposure',
    ev: -8,
    f0: 10,
    fmax: 35,
    zmin: 1.14,
    k: 3200,
    bias: -2,
    place: 1,
    subj: { n: 'the stars', of: 'stars', pl: 1, points: 1, x: 0.6026, y: 0.2561, z: 1e6 },
    whole: { x: 0.67, y: 0.53, zoom: 1.6 },
    trap: { x: 0.5, y: 0.5, z: 1e6 },
    subs: {
      tree: { n: 'the quiver tree', x: 0.7718, y: 0.3117, z: 2.08, r: 0.1 },
      hill: { n: 'the rocky hill', x: 0.454, y: 0.795, z: 10.8, r: 0.1 },
      way: { n: 'the Milky Way', points: 1, x: 0.28, y: 0.47, z: 1e6, r: 0.1 }
    },
    sky: { n: 'bg', pole: [0.77473, -0.23302, -0.58779] }
  },
  /* Vera stands between the window on the left and the paintings. In the third pose she looks at us. */
  atelier: {
    name: 'Painter in the studio',
    lamps: 0,
    tag: 'People and window light',
    ev: 7,
    f0: 24,
    fmax: 105,
    zmin: 1.268,
    k: 4000,
    bias: 0,
    subj: { n: 'Vera’s eye', of: 'eye', short: 'Vera', x: 0.3966, y: 0.302, z: 1.49 },
    poses: [{}, { x: 0.385, y: 0.242, z: 1.5 }, { x: 0.3615, y: 0.256, z: 1.51 }],
    trap: { x: 0.56, y: 0.68, z: 1.9 },
    subs: {
      hands: { n: 'the hands with the brush', pl: 1, x: 0.415, y: 0.643, z: 1.3, r: 0.05 },
      painting: { n: 'the painting on the wall', x: 0.76, y: 0.18, z: 3.65, r: 0.09 }
    },
    move: 0.06,
    mover: 'vera',
    who: 'Vera',
    own: 'her',
    moment: [2, 'You pressed just as Vera looked at you.']
  },
  /* One lamp on Malik and a dark hall around him, so Multi metering makes the face far too bright. In the third pose he opens both arms. */
  singer: {
    name: 'Singer on a stage',
    lamps: 0,
    tag: 'Dark hall, bright face',
    ev: 7,
    f0: 35,
    fmax: 135,
    zmin: 2.016,
    k: 4300,
    bias: -8,
    wbm: { '-6': -1, '-4': 1.5, '-1': 5, 0: 0, 2: 7, 4: 9 },
    subj: { n: 'Malik’s eye', of: 'eye', short: 'Malik', x: 0.5909, y: 0.3659, z: 7.95 },
    poses: [{}, { x: 0.5887, y: 0.3612 }, { x: 0.5911, y: 0.3612 }],
    trap: { x: 0.179, y: 0.93, z: 2.2 },
    subs: {
      curtain: { n: 'the curtain', x: 0.3, y: 0.6, z: 9, r: 0.09 },
      row: { n: 'the person in front', x: 0.179, y: 0.93, z: 2.2, r: 0.07 }
    },
    move: 1,
    mover: 'malik',
    who: 'Malik',
    own: 'his',
    moment: [2, 'You pressed just as Malik opened both arms.']
  },
  /* The places of the Lens Lab. lab: not offered in the Studio, in briefs or in the photo of the day, unless it also says studio. fix: the picture does not zoom, because the photographer walks instead. macro: the frame is set by how near one is (c.mag, the size on the sensor), not by the focal length. The number is the size that the whole picture shows: 0.1 is a tenth of life size. */
  lookout: {
    name: 'Owl lookout',
    lab: 1,
    studio: 1,
    tag: 'From valley to owl',
    lamps: 0,
    ev: 13,
    f0: 10,
    fmax: 600,
    zmin: 1.686,
    k: 5400,
    bias: 0,
    aim: 0.0035,
    lift: f => 2 * Math.min(1, Math.max(0, Math.log2(f / 14) / 2.6)),
    subj: { n: 'the owl’s eyes', pl: 1, of: 'eyes', short: 'the owl', x: 0.6658, y: 0.6768, z: 21.83 },
    poses: [{}, { x: 0.662, y: 0.6757, z: 21.97 }],
    subs: { raven: { n: 'the raven', x: 0.5015, y: 0.652, z: 27.75, r: 0.01 } },
    who: 'the owl'
  },
  lounge: {
    name: 'Evening room',
    lab: 1,
    studio: 1,
    tag: 'Interiors',
    lamps: 0,
    ev: 5,
    f0: 10,
    fmax: 135,
    zmin: 1.421,
    k: 3000,
    bias: 0,
    wbm: { '-6': -5, '-4': -2.5, '-1': 4, 0: 0, 2: 6, 4: 8 },
    subj: { n: 'Ella’s eye', of: 'eye', short: 'Ella', x: 0.498, y: 0.6873, z: 2.454 },
    trap: { x: 0.41, y: 0.63, z: 2.7 },
    poses: [{}, { x: 0.459, y: 0.671, z: 2.613 }],
    subs: {
      chair: { n: 'the armchair', x: 0.15, y: 0.77, z: 1.48, r: 0.07 },
      lamp: { n: 'the floor lamp', x: 0.722, y: 0.405, z: 7.01, r: 0.03 },
      painting: { n: 'the painting', x: 0.48, y: 0.427, z: 7.26, r: 0.035 }
    },
    view: [12, ['chair', 'lamp'], 'The whole room is in the photo, sharp from the armchair to the floor lamp.'],
    who: 'Ella'
  },
  /* The light outside is four stops brighter than the room. No single photo holds both, so this is the place for a bracket. */
  bedroom: {
    name: 'Bedroom by the sea',
    tag: 'Rooms and bright windows',
    lamps: 0,
    ev: 7,
    f0: 10,
    fmax: 35,
    zmin: 1.435,
    k: 4200,
    bias: 1,
    place: 1,
    lens: 's1018',
    subj: { n: 'the bed', x: 0.655, y: 0.695, z: 2.58 },
    trap: { x: 0.496, y: 0.21, z: 1.49 },
    subs: {
      view: { n: 'the sea view', x: 0.12, y: 0.55, z: 40, r: 0.1, ev: 12 },
      lantern: { n: 'the ceiling lamp', x: 0.496, y: 0.21, z: 1.49, r: 0.07 },
      paintings: { n: 'the pictures on the wall', pl: 1, x: 0.79, y: 0.465, z: 2.7, r: 0.06 }
    }
  },
  /* The numbers of the lamp are in lamp-light.js. The brightness is that of the small lamp in front. */
  breakfast: {
    name: 'Breakfast table',
    tag: 'Place a lamp yourself',
    lamps: 0,
    ev: 7,
    f0: 50,
    fmax: 70,
    zmin: 0.635,
    k: 3300,
    bias: 0,
    rig: LAMP_LIGHT,
    subj: { n: 'the croissant', x: 0.378, y: 0.538, z: 0.755 },
    trap: { x: 0.602, y: 0.267, z: 1.01 },
    subs: {
      honey: { n: 'the honey', x: 0.708, y: 0.515, z: 0.792, r: 0.08 },
      pot: { n: 'the copper pot', x: 0.602, y: 0.267, z: 1.01, r: 0.09 }
    }
  },
  /* The product studio: something black, something shiny, something clear. Their numbers are in studio-light.js. */
  blackcam: {
    name: 'Black camera',
    tag: 'Product studio',
    lamps: 0,
    ev: 7,
    f0: 50,
    fmax: 70,
    zmin: 0.5,
    k: 3300,
    bias: 0,
    rig: STUDIO_LIGHT.blackcam,
    subj: { n: 'the camera', x: 0.62, y: 0.55, z: 0.667 },
    trap: { x: 0.36, y: 0.9, z: 0.549 },
    subs: {
      strap: { n: 'the strap', x: 0.36, y: 0.9, z: 0.549, r: 0.05 }
    }
  },
  goldwatch: {
    name: 'Gold watch',
    tag: 'Product studio',
    lamps: 0,
    ev: 7,
    f0: 50,
    fmax: 70,
    zmin: 0.318,
    k: 3300,
    bias: 0,
    rig: STUDIO_LIGHT.goldwatch,
    subj: { n: 'the watch', x: 0.5, y: 0.56, z: 0.402 },
    trap: { x: 0.74, y: 0.6, z: 0.426 },
    subs: {
      stone: { n: 'the stone', x: 0.74, y: 0.6, z: 0.426, r: 0.05 }
    }
  },
  perfume: {
    name: 'Perfume bottle',
    tag: 'Product studio',
    lamps: 0,
    ev: 7,
    f0: 50,
    fmax: 70,
    zmin: 0.404,
    k: 3300,
    bias: 0,
    rig: STUDIO_LIGHT.perfume,
    subj: { n: 'the name on the bottle', of: 'name', short: 'the bottle', x: 0.51, y: 0.55, z: 0.536 },
    trap: { x: 0.5, y: 0.17, z: 0.531 },
    subs: {
      cap: { n: 'the cap', x: 0.5, y: 0.17, z: 0.531, r: 0.06 }
    }
  },
  /* One tripod, three hours. */
  camp: {
    ...CAMP,
    name: 'Mountain camp',
    hour: 'Golden hour',
    tag: 'Time of day',
    ev: 11,
    zmin: 2.74,
    light: 'The low sun comes from the side, so every stone has a shadow.'
  },
  campnoon: {
    ...CAMP,
    name: 'Mountain camp at midday',
    hour: 'Midday',
    tag: 'Time of day',
    ev: 14,
    zmin: 2.712,
    subs: { ...CAMP.subs, bush: { ...CAMP.subs.bush, z: 7 } }, // distances are estimated for each hour alone
    light: 'The high sun shows everything and gives little shape.'
  },
  campblue: {
    ...CAMP,
    name: 'Mountain camp at the blue hour',
    hour: 'Blue hour',
    tag: 'Time of day',
    ev: 4,
    zmin: 2.7,
    light: 'The lantern is now about as bright as the evening around it.'
  },
  close: {
    name: 'Close-up table',
    lab: 1,
    lamps: 0,
    macro: 0.111,
    ev: 9,
    f0: 60,
    fmax: 600,
    zmin: 0.494,
    k: 5000,
    bias: 0,
    subj: { n: 'the watch', short: 'the watch', x: 0.5, y: 0.5, z: 0.542 },
    who: 'the watch'
  }
};
export const WALK = [16, 24, 35, 50, 85, 135, 200, 300];
export const walkDistance = f => 0.036 * f - 0.145; // how far away you stand from the statue’s eyes, in m, so that it fills the frame
WALK.forEach(
  (f, i) =>
    (SCENES['walk' + i] = {
      name: 'Portrait walk',
      lab: 1,
      lamps: 0,
      fix: 1,
      ev: 12,
      f0: f,
      fmax: f,
      zmin: [0.409, 0.691, 1.079, 1.609, 2.844, 4.608, 6.901, 10.429][i],
      k: 5200,
      bias: 0,
      subj: { n: 'the statue’s eyes', pl: 1, of: 'eyes', short: 'the statue', x: 0.47, y: 0.395, z: walkDistance(f) },
      who: 'the statue'
    })
);
export const inStudio = s => !s.lab || !!s.studio;
/* The hours of the place that this scene shows, in the order of the day: [[scene, name of the hour], …]. Empty when it has only one. */
export const hoursOf = id =>
  SCENES[id].day
    ? Object.keys(SCENES)
        .filter(k => SCENES[k].day === SCENES[id].day)
        .sort((a, b) => SCENES[b].ev - SCENES[a].ev)
        .map(k => [k, SCENES[k].hour])
    : [];
