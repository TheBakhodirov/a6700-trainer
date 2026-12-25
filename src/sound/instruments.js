/* What music and places are made of: noise, an echo of the room, and some instruments. Nothing is recorded, all of it is calculated here, so it needs no files.
   Every instrument is a function (context, output, start in s, frequency in Hz, loudness 0 to 1, …) and cleans up after itself. */

const NOISE = 6; // seconds until the noise begins again
const store = new WeakMap(); // the noise and the plucked strings of each audio context
const kept = (ctx, key, make) => {
  if (!store.has(ctx)) {
    store.set(ctx, new Map());
  }
  const m = store.get(ctx);
  if (!m.has(key)) {
    m.set(key, make());
  }
  return m.get(key);
};

export const hertz = note => 440 * 2 ** ((note - 69) / 12); // from the number of a piano key, 60 is the middle C

/* Pink noise: as loud in every octave, like wind and water. */
export const noiseBuffer = ctx =>
  kept(ctx, 'noise', () => {
    const b = ctx.createBuffer(1, NOISE * ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    const s = [0, 0, 0];
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      s[0] = 0.99765 * s[0] + w * 0.099046;
      s[1] = 0.963 * s[1] + w * 0.2965164;
      s[2] = 0.57 * s[2] + w * 1.0526913;
      d[i] = (s[0] + s[1] + s[2] + w * 0.1848) * 0.16;
    }
    const n = ctx.sampleRate / 10; // the end runs into the beginning, or one would hear a click
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const e = d.length - n + i;
      d[e] = d[e] * Math.sqrt(1 - k) + d[i] * Math.sqrt(k);
    }
    b.loopFrom = n / ctx.sampleRate;
    return b;
  });

/* The echo of a large, soft room. */
export function makeEcho(ctx, seconds) {
  const c = ctx.createConvolver();
  c.buffer = kept(ctx, 'echo' + seconds, () => {
    const n = Math.floor(seconds * ctx.sampleRate);
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (const ch of [0, 1]) {
      const d = b.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * k); // walls and air swallow the high tones first
        d[i] = low * Math.exp(-5.5 * k) * Math.min(1, i / (0.012 * ctx.sampleRate));
      }
    }
    return b;
  });
  return c;
}

const gain = (ctx, value) => {
  const g = ctx.createGain();
  g.gain.value = value;
  return g;
};
const lowpass = (ctx, f) => {
  const q = ctx.createBiquadFilter();
  q.type = 'lowpass';
  q.frequency.value = f;
  q.Q.value = 0.4;
  return q;
};
function voice(ctx, out, type, f, from, to, cents) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.detune.value = cents || 0;
  o.connect(out);
  o.start(from);
  o.stop(to);
  return o;
}
/* A sound of several pure tones: [times the frequency, loudness, seconds until it is gone]. */
export function struck(ctx, out, t, f, v, tones, attack = 0.004) {
  for (const [k, l, d] of tones) {
    if (f * k > 9000) {
      continue;
    }
    const g = gain(ctx, 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * l, t + attack);
    g.gain.exponentialRampToValueAtTime(1e-4 * v, t + attack + d);
    g.connect(out);
    voice(ctx, g, 'sine', f * k, t, t + attack + d);
  }
}

const KEYS = [
  [1, 0.8, 3.2],
  [2, 0.22, 1.7],
  [3, 0.07, 0.9],
  [4.02, 0.03, 0.5]
];
const BELL = [
  [1, 0.55, 4.5],
  [2.004, 0.2, 3],
  [3.01, 0.1, 1.6],
  [5.4, 0.035, 0.7]
];
const TINE = [
  [1, 0.8, 3.6],
  [2, 0.1, 2.2],
  [3, 0.05, 1.2],
  [7.02, 0.035, 0.25]
];
const KALIMBA = [
  [1, 0.8, 1.6],
  [2, 0.08, 0.6],
  [5.6, 0.05, 0.12]
];
/* A string, plucked: a short noise that runs in a circle and gets softer each time. */
const string = (ctx, note) =>
  kept(ctx, 'string' + note, () => {
    const rate = ctx.sampleRate;
    const f = hertz(note);
    const n = Math.floor(2.6 * rate);
    const b = ctx.createBuffer(1, n, rate);
    const d = b.getChannelData(0);
    const p = Math.max(2, Math.round(rate / f + 0.5));
    let last = 0;
    let mean = 0;
    for (let i = 0; i < p; i++) {
      last += (Math.random() * 2 - 1 - last) * 0.42;
      d[i] = last;
      mean += last / p;
    }
    let peak = 0;
    for (let i = 0; i < p; i++) {
      d[i] -= mean;
      peak = Math.max(peak, Math.abs(d[i]));
    }
    for (let i = 0; i < p; i++) {
      d[i] /= peak;
    }
    const hold = 0.001 ** (1 / (f * 2.2)); // gone after 2.2 s
    for (let i = p; i < n; i++) {
      d[i] = hold * 0.5 * (d[i - p] + d[i - p + 1]);
    }
    for (let i = 0; i < rate / 20; i++) {
      d[n - 1 - i] *= i / (rate / 20);
    }
    b.exact = f / (rate / (p - 0.5)); // a circle has a whole number of samples, so the pitch is put right when it is played
    return b;
  });

export const INSTRUMENTS = {
  /* a piano with felt on its hammers */
  keys: (ctx, out, t, note, v) => struck(ctx, out, t, hertz(note), v * 0.5, KEYS, 0.012),
  /* a music box, or glass */
  bell: (ctx, out, t, note, v) => struck(ctx, out, t, hertz(note), v * 0.42, BELL),
  /* an electric piano: soft, with a little metal at the start */
  tine: (ctx, out, t, note, v) => struck(ctx, out, t, hertz(note), v * 0.5, TINE, 0.008),
  /* a thumb piano: short and round */
  kalimba: (ctx, out, t, note, v) => struck(ctx, out, t, hertz(note), v * 0.6, KALIMBA, 0.005),
  /* a harp */
  harp(ctx, out, t, note, v) {
    const s = ctx.createBufferSource();
    const g = gain(ctx, v * 0.8);
    s.buffer = string(ctx, note);
    s.playbackRate.value = s.buffer.exact;
    s.connect(lowpass(ctx, 1500)).connect(g).connect(out);
    s.start(t);
  },
  /* a quiet flute. long: seconds */
  flute(ctx, out, t, note, v, long) {
    const d = Math.max(0.5, long || 1.5);
    const g = gain(ctx, 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * 0.17, t + 0.16);
    g.gain.setValueAtTime(v * 0.17, t + d * 0.6);
    g.gain.linearRampToValueAtTime(0, t + d + 0.35);
    g.connect(out);
    const f = hertz(note);
    const end = t + d + 0.4;
    const a = voice(ctx, g, 'sine', f, t, end);
    const h = gain(ctx, 0.16);
    h.connect(g);
    const b = voice(ctx, h, 'triangle', f * 2, t, end);
    const depth = gain(ctx, 0);
    depth.gain.setValueAtTime(0, t + 0.3);
    depth.gain.linearRampToValueAtTime(9, t + 0.9);
    voice(ctx, depth, 'sine', 4.7, t, end);
    depth.connect(a.detune);
    depth.connect(b.detune);
  }
};
/* What plays a long chord: its waves with their detuning in cents, how much they tremble (cents) and, for a choir, the tones that a mouth lets through: [Hz, how much]. */
const PADS = {
  soft: {
    waves: [
      ['triangle', -5],
      ['sawtooth', 5]
    ]
  },
  strings: {
    waves: [
      ['sawtooth', -8],
      ['sawtooth', 7]
    ],
    shake: 7
  },
  choir: {
    waves: [
      ['sawtooth', -9],
      ['triangle', 8]
    ],
    shake: 11,
    mouth: [
      [480, 1.3],
      [880, 0.9],
      [2500, 0.12]
    ]
  }
};
/* A long chord that swells and fades. bright: the highest frequency that stays, in Hz. */
export function pad(ctx, out, t, notes, v, long, bright, sound = 'soft') {
  const { waves, shake, mouth } = PADS[sound];
  const q = lowpass(ctx, bright * 0.6);
  q.frequency.setValueAtTime(bright * 0.6, t);
  q.frequency.linearRampToValueAtTime(bright, t + long * 0.5);
  q.frequency.linearRampToValueAtTime(bright * 0.5, t + long * 1.45);
  const g = gain(ctx, 0);
  const l = (v * 0.17) / Math.sqrt(notes.length);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(l, t + long * 0.35);
  g.gain.setValueAtTime(l, t + long * 1.05);
  g.gain.linearRampToValueAtTime(0, t + long * 1.45); // the next chord is there before this one goes, so nobody hears a gap
  g.connect(out);
  if (mouth) {
    for (const [f, l] of mouth) {
      const m = ctx.createBiquadFilter();
      m.type = 'bandpass';
      m.frequency.value = f;
      m.Q.value = 2.5;
      q.connect(m).connect(gain(ctx, l)).connect(g);
    }
    q.connect(gain(ctx, 0.35)).connect(g);
  } else {
    q.connect(g);
  }
  const end = t + long * 1.46;
  const depth = shake && gain(ctx, shake);
  if (depth) {
    voice(ctx, depth, 'sine', 4.6, t, end);
  }
  for (const n of notes) {
    for (const [type, cents] of waves) {
      const o = voice(ctx, q, type, hertz(n), t, end, cents);
      if (depth) {
        depth.connect(o.detune);
      }
    }
  }
}
/* A low tone under a chord. */
export const bass = (ctx, out, t, note, v, long) =>
  struck(
    ctx,
    out,
    t,
    hertz(note),
    v * 0.5,
    [
      [1, 0.8, long],
      [2, 0.25, long * 0.6],
      [3, 0.06, long * 0.3]
    ],
    0.03
  );
