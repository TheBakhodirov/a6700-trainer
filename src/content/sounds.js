/* What each place sounds like in the Studio: the place itself, and its music. All of it is calculated while it plays, see src/sound/.
   place: [name of a sound in src/sound/places.js, loudness]. Only what is really in the picture or could be near it. The owl is a barn owl, which does not hoot, so one hears the raven.
   music: root the key note as a piano key (60 is the middle C), chords in half steps above the root, the lowest first. beat: seconds. beats: how many a chord lasts.
     pad: loudness of the long chord, sound: what plays it (soft, strings or choir), bright: how clear it is, in Hz. bass: loudness of the low tone.
     roll: an instrument that plays the tones of the chord once, one after the other, spread: beats between them.
     tune: the instrument of the melody. echo: from 0 near to 1 far. level: loudness of all.
     theme: the melody of this scene, one text for each chord: "beat, half steps above the root, length in beats" for each note. Four chords and eight texts make one theme.
     Without a theme the melody is made up while it plays, from the notes of scale around high.
   Every scene has its own theme, key and instruments, and all follow the Milky Way: a chord lasts five seconds or more, one or two notes at a time, much air between them.
   No words are sung, and nothing is loud or sudden: this plays while someone thinks about a photo. */

const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

const CAMP_CHORDS = [
  [0, 7, 14, 16],
  [-5, 7, 11, 14],
  [-3, 7, 12, 16],
  [-7, 5, 12, 14]
];

export const SOUNDSCAPES = {
  /* Late evening, an old electric piano. */
  cafe: {
    place: [
      ['murmur', 0.22],
      ['cups', 0.45],
      ['room', 0.3]
    ],
    music: {
      root: 53,
      beat: 1.0,
      beats: 8,
      chords: [
        [0, 7, 11, 16],
        [-3, 7, 12, 16],
        [2, 9, 12, 17],
        [-5, 5, 9, 14]
      ],
      pad: 0.55,
      sound: 'soft',
      bright: 800,
      bass: 0.4,
      roll: { with: 'tine', level: 0.3, spread: 0.35 },
      tune: { with: 'keys', level: 0.46 },
      theme: [
        '2 19 2, 4 21 1, 5 23 3',
        '1 21 3, 5 16 2.5',
        '2 17 2, 4 19 1, 5 21 3',
        '1 19 5',
        '2 21 2, 4 23 1, 5 19 3',
        '1 21 3, 5 19 2.5',
        '2 21 1.5, 4 17 3',
        '1 14 5'
      ],
      echo: 0.6,
      level: 0.42
    }
  },
  /* An autumn park: a harp and slow strings. */
  portrait: {
    place: [
      ['leaves', 0.3],
      ['birds', 0.5]
    ],
    music: {
      root: 55,
      beat: 0.95,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.7,
      sound: 'strings',
      bright: 1300,
      bass: 0.25,
      roll: { with: 'harp', level: 0.42, spread: 0.5 },
      tune: { with: 'keys', level: 0.42 },
      theme: [
        '0 16 3, 4 19 3',
        '0 21 1.5, 2 19 2, 5 16 2.5',
        '1 14 2, 4 12 3',
        '1 14 5',
        '0 16 3, 4 21 3',
        '0 23 3, 4 19 3',
        '1 21 2, 4 16 3',
        '1 14 2, 4 11 3.5'
      ],
      echo: 0.75,
      level: 0.41
    }
  },
  /* Open air over the harbour: a flute with a long breath. */
  fox: {
    place: [
      ['waves', 0.35],
      ['wind', 0.22],
      ['gulls', 0.4]
    ],
    music: {
      root: 50,
      beat: 1.0,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-2, 5, 14, 17],
        [-7, 5, 9, 16],
        [-5, 7, 12, 14]
      ],
      pad: 0.8,
      sound: 'strings',
      bright: 1200,
      roll: { with: 'harp', level: 0.32, spread: 0.6 },
      tune: { with: 'flute', level: 0.46 },
      theme: [
        '1 19 3, 5 21 2.5',
        '0 19 2, 3 14 4',
        '1 21 3, 5 24 2.5',
        '1 19 5.5',
        '1 24 3, 5 26 2.5',
        '0 24 2, 3 19 4',
        '1 16 2, 4 21 3',
        '1 14 6'
      ],
      echo: 0.9,
      level: 0.34
    }
  },
  /* Dusk: a dark choir and single low piano notes. */
  sea: {
    place: [
      ['waves', 0.5],
      ['wind', 0.12]
    ],
    music: {
      root: 52,
      beat: 1.2,
      beats: 8,
      chords: [
        [0, 7, 15, 22],
        [-4, 8, 12, 15],
        [3, 10, 15, 19],
        [-2, 5, 14, 17]
      ],
      pad: 1,
      sound: 'choir',
      bright: 900,
      bass: 0.35,
      tune: { with: 'keys', level: 0.5 },
      theme: ['2 19 4', '1 15 2, 4 19 3', '2 22 4', '1 17 2, 4 14 3.5', '2 24 4', '1 22 2, 4 19 3', '2 19 2, 5 15 2.5', '1 14 6'],
      echo: 0.95,
      level: 0.3
    }
  },
  /* A wet street after midnight: electric piano, minor chords. */
  night: {
    place: [
      ['city', 0.35],
      ['cars', 0.35]
    ],
    music: {
      root: 57,
      beat: 1.05,
      beats: 8,
      chords: [
        [0, 10, 15, 19],
        [-7, 9, 15, 19],
        [-4, 7, 12, 15],
        [-5, 10, 14, 17]
      ],
      pad: 0.7,
      sound: 'soft',
      bright: 700,
      bass: 0.5,
      roll: { with: 'tine', level: 0.34, spread: 0.25 },
      tune: { with: 'tine', level: 0.46 },
      theme: [
        '2 15 1.5, 4 19 3.5',
        '2 17 5',
        '2 15 1.5, 4 12 3.5',
        '2 14 5',
        '2 22 1.5, 4 19 3.5',
        '2 21 2, 5 19 2.5',
        '2 19 2, 5 15 2.5',
        '2 10 5'
      ],
      echo: 0.8,
      level: 0.32
    }
  },
  /* A music box that plays a lullaby in three. */
  birthday: {
    place: [['room', 0.35]],
    music: {
      root: 53,
      beat: 0.8,
      beats: 6,
      chords: [
        [0, 7, 12, 16],
        [-7, 5, 9, 12],
        [-3, 7, 12, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.5,
      sound: 'strings',
      bright: 1000,
      bass: 0.2,
      tune: { with: 'bell', level: 0.44 },
      theme: [
        '0 24 2, 2 28 1, 3 31 3',
        '0 29 3, 3 26 3',
        '0 28 2, 2 26 1, 3 24 3',
        '0 26 5',
        '0 24 2, 2 28 1, 3 31 3',
        '0 33 3, 3 29 3',
        '0 28 2, 2 31 1, 3 28 3',
        '0 26 2, 2 23 3.5'
      ],
      echo: 0.7,
      level: 0.55
    }
  },
  /* Quiet midday light: a felt piano almost alone. */
  window: {
    place: [
      ['room', 0.3],
      ['birds', 0.25],
      ['clock', 0.15]
    ],
    music: {
      root: 48,
      beat: 0.95,
      beats: 8,
      chords: [
        [0, 7, 16, 23],
        [-3, 7, 12, 16],
        [5, 12, 16, 21],
        [-5, 11, 14, 19]
      ],
      pad: 0.55,
      sound: 'soft',
      bright: 900,
      bass: 0.2,
      roll: { with: 'keys', level: 0.34, spread: 0.8 },
      tune: { with: 'keys', level: 0.46 },
      theme: [
        '0 31 1, 1 28 3, 5 26 2.5',
        '1 24 5',
        '0 28 1, 1 24 3, 5 21 2.5',
        '1 26 5',
        '0 31 1, 1 35 3, 5 31 2.5',
        '1 28 5',
        '0 33 1, 1 28 3, 5 24 2.5',
        '1 23 2, 4 26 3.5'
      ],
      echo: 0.7,
      level: 0.48
    }
  },
  /* A cosy home: a thumb piano, warm and round. */
  pet: {
    place: [
      ['room', 0.35],
      ['clock', 0.18]
    ],
    music: {
      root: 53,
      beat: 0.85,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [-7, 5, 9, 14],
        [-3, 7, 12, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.6,
      sound: 'soft',
      bright: 800,
      bass: 0.35,
      roll: { with: 'harp', level: 0.3, spread: 0.7 },
      tune: { with: 'kalimba', level: 0.5 },
      theme: [
        '0 16 1, 1 19 2, 4 24 3',
        '0 21 2, 3 17 4',
        '0 16 1, 1 19 2, 4 21 3',
        '1 14 5',
        '0 24 1, 1 21 2, 4 19 3',
        '0 17 1, 1 21 2, 4 26 3',
        '0 24 2, 3 16 4',
        '1 14 2, 4 19 3'
      ],
      echo: 0.6,
      level: 0.46
    }
  },
  /* Cold, still air: a high choir and very few glass notes. */
  snow: {
    place: [['wind', 0.32]],
    music: {
      root: 58,
      beat: 1.2,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [2, 6, 14, 18],
        [-3, 7, 12, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.8,
      sound: 'choir',
      bright: 1400,
      tune: { with: 'bell', level: 0.36 },
      theme: ['3 19 4', '2 21 2, 5 18 2.5', '3 16 4', '2 19 5', '3 26 4', '2 21 5', '3 19 2, 6 16 2', '2 11 5'],
      echo: 1,
      level: 0.35
    }
  },
  /* The city in the sun: rolling along without hurry. */
  bike: {
    place: [
      ['city', 0.28],
      ['birds', 0.2],
      ['bicycle', 0.5]
    ],
    music: {
      root: 52,
      beat: 0.85,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.65,
      sound: 'strings',
      bright: 1400,
      bass: 0.35,
      roll: { with: 'harp', level: 0.38, spread: 0.5 },
      tune: { with: 'tine', level: 0.42 },
      theme: [
        '0 19 3, 4 21 1, 5 23 3',
        '1 19 5',
        '0 21 3, 4 19 1, 5 16 3',
        '1 14 5',
        '0 19 3, 4 23 1, 5 28 3',
        '1 24 5',
        '0 21 3, 4 24 3',
        '1 23 2, 4 26 3.5'
      ],
      echo: 0.65,
      level: 0.44
    }
  },
  /* The blue hour: a choir far away and electric piano over the water. */
  harbour: {
    place: [
      ['lapping', 0.6],
      ['city', 0.15],
      ['tower', 0.5]
    ],
    music: {
      root: 51,
      beat: 1.15,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 5, 14, 17]
      ],
      pad: 0.85,
      sound: 'choir',
      bright: 1000,
      bass: 0.35,
      tune: { with: 'tine', level: 0.5 },
      theme: ['2 19 5', '1 16 2, 4 12 3.5', '2 16 2, 5 21 2.5', '1 19 6', '2 23 2, 5 19 2.5', '1 21 5', '2 19 2, 5 16 2.5', '1 14 6'],
      echo: 0.95,
      level: 0.34
    }
  },
  /* A green gorge: strings and a flute, slower than the water. */
  falls: {
    place: [
      ['fall', 0.25],
      ['birds', 0.25]
    ],
    music: {
      root: 55,
      beat: 1.1,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-1, 7, 14, 19],
        [-3, 7, 12, 16],
        [-7, 5, 9, 17]
      ],
      pad: 0.95,
      sound: 'strings',
      bright: 1100,
      bass: 0.2,
      tune: { with: 'flute', level: 0.46 },
      theme: [
        '1 16 6',
        '1 14 3, 5 19 2.5',
        '1 16 3, 5 12 2.5',
        '1 21 6',
        '1 19 3, 5 23 2.5',
        '1 21 3, 5 19 2.5',
        '1 19 3, 5 16 2.5',
        '1 14 6'
      ],
      echo: 0.95,
      level: 0.31
    }
  },
  /* A summer meadow: a harp that sways in three. */
  bloom: {
    place: [
      ['meadow', 0.25],
      ['birds', 0.4],
      ['leaves', 0.15]
    ],
    music: {
      root: 57,
      beat: 0.9,
      beats: 6,
      chords: [
        [0, 7, 12, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.6,
      sound: 'strings',
      bright: 1300,
      roll: { with: 'harp', level: 0.44, spread: 1 },
      tune: { with: 'bell', level: 0.3 },
      theme: [
        '0 19 2, 3 16 3',
        '0 21 2, 3 19 3',
        '0 24 3, 3 21 3',
        '1 19 4',
        '0 19 2, 3 24 3',
        '0 28 2, 3 24 3',
        '0 21 2, 3 16 3',
        '1 14 4'
      ],
      echo: 0.8,
      level: 0.45
    }
  },
  /* A quiet room with a window: a single piano over soft strings. */
  atelier: {
    place: [
      ['room', 0.35],
      ['birds', 0.12]
    ],
    music: {
      root: 51,
      beat: 1.05,
      beats: 8,
      chords: [
        [0, 7, 11, 16],
        [-5, 7, 14, 16],
        [-3, 7, 12, 19],
        [-7, 5, 12, 16]
      ],
      pad: 0.7,
      sound: 'strings',
      bright: 1000,
      bass: 0.25,
      tune: { with: 'keys', level: 0.46 },
      theme: ['2 19 4', '1 23 2, 4 19 3', '2 24 4', '1 21 2, 4 16 3.5', '2 26 4', '1 23 5', '0 19 2, 3 16 4', '1 17 2, 4 12 3.5'],
      echo: 0.7,
      level: 0.38
    }
  },
  /* A hall that listens: an electric piano, low and slow. */
  singer: {
    place: [
      ['room', 0.4],
      ['murmur', 0.06]
    ],
    music: {
      root: 49,
      beat: 1.15,
      beats: 8,
      chords: [
        [0, 10, 15, 19],
        [5, 8, 15, 19],
        [-4, 7, 12, 15],
        [-2, 8, 12, 17]
      ],
      pad: 0.6,
      sound: 'soft',
      bright: 750,
      bass: 0.45,
      roll: { with: 'tine', level: 0.28, spread: 0.5 },
      tune: { with: 'keys', level: 0.42 },
      theme: ['2 22 4', '1 24 2, 4 20 3', '2 19 4', '1 20 5', '2 27 3, 5 24 2.5', '1 22 5', '2 19 2, 5 15 2.5', '1 17 5'],
      echo: 0.85,
      level: 0.38
    }
  },
  /* The one that set the tone for all others: long chords, much air, few notes. */
  stars: {
    place: [
      ['crickets', 0.5],
      ['wind', 0.22]
    ],
    music: {
      root: 50,
      scale: LYDIAN,
      high: 76,
      beat: 1.25,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 14, 19],
        [2, 9, 14, 18],
        [-5, 7, 11, 16]
      ],
      pad: 1,
      bright: 750,
      bass: 0.35,
      tune: { with: 'bell', level: 0.36 },
      echo: 0.95,
      level: 0.35
    }
  },
  /* A wide valley: a low flute over long strings. */
  lookout: {
    place: [
      ['wind', 0.4],
      ['birds', 0.18],
      ['raven', 0.5]
    ],
    music: {
      root: 50,
      beat: 1.15,
      beats: 8,
      chords: [
        [0, 7, 14, 17],
        [-2, 5, 14, 17],
        [-7, 5, 9, 14],
        [-5, 10, 14, 19]
      ],
      pad: 0.9,
      sound: 'strings',
      bright: 900,
      bass: 0.2,
      tune: { with: 'flute', level: 0.5 },
      theme: [
        '1 12 3, 5 17 2.5',
        '1 14 6',
        '1 17 3, 5 14 2.5',
        '1 19 6',
        '1 19 3, 5 22 2.5',
        '1 19 2, 4 17 3.5',
        '1 14 3, 5 12 2.5',
        '1 10 6'
      ],
      echo: 1,
      level: 0.3
    }
  },
  /* An evening at home: slow jazz on a felt piano. */
  lounge: {
    place: [
      ['room', 0.35],
      ['clock', 0.2]
    ],
    music: {
      root: 48,
      beat: 1.05,
      beats: 8,
      chords: [
        [2, 12, 17, 21],
        [-5, 5, 11, 16],
        [0, 11, 14, 16],
        [-3, 7, 12, 16]
      ],
      pad: 0.5,
      sound: 'soft',
      bright: 700,
      bass: 0.5,
      roll: { with: 'keys', level: 0.32, spread: 0.3 },
      tune: { with: 'keys', level: 0.46 },
      theme: [
        '2 28 1.5, 4 24 3.5',
        '2 26 1.5, 4 23 3.5',
        '2 19 1.5, 4 23 3.5',
        '2 21 5',
        '2 29 1.5, 4 28 3.5',
        '2 28 1.5, 4 26 3.5',
        '2 26 5',
        '2 19 5'
      ],
      echo: 0.65,
      level: 0.47
    }
  },
  /* A morning by the sea: a harp and a light choir. */
  bedroom: {
    place: [
      ['room', 0.2],
      ['waves', 0.25]
    ],
    music: {
      root: 50,
      beat: 1.05,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 12, 14]
      ],
      pad: 0.65,
      sound: 'choir',
      bright: 1300,
      bass: 0.2,
      roll: { with: 'harp', level: 0.36, spread: 0.6 },
      tune: { with: 'harp', level: 0.5 },
      theme: [
        '0 16 1, 1 19 5',
        '1 21 2, 4 19 3',
        '0 16 1, 1 21 5',
        '1 19 5',
        '0 19 1, 1 24 5',
        '1 23 2, 4 19 3',
        '1 21 2, 4 16 3',
        '1 14 5'
      ],
      echo: 0.85,
      level: 0.46
    }
  },
  /* Breakfast in a quiet studio: a thumb piano, awake but unhurried. */
  breakfast: {
    place: [
      ['room', 0.3],
      ['cups', 0.12]
    ],
    music: {
      root: 55,
      beat: 1.0,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [-7, 5, 9, 12],
        [-3, 7, 12, 16],
        [-5, 5, 9, 14]
      ],
      pad: 0.55,
      sound: 'soft',
      bright: 950,
      bass: 0.3,
      roll: { with: 'harp', level: 0.3, spread: 0.6 },
      tune: { with: 'kalimba', level: 0.48 },
      theme: [
        '1 16 2, 4 19 3',
        '1 21 2, 4 17 3',
        '1 19 1.5, 3 16 1.5, 5 12 3',
        '1 14 5',
        '1 19 2, 4 24 3',
        '1 21 1.5, 3 19 1.5, 5 17 3',
        '1 16 2, 4 19 3',
        '2 14 5'
      ],
      echo: 0.55,
      level: 0.45
    }
  },
  /* A dark studio at night: an electric piano, low and patient. */
  blackcam: {
    place: [['room', 0.3]],
    music: {
      root: 54,
      beat: 1.05,
      beats: 8,
      chords: [
        [0, 7, 10, 15],
        [-4, 8, 12, 15],
        [3, 7, 10, 15],
        [-2, 5, 10, 14]
      ],
      pad: 0.55,
      sound: 'soft',
      bright: 760,
      bass: 0.4,
      roll: { with: 'tine', level: 0.28, spread: 0.5 },
      tune: { with: 'tine', level: 0.46 },
      theme: ['1 15 2, 4 19 3', '1 20 2, 4 15 3', '1 19 1.5, 3 22 4', '2 17 5', '1 22 2, 4 19 3', '1 15 2, 4 20 3', '1 19 5', '2 14 5'],
      echo: 0.6,
      level: 0.44
    }
  },
  /* A watchmaker’s table: a music box, and the watch that ticks. */
  goldwatch: {
    place: [
      ['room', 0.25],
      ['clock', 0.25]
    ],
    music: {
      root: 56,
      beat: 1.0,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [-3, 9, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.5,
      sound: 'soft',
      bright: 1000,
      bass: 0.28,
      roll: { with: 'harp', level: 0.28, spread: 0.6 },
      tune: { with: 'bell', level: 0.4 },
      theme: ['1 19 2, 4 16 3', '1 21 5', '1 16 2, 4 12 3', '2 14 5', '1 24 2, 4 19 3', '1 21 2, 4 16 3', '1 17 2, 4 21 3', '2 19 5'],
      echo: 0.6,
      level: 0.44
    }
  },
  /* Glass and scent: strings, and a flute far away. */
  perfume: {
    place: [['room', 0.25]],
    music: {
      root: 49,
      beat: 1.1,
      beats: 8,
      chords: [
        [0, 7, 14, 19],
        [-3, 9, 16, 19],
        [-7, 5, 12, 16],
        [-5, 7, 14, 17]
      ],
      pad: 0.6,
      sound: 'strings',
      bright: 900,
      bass: 0.25,
      roll: { with: 'harp', level: 0.3, spread: 0.7 },
      tune: { with: 'flute', level: 0.42 },
      theme: ['2 19 4', '1 16 2, 4 21 3', '1 24 5', '2 19 4', '1 23 2, 4 19 3', '1 21 5', '1 16 2, 4 17 3', '2 14 5'],
      echo: 0.8,
      level: 0.44
    }
  },
  /* One camp at three hours: the same four chords. At noon a flute high over them. */
  campnoon: {
    place: [
      ['wind', 0.2],
      ['birds', 0.3]
    ],
    music: {
      root: 52,
      beat: 1.0,
      beats: 8,
      chords: CAMP_CHORDS,
      pad: 0.7,
      sound: 'strings',
      bright: 1400,
      roll: { with: 'harp', level: 0.34, spread: 0.5 },
      tune: { with: 'flute', level: 0.42 },
      theme: ['1 19 3, 5 24 2.5', '1 23 5', '1 21 3, 5 24 2.5', '1 19 5.5', '1 26 3, 5 24 2.5', '1 23 3, 5 19 2.5', '1 21 5', '1 19 6'],
      echo: 0.85,
      level: 0.35
    }
  },
  /* In the low sun: the harp alone, warm and close. */
  camp: {
    place: [
      ['wind', 0.16],
      ['birds', 0.16],
      ['crickets', 0.12]
    ],
    music: {
      root: 52,
      beat: 1.1,
      beats: 8,
      chords: CAMP_CHORDS,
      pad: 0.7,
      sound: 'strings',
      bright: 1000,
      bass: 0.25,
      roll: { with: 'harp', level: 0.38, spread: 0.7 },
      tune: { with: 'harp', level: 0.48 },
      theme: [
        '1 16 2, 4 19 3',
        '1 14 2, 4 19 3',
        '1 12 2, 4 16 3',
        '1 14 5',
        '1 19 2, 4 24 3',
        '1 23 2, 4 19 3',
        '1 21 2, 4 16 3',
        '1 14 5'
      ],
      echo: 0.85,
      level: 0.42
    }
  },
  /* And after sunset: a far choir, single notes of an electric piano. */
  campblue: {
    place: [
      ['wind', 0.1],
      ['crickets', 0.3]
    ],
    music: {
      root: 52,
      beat: 1.2,
      beats: 8,
      chords: CAMP_CHORDS,
      pad: 0.75,
      sound: 'choir',
      bright: 800,
      bass: 0.3,
      tune: { with: 'tine', level: 0.46 },
      theme: ['2 16 4', '2 19 4', '2 21 2, 5 19 2.5', '2 14 5', '2 24 4', '2 23 2, 5 19 2.5', '2 16 4', '2 14 5'],
      echo: 0.95,
      level: 0.42
    }
  }
};
/* A new scene is not silent before someone writes its own sounds. */
export const PLAIN_SOUNDSCAPE = {
  place: [['room', 0.4]],
  music: {
    root: 50,
    scale: MINOR,
    high: 72,
    beat: 0.9,
    beats: 8,
    chords: [
      [0, 7, 14, 15],
      [-4, 8, 12, 15],
      [3, 10, 14, 19],
      [-2, 5, 14, 17]
    ],
    pad: 0.7,
    bright: 850,
    tune: { with: 'keys', level: 0.42 },
    echo: 0.6,
    level: 0.4
  }
};
