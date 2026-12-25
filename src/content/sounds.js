/* What each place sounds like in the Studio: the place itself, and its music. All of it is calculated while it plays, see src/sound/.
   place: [name of a sound in src/sound/places.js, loudness]. Only what is really in the picture or could be near it. The owl is a barn owl, which does not hoot, so one hears the raven.
   music: root the key note as a piano key (60 is the middle C), scale its steps, chords in half steps above the root, the lowest first. beat: seconds. beats: how many a chord lasts.
     pad: loudness of the soft chord, bright: how clear it is, in Hz. bass: loudness of the low tone.
     figure: a pattern that goes round. steps count the tones of the chord, null is a rest, each: beats from one to the next, up: half steps higher.
     tune: the instrument of the melody. high: the middle of the melody. echo: from 0 near to 1 far. level: loudness of all.
   No words are sung, and nothing is loud or sudden: this plays while someone thinks about a photo. */

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const FIVE = [0, 2, 4, 7, 9]; // only the five notes that always fit together
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

export const SOUNDSCAPES = {
  cafe: {
    place: [
      ['murmur', 0.5],
      ['cups', 0.8],
      ['room', 0.4]
    ],
    music: {
      root: 53,
      scale: MAJOR,
      high: 72,
      beat: 0.66,
      beats: 8,
      chords: [
        [0, 7, 11, 16],
        [-3, 7, 12, 16],
        [2, 9, 12, 17],
        [-5, 5, 11, 14]
      ],
      pad: 0.35,
      bright: 900,
      bass: 0.55,
      figure: { with: 'keys', steps: [null, 1, 2, 3, null, 2, 1, null], each: 1, level: 0.45 },
      tune: { with: 'keys', level: 0.5 },
      echo: 0.3,
      level: 0.42
    }
  },
  portrait: {
    place: [
      ['leaves', 0.35],
      ['birds', 0.8]
    ],
    music: {
      root: 55,
      scale: MAJOR,
      high: 74,
      beat: 0.62,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [-3, 4, 12, 16],
        [-7, 5, 9, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.4,
      bright: 1000,
      figure: { with: 'pluck', steps: [0, 1, 2, 3, 2, 1, 2, 1], each: 0.5, level: 0.6 },
      tune: { with: 'keys', level: 0.42 },
      echo: 0.35,
      level: 0.39
    }
  },
  fox: {
    place: [
      ['waves', 0.45],
      ['wind', 0.3],
      ['gulls', 1]
    ],
    music: {
      root: 50,
      scale: FIVE,
      high: 74,
      beat: 0.7,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-5, 7, 14, 19],
        [-3, 9, 12, 16],
        [5, 9, 12, 19]
      ],
      pad: 0.6,
      bright: 1200,
      figure: { with: 'pluck', steps: [0, null, 2, null, 3, null, 2, 1], each: 0.5, level: 0.48 },
      tune: { with: 'flute', level: 0.4 },
      echo: 0.55,
      level: 0.45
    }
  },
  sea: {
    place: [
      ['waves', 0.62],
      ['wind', 0.15]
    ],
    music: {
      root: 52,
      scale: MINOR,
      high: 71,
      beat: 0.95,
      beats: 8,
      chords: [
        [0, 7, 14, 15],
        [-4, 8, 12, 15],
        [3, 10, 14, 19],
        [-2, 5, 14, 17]
      ],
      pad: 0.8,
      bright: 800,
      bass: 0.35,
      tune: { with: 'keys', level: 0.5 },
      echo: 0.7,
      level: 0.32
    }
  },
  night: {
    place: [
      ['city', 0.45],
      ['cars', 0.5]
    ],
    music: {
      root: 57,
      scale: DORIAN,
      high: 72,
      beat: 0.74,
      beats: 8,
      chords: [
        [0, 10, 14, 15],
        [-7, 9, 12, 14],
        [-2, 9, 14, 17],
        [-5, 7, 10, 14]
      ],
      pad: 0.55,
      bright: 750,
      bass: 0.6,
      figure: { with: 'keys', steps: [null, 1, null, 2, 3, null, 2, null], each: 1, level: 0.39 },
      tune: { with: 'keys', level: 0.42 },
      echo: 0.5,
      level: 0.4
    }
  },
  birthday: {
    place: [['room', 0.5]],
    music: {
      root: 53,
      scale: FIVE,
      high: 81,
      beat: 0.52,
      beats: 6,
      chords: [
        [0, 7, 12, 16],
        [-7, 5, 9, 12],
        [-3, 7, 12, 16],
        [-5, 5, 11, 14]
      ],
      pad: 0.35,
      bright: 900,
      figure: { with: 'pluck', steps: [0, 2, 3, 1, 2, 3], each: 1, level: 0.45 },
      tune: { with: 'bell', level: 0.42 },
      echo: 0.35,
      level: 0.5
    }
  },
  window: {
    place: [
      ['room', 0.35],
      ['birds', 0.35],
      ['clock', 0.35]
    ],
    music: {
      root: 48,
      scale: MAJOR,
      high: 72,
      beat: 0.78,
      beats: 8,
      chords: [
        [0, 7, 16, 19],
        [4, 11, 14, 19],
        [5, 12, 16, 21],
        [7, 12, 14, 19]
      ],
      pad: 0.45,
      bright: 1000,
      figure: { with: 'keys', steps: [0, 1, 2, 3, null, 2, 1, null], each: 1, level: 0.48 },
      tune: { with: 'keys', level: 0.42 },
      echo: 0.4,
      level: 0.39
    }
  },
  pet: {
    place: [
      ['room', 0.45],
      ['clock', 0.4]
    ],
    music: {
      root: 50,
      scale: FIVE,
      high: 74,
      beat: 0.48,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [5, 9, 12, 17],
        [-3, 9, 12, 16],
        [-5, 7, 11, 14]
      ],
      pad: 0.2,
      bright: 900,
      bass: 0.4,
      figure: { with: 'pluck', steps: [0, null, 2, 1, null, 3, 2, null], each: 0.5, level: 0.63 },
      tune: { with: 'pluck', level: 0.5 },
      echo: 0.22,
      level: 0.49
    }
  },
  snow: {
    place: [['wind', 0.4]],
    music: {
      root: 58,
      scale: LYDIAN,
      high: 82,
      beat: 0.86,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [2, 9, 14, 18],
        [-3, 4, 12, 19],
        [-5, 7, 11, 14]
      ],
      pad: 0.65,
      bright: 1000,
      tune: { with: 'bell', level: 0.36 },
      echo: 0.7,
      level: 0.49
    }
  },
  bike: {
    place: [
      ['city', 0.35],
      ['birds', 0.25],
      ['bicycle', 0.7]
    ],
    music: {
      root: 52,
      scale: FIVE,
      high: 76,
      beat: 0.5,
      beats: 8,
      chords: [
        [0, 7, 12, 16],
        [-3, 7, 12, 16],
        [5, 9, 12, 19],
        [-5, 7, 14, 17]
      ],
      pad: 0.35,
      bright: 1300,
      bass: 0.45,
      figure: { with: 'pluck', steps: [0, 2, 3, 2, 1, 2, 3, 2], each: 0.5, level: 0.57 },
      tune: { with: 'keys', level: 0.36 },
      echo: 0.3,
      level: 0.4
    }
  },
  harbour: {
    place: [
      ['lapping', 1],
      ['city', 0.2],
      ['tower', 0.7]
    ],
    music: {
      root: 51,
      scale: LYDIAN,
      high: 70,
      beat: 0.9,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [2, 9, 12, 18],
        [-5, 7, 11, 14]
      ],
      pad: 0.7,
      bright: 850,
      bass: 0.4,
      tune: { with: 'keys', level: 0.46 },
      echo: 0.65,
      level: 0.42
    }
  },
  falls: {
    place: [
      ['fall', 0.33],
      ['birds', 0.4]
    ],
    music: {
      root: 55,
      scale: FIVE,
      high: 74,
      beat: 0.85,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [-7, 5, 12, 16],
        [-5, 7, 14, 19]
      ],
      pad: 0.75,
      bright: 1000,
      tune: { with: 'flute', level: 0.42 },
      echo: 0.7,
      level: 0.48
    }
  },
  bloom: {
    place: [
      ['meadow', 0.5],
      ['birds', 0.7],
      ['leaves', 0.2]
    ],
    music: {
      root: 57,
      scale: MAJOR,
      high: 76,
      beat: 0.68,
      beats: 6,
      chords: [
        [0, 7, 12, 16],
        [5, 12, 16, 21],
        [2, 9, 14, 17],
        [-5, 7, 14, 17]
      ],
      pad: 0.45,
      bright: 1100,
      figure: { with: 'pluck', steps: [0, 1, 2, 3, 2, 1], each: 1, level: 0.54 },
      tune: { with: 'bell', level: 0.26 },
      echo: 0.5,
      level: 0.55
    }
  },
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
  lookout: {
    place: [
      ['wind', 0.55],
      ['birds', 0.3],
      ['raven', 1]
    ],
    music: {
      root: 50,
      scale: DORIAN,
      high: 69,
      beat: 0.95,
      beats: 8,
      chords: [
        [0, 7, 14, 15],
        [5, 12, 15, 21],
        [-2, 5, 14, 17],
        [-5, 7, 10, 14]
      ],
      pad: 0.75,
      bright: 850,
      tune: { with: 'flute', level: 0.42 },
      echo: 0.7,
      level: 0.48
    }
  },
  lounge: {
    place: [
      ['room', 0.45],
      ['clock', 0.5]
    ],
    music: {
      root: 48,
      scale: MAJOR,
      high: 69,
      beat: 0.85,
      beats: 8,
      chords: [
        [2, 12, 17, 21],
        [-5, 11, 17, 21],
        [0, 11, 16, 19],
        [-3, 12, 16, 19]
      ],
      pad: 0.45,
      bright: 750,
      bass: 0.55,
      figure: { with: 'keys', steps: [null, 1, 2, null, 3, null, null, 2], each: 1, level: 0.39 },
      tune: { with: 'keys', level: 0.42 },
      echo: 0.4,
      level: 0.5
    }
  },
  /* The scene with this id is still on its way into the trainer. */
  bedroom: {
    place: [
      ['room', 0.3],
      ['waves', 0.3]
    ],
    music: {
      root: 53,
      scale: FIVE,
      high: 72,
      beat: 0.8,
      beats: 8,
      chords: [
        [0, 7, 14, 16],
        [-3, 7, 12, 16],
        [5, 9, 16, 19],
        [-5, 7, 14, 17]
      ],
      pad: 0.55,
      bright: 900,
      figure: { with: 'pluck', steps: [0, 1, 3, 2, null, 1, 2, null], each: 1, level: 0.48 },
      tune: { with: 'keys', level: 0.4 },
      echo: 0.5,
      level: 0.48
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
