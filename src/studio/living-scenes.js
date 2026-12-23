/* Scenes that move while you look: clouds, a glance, a passing car. */

import { Sim } from '../engine/index.js';

/* Each entry makes a fresh function for one visit: (c, seconds) => 0 nothing changed, 2 draw again. */
const cloudy = (t, a, sp) =>
  -Math.round(a * Math.max(0, Math.min(1, (Math.sin(t * sp) + 0.55 * Math.sin(t * sp * 2.3 + 1) - 0.15) * 1.15)));
const glance = (hold, away) => {
  let at = 0;
  let end = 0;
  let p = 0;
  return (c, t) => {
    if (!end) {
      at = t + away * 0.5;
      end = at + hold;
    }
    const q = t < at ? 0 : t < at + 0.13 ? 1 : t < end ? 2 : t < end + 0.13 ? 1 : 0;
    if (t > end + 0.13) {
      at = t + away * (0.6 + Math.random() * 0.8);
      end = at + hold * (0.75 + Math.random() * 0.6);
    }
    if (q === p) {
      return 0;
    }
    p = c.pose = q;
    return 2;
  };
};
/* Kana walks down the street in steps of 20 cm: eight pictures that begin again. After them Kana is one stride nearer.
   At the third picture (2) Kana stands and looks at us, then walks on, out of the frame, and a little later comes again. */
const WALK = [3, 4, 5, 6, 7, 8, 0, 1];
const STRIDE = [0.282, 1.6]; // in m: to the right, and nearer
const FAR = -6; // strides before the look
const GONE = 2; // strides after it
const walking = () => {
  let at = 0;
  let step = 0;
  let stride = -2; // the first time Kana is almost there
  return (c, t) => {
    if (t < at) {
      return 0;
    }
    const s = Sim.scenes[c.scene];
    const looks = step === WALK.length && stride === 0;
    if (step === WALK.length && !looks) {
      step = 0;
      stride = stride < GONE ? stride + 1 : FAR;
    }
    c.pose = looks ? 2 : WALK[step];
    const z = s.poses[c.pose].z;
    c.ms = z / (z - stride * STRIDE[1]);
    c.mx = ((s.f0 / 23.3) * stride * STRIDE[0] * c.ms) / z;
    at = t + (looks ? 2 + Math.random() : 0.15);
    if (looks) {
      step = 0;
      stride = 1;
    } else {
      step++;
    }
    return 2;
  };
};
/* Kana talks with both hands: [pose, seconds]. In the third pose (2) both arms are open. */
const TALK = [
  [2, 1.2],
  [1, 0.8],
  [0, 1.6],
  [1, 1],
  [0, 1.3],
  [1, 0.7]
];
const talking = () => {
  let at = 0;
  let i = -1;
  return (c, t) => {
    if (t < at) {
      return 0;
    }
    i = (i + 1) % TALK.length;
    c.pose = TALK[i][0];
    at = t + TALK[i][1] * (0.8 + Math.random() * 0.5);
    return 2;
  };
};
const MOVES = {
  portrait: () => {
    const g = glance(2.2, 6.5);
    return (c, t) => {
      const a = g(c, t);
      const l = cloudy(t, 4, 0.19);
      if (l !== c.lt) {
        c.lt = l;
        return 2;
      }
      return a;
    };
  },
  pet: () => glance(1.8, 5.5),
  market: walking,
  stage: talking,
  snow: () => glance(2.4, 6),
  fox: () => {
    let n = 0;
    let was = -1;
    const wings = [0, 1, 2, 1];
    return (c, t) => {
      c.mx = 0.055 * Math.sin(t * 0.62) + 0.02 * Math.sin(t * 1.7);
      c.my = 0.045 * Math.sin(t * 0.47 + 1) + 0.012 * Math.sin(t * 2.3);
      const beat = Math.sin(t * 0.8) > -0.35;
      n = beat ? Math.floor(t * 9) % 4 : 3;
      if (n !== was) {
        was = n;
        c.pose = wings[n];
      }
      return 2;
    };
  },
  bloom: () => {
    // The wind comes and goes, the flower sways with it, and now and then the wings close for a moment.
    let at = 0;
    let end = 0;
    return (c, t) => {
      const wind = 0.55 + 0.45 * Math.sin(t * 0.31);
      c.mx = wind * (0.008 * Math.sin(t * 1.9) + 0.003 * Math.sin(t * 3.7 + 1));
      c.my = Math.abs(c.mx) * 0.15;
      if (t > end) {
        at = t + 3 + Math.random() * 4;
        end = at + 1.6;
      }
      c.pose = t > at ? 1 : 0;
      return 2;
    };
  },
  bike: () => {
    // The cyclist enters on the left, leaves on the right and comes back. It takes about three times as long as in real life, or nobody could press in time.
    const [from, to, gap] = [-0.45, 0.87, 1];
    const speed = 0.285;
    let t0 = 0;
    return (c, t) => {
      t0 = t0 || t + from / speed;
      const x = Math.min(to, from + ((t - t0) % ((to - from) / speed + gap)) * speed);
      if (x === c.mx) {
        return 0;
      }
      c.mx = x;
      return 2;
    };
  },
  lookout: () => {
    let at = 0;
    return (c, t) => {
      const l = cloudy(t, 3, 0.17);
      let ch = 0;
      if (!at) {
        at = t + 5;
      }
      if (t > at) {
        c.pose = c.pose ? 0 : 1;
        at = t + (c.pose ? 2.5 : 4) + Math.random() * 4;
        ch = 2;
      }
      if (l !== c.lt) {
        c.lt = l;
        ch = 2;
      }
      return ch;
    };
  }, // the owl turns its head away and back
  night: () => {
    let l = 0;
    return (c, t) => {
      if (t - l < 0.09) {
        return 0;
      }
      c.ct = (c.ct || 0) + (l ? Math.min(0.3, t - l) : 0);
      l = t;
      return 2;
    };
  },
  window: () => (c, t) => {
    const l = cloudy(t, 6, 0.23);
    if (l === c.lt) {
      return 0;
    }
    c.lt = l;
    return 2;
  },
  falls: () => (c, t) => {
    const l = cloudy(t, 2, 0.13);
    if (l === c.lt) {
      return 0;
    }
    c.lt = l;
    return 2;
  }, // clouds pass over the gorge
  sea: () => (c, t) => {
    const l = cloudy(t, 3, 0.15);
    if (l === c.lt) {
      return 0;
    }
    c.lt = l;
    return 2;
  }
};
export const liveStep = () => {
  const f = {};
  return (c, t) => {
    const k = c.scene;
    if (!MOVES[k]) {
      return 0;
    }
    if (!f[k]) {
      f[k] = MOVES[k]();
    }
    return f[k](c, t);
  };
};
