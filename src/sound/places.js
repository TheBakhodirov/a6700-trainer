/* The sounds of a place: wind, waves, crickets, a church bell far away. A scene names what one hears there in src/content/sounds.js, as [name, loudness].
   Each sound is a function (tools) that starts what goes on all the time and returns {every: [least, most] seconds between two events, once(t)}, or {hear(c)} for what follows the thing that moves in the picture. */

import { makeEcho, noiseBuffer, struck } from './instruments.js';

const rand = (a, b) => a + Math.random() * (b - a);

const SOUNDS = {
  /* noise that swells and falls, darker and brighter */
  wind({ noise }) {
    const n = noise('bandpass', 420, 0.7);
    n.gain.gain.value = 0.35;
    const h = noise('bandpass', 1500, 1.2);
    h.gain.gain.value = 0.05;
    return {
      every: [2.5, 6],
      once(t) {
        const k = rand(0.15, 1);
        n.gain.gain.setTargetAtTime(0.2 + 0.6 * k, t, 1.6);
        n.filter.frequency.setTargetAtTime(260 + 380 * k, t, 1.8);
        h.gain.gain.setTargetAtTime(0.14 * k * k, t, 1.4);
      }
    };
  },
  /* leaves in the wind: the high part of the noise alone */
  leaves({ noise }) {
    const n = noise('bandpass', 3800, 0.5);
    n.gain.gain.value = 0.12;
    return {
      every: [2, 5],
      once(t) {
        n.gain.gain.setTargetAtTime(rand(0.06, 0.5), t, 1.1);
      }
    };
  },
  /* a wave comes in, breaks and runs back over the sand */
  waves({ noise }) {
    const deep = noise('lowpass', 320, 0.3);
    deep.gain.gain.value = 0.35;
    const foam = noise('bandpass', 1400, 0.4);
    foam.gain.gain.value = 0.05;
    return {
      every: [6.5, 10],
      once(t) {
        const k = rand(0.55, 1);
        const up = rand(2, 3);
        deep.gain.gain.setTargetAtTime(0.9 * k, t, up * 0.5);
        deep.gain.gain.setTargetAtTime(0.35, t + up, 1.8);
        foam.gain.gain.setTargetAtTime(0.5 * k, t + up * 0.6, up * 0.3);
        foam.gain.gain.setTargetAtTime(0.05, t + up * 1.5, 1.5);
        foam.filter.frequency.setTargetAtTime(1100, t, 0.5);
        foam.filter.frequency.setTargetAtTime(2900, t + up, 1.6);
      }
    };
  },
  /* falling water: deep, middle and spray at once, almost steady */
  fall({ noise }) {
    noise('lowpass', 240, 0.3).gain.gain.value = 0.7;
    const mid = noise('bandpass', 900, 0.3);
    mid.gain.gain.value = 0.5;
    noise('highpass', 3200, 0.3).gain.gain.value = 0.28;
    return {
      every: [0.6, 1.8],
      once(t) {
        mid.gain.gain.setTargetAtTime(rand(0.4, 0.6), t, 0.4);
      }
    };
  },
  /* small water against a wall: a few round drops */
  lapping({ noise, ctx, spot }) {
    noise('lowpass', 420, 0.3).gain.gain.value = 0.16;
    return {
      every: [0.5, 2.6],
      once(t) {
        const o = spot(rand(-0.7, 0.7), 0.12);
        for (let i = 0, a = t; i < rand(1, 4); i++, a += rand(0.07, 0.2)) {
          drop(ctx, o, a, rand(320, 760), rand(0.2, 0.5));
        }
      }
    };
  },
  /* crickets: each repeats its own chirp of three or four pulses */
  crickets({ ctx, out, sources, spot }) {
    const them = [
      [4150, 0.62, -0.6, 0.5],
      [4520, 0.81, 0.7, 0.3],
      [3890, 1.07, 0.15, 0.2]
    ].map(([f, gap, x, l]) => {
      const g = ctx.createGain();
      g.gain.value = 0;
      const o = ctx.createOscillator();
      o.frequency.value = f;
      o.connect(g).connect(spot(x, l * 0.22, out));
      o.start();
      sources.push(o);
      return { g, gap, at: 0 };
    });
    return {
      every: [1, 1],
      once(t) {
        for (const c of them) {
          c.at = Math.max(c.at, t);
          for (; c.at < t + 1; c.at += c.gap * rand(0.97, 1.03)) {
            for (let i = 0; i < 3; i++) {
              const a = c.at + i * 0.034;
              c.g.gain.setValueAtTime(0, a);
              c.g.gain.linearRampToValueAtTime(1, a + 0.008);
              c.g.gain.linearRampToValueAtTime(0, a + 0.026);
            }
          }
          if (Math.random() < 0.08) {
            c.at += rand(1, 4); // it listens for a moment
          }
        }
      }
    };
  },
  /* grasshoppers and other small wings over a meadow */
  meadow({ noise }) {
    const n = noise('bandpass', 6400, 6);
    n.gain.gain.value = 0;
    return {
      every: [2.5, 7],
      once(t) {
        const end = t + rand(0.8, 2.2);
        const l = rand(0.15, 0.6);
        for (let a = t; a < end; a += 0.09) {
          n.gain.gain.setValueAtTime(0, a);
          n.gain.gain.linearRampToValueAtTime(l, a + 0.03);
          n.gain.gain.linearRampToValueAtTime(0, a + 0.075);
        }
      }
    };
  },
  /* small birds: a phrase of quick notes that slide up or down */
  birds({ ctx, spot }) {
    const songs = Array.from({ length: 3 }, () => ({
      x: rand(-0.8, 0.8),
      far: rand(0.3, 1),
      notes: Array.from({ length: Math.round(rand(2, 6)) }, () => [rand(2500, 4600), rand(0.75, 1.3), rand(0.05, 0.14), rand(0.03, 0.12)])
    }));
    return {
      every: [2, 8],
      once(t) {
        const s = songs[Math.floor(Math.random() * songs.length)];
        const o = spot(s.x, 0.09 * s.far, null, 0.6);
        let a = t;
        for (const [f, slide, long, gap] of s.notes) {
          glide(ctx, o, 'sine', a, long, [f, f * slide], 1);
          a += long + gap;
        }
      }
    };
  },
  /* gulls: a cry that goes up and falls, several times */
  gulls({ ctx, spot }) {
    return {
      every: [6, 16],
      once(t) {
        const o = spot(rand(-0.8, 0.8), rand(0.04, 0.12), null, 0.8);
        const q = ctx.createBiquadFilter();
        q.type = 'bandpass';
        q.frequency.value = 1900;
        q.Q.value = 1.1;
        q.connect(o);
        const f = rand(760, 900);
        let a = t;
        for (let i = 0, n = Math.round(rand(2, 5)); i < n; i++) {
          const long = i ? rand(0.22, 0.32) : rand(0.4, 0.6);
          glide(ctx, q, 'sawtooth', a, long, [f, f * 1.42, f * 1.3, f * 0.95], 1);
          a += long + rand(0.08, 0.16);
        }
      }
    };
  },
  /* a raven far away: low and rough */
  raven({ ctx, spot }) {
    return {
      every: [14, 34],
      once(t) {
        const o = spot(rand(-0.3, 0.3), 0.1, null, 1);
        const q = ctx.createBiquadFilter();
        q.type = 'bandpass';
        q.frequency.value = 1150;
        q.Q.value = 1.6;
        q.connect(o);
        const rough = ctx.createGain();
        rough.gain.value = 0.6;
        rough.connect(q);
        const n = Math.round(rand(2, 3));
        const m = ctx.createOscillator();
        const d = ctx.createGain();
        d.gain.value = 0.4;
        m.frequency.value = 62;
        m.connect(d).connect(rough.gain);
        m.start(t);
        m.stop(t + n * 0.6 + 0.2);
        for (let i = 0; i < n; i++) {
          glide(ctx, rough, 'sawtooth', t + i * 0.56, 0.32, [330, 390, 300], 1);
        }
      }
    };
  },
  /* the bell of the church tower, over the water */
  tower({ ctx, spot }) {
    return {
      every: [38, 70],
      first: 9,
      once(t) {
        const o = spot(-0.1, 0.17, null, 1.2);
        for (let i = 0; i < 3; i++) {
          struck(ctx, o, t + i * 2.4, 294, 0.5, [
            [0.5, 0.5, 6],
            [1, 0.6, 4],
            [1.19, 0.35, 3],
            [1.5, 0.2, 2.4],
            [2, 0.4, 2],
            [2.67, 0.15, 1],
            [4.1, 0.08, 0.5]
          ]);
        }
      }
    };
  },
  /* a quiet room: hardly more than air */
  room({ noise }) {
    noise('lowpass', 260, 0.3).gain.gain.value = 0.4;
    return {};
  },
  /* a clock on the wall */
  clock({ ctx, spot }) {
    const o = spot(0.45, 0.1, null, 0.5);
    let n = 0;
    return {
      every: [1, 1],
      once(t) {
        const f = n++ % 2 ? 1750 : 2100;
        struck(
          ctx,
          o,
          t,
          f,
          0.3,
          [
            [1, 0.6, 0.035],
            [2.3, 0.4, 0.02]
          ],
          0.001
        );
      }
    };
  },
  /* people who talk at other tables, without words */
  murmur({ noise }) {
    const them = [
      [310, 0.5],
      [520, 0.4],
      [840, 0.16]
    ].map(([f, l]) => {
      const n = noise('bandpass', f, 2.2);
      n.gain.gain.value = 0;
      return { n, f, l, at: 0 };
    });
    return {
      every: [1, 1],
      once(t) {
        for (const p of them) {
          p.at = Math.max(p.at, t);
          while (p.at < t + 1) {
            const speaks = Math.random() < 0.8;
            p.n.gain.gain.setTargetAtTime(speaks ? p.l * rand(0.35, 1) : p.l * 0.1, p.at, 0.05);
            p.n.filter.frequency.setTargetAtTime(p.f * rand(0.8, 1.3), p.at, 0.06);
            p.at += speaks ? rand(0.1, 0.26) : rand(0.3, 0.9);
          }
        }
      }
    };
  },
  /* a cup is put down, a spoon touches it */
  cups({ ctx, spot }) {
    return {
      every: [5, 15],
      once(t) {
        const o = spot(rand(-0.8, 0.8), rand(0.03, 0.08), null, 0.8);
        const f = rand(1900, 2900);
        for (let i = 0, a = t; i < rand(1, 3.5); i++, a += rand(0.08, 0.3)) {
          struck(
            ctx,
            o,
            a,
            f * rand(0.98, 1.02),
            rand(0.3, 0.8),
            [
              [1, 0.6, 0.35],
              [2.32, 0.35, 0.2],
              [3.9, 0.15, 0.08]
            ],
            0.001
          );
        }
      }
    };
  },
  /* a city some streets away */
  city({ noise }) {
    noise('lowpass', 190, 0.4).gain.gain.value = 0.6;
    const n = noise('bandpass', 480, 0.6);
    n.gain.gain.value = 0.1;
    return {
      every: [3, 8],
      once(t) {
        n.gain.gain.setTargetAtTime(rand(0.05, 0.22), t, 2);
      }
    };
  },
  /* a car drives past, from one side to the other */
  cars({ noise }) {
    const n = noise('bandpass', 500, 0.5);
    n.gain.gain.value = 0;
    return {
      every: [7, 15],
      once(t) {
        const way = Math.random() < 0.5 ? 1 : -1;
        const long = rand(3.5, 5.5);
        const l = rand(0.4, 0.9);
        n.pan.pan.setValueAtTime(-0.8 * way, t);
        n.pan.pan.linearRampToValueAtTime(0.8 * way, t + long);
        n.gain.gain.setTargetAtTime(l, t + long * 0.15, long * 0.13);
        n.gain.gain.setTargetAtTime(0, t + long * 0.52, long * 0.14);
        n.filter.frequency.setTargetAtTime(1000, t, long * 0.2);
        n.filter.frequency.setTargetAtTime(380, t + long * 0.5, long * 0.15);
      }
    };
  },
  /* the tyres and the freewheel of the cyclist: loud in front of you, on the side where the cyclist is */
  bicycle({ noise, ctx, sources }) {
    const tyres = noise('bandpass', 1300, 0.6);
    tyres.gain.gain.value = 0;
    const clicks = noise('bandpass', 4300, 3);
    clicks.gain.gain.value = 0;
    const beat = ctx.createOscillator();
    beat.type = 'sawtooth';
    beat.frequency.value = 23;
    const depth = ctx.createGain();
    depth.gain.value = 0;
    beat.connect(depth).connect(clicks.gain.gain);
    beat.start();
    sources.push(beat);
    return {
      hear(c, t) {
        const x = (c.mx || 0) + 0.3; // the place in the picture, 0.5 is the middle
        const near = Math.max(0, 1 - Math.abs(x - 0.5) / 0.62) ** 1.6;
        for (const [p, l] of [
          [tyres.gain.gain, 0.55 * near],
          [clicks.gain.gain, 0.22 * near],
          [depth.gain, 0.22 * near]
        ]) {
          p.cancelScheduledValues(t);
          p.setTargetAtTime(l, t, 0.06);
          p.setTargetAtTime(0, t + 0.4, 0.25); // while a photo is shown the cyclist stands still, and nobody says so
        }
        const side = Math.max(-0.9, Math.min(0.9, (x - 0.5) * 1.8));
        tyres.pan.pan.setTargetAtTime(side, t, 0.06);
        clicks.pan.pan.setTargetAtTime(side, t, 0.06);
      }
    };
  }
};
export const PLACE_SOUNDS = Object.keys(SOUNDS);

/* A tone that slides through several frequencies. */
function glide(ctx, out, type, t, long, F, v) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(F[0], t);
  F.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (long * (i + 1)) / (F.length - 1)));
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + long * 0.2);
  g.gain.setValueAtTime(v, t + long * 0.6);
  g.gain.linearRampToValueAtTime(0, t + long);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + long + 0.02);
}
/* A drop of water: a short tone that goes up. */
const drop = (ctx, out, t, f, v) => glide(ctx, out, 'sine', t, 0.075, [f, f * 1.7], v);

/* list: [[name, loudness]]. Returns fill(until) as the music does, hear(c) for each step of the picture, and stop(). */
export function makePlace(ctx, out, list, start) {
  const sources = [];
  let echo = null; // an echo is work for a phone, so only places that need one have it
  const parts = list.map(([name, level]) => {
    const own = ctx.createGain();
    own.gain.value = level;
    own.connect(out);
    const far = () => {
      if (!echo) {
        echo = makeEcho(ctx, 2);
        echo.connect(out);
      }
      return echo;
    };
    const noise = (type, f, Q) => {
      const s = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      s.buffer = noiseBuffer(ctx);
      s.loop = true;
      s.loopStart = s.buffer.loopFrom;
      s.loopEnd = s.buffer.duration;
      filter.type = type;
      filter.frequency.value = f;
      filter.Q.value = Q;
      s.connect(filter).connect(gain).connect(pan).connect(own);
      s.start(start, rand(s.loopStart, s.loopEnd - 0.1));
      sources.push(s);
      return { filter, gain, pan };
    };
    /* A point in the room: x from left −1 to right 1, and how much of it comes back as an echo. */
    const spot = (x, l, to, back = 0) => {
      const p = ctx.createStereoPanner();
      const g = ctx.createGain();
      p.pan.value = x;
      g.gain.value = l;
      g.connect(p).connect(to || own);
      if (back) {
        const e = ctx.createGain();
        e.gain.value = back * 2 * level;
        p.connect(e).connect(far());
      }
      return g;
    };
    const part = SOUNDS[name]({ ctx, out: own, noise, spot, sources });
    return Object.assign(part, { at: start + (part.first ?? (part.every ? Math.random() * part.every[0] : 0)) });
  });
  return {
    fill(until) {
      for (const p of parts) {
        while (p.every && p.at < until) {
          p.once(p.at);
          p.at += rand(...p.every);
        }
      }
    },
    hear(c) {
      parts.forEach(p => p.hear && p.hear(c, ctx.currentTime));
    },
    stop() {
      sources.forEach(s => s.stop());
    }
  };
}
