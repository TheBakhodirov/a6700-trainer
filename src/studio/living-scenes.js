/* Scenes that move while you look: clouds, a glance, a passing car. */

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
/* Malik sings: [pose, seconds]. In the third pose (2) both arms are open. */
const SONG = [
  [0, 2.2],
  [1, 1.6],
  [2, 1.5],
  [1, 1.1]
];
const singing = () => {
  let at = 0;
  let i = -1;
  return (c, t) => {
    if (t < at) {
      return 0;
    }
    i = (i + 1) % SONG.length;
    c.pose = SONG[i][0];
    at = t + SONG[i][1] * (0.8 + Math.random() * 0.5);
    return 2;
  };
};
const MOVES = {
  atelier: () => glance(2.6, 5),
  singer: singing,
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
