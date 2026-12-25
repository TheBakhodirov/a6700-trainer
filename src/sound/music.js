/* Plays the music of a scene. A piece in src/content/sounds.js says which chords, how fast, which instruments and the theme.
   The Milky Way and scenes without a theme have a melody that is made up while it plays: a short idea comes back again and again, a little different.
   The music has no end and no beginning again: each chord fades into the next one, also from the last to the first. Only the melody rests now and then. */

import { INSTRUMENTS, bass, makeEcho, pad } from './instruments.js';

const ROUNDS = 4; // through all chords with a melody, before one round of chords alone

/* The notes of a scale around a height, as piano keys. */
const ladder = (piece, low, high) => {
  const l = [];
  for (let n = low; n <= high; n++) {
    if (piece.scale.includes((((n - piece.root) % 12) + 12) % 12)) {
      l.push(n);
    }
  }
  return l;
};
const nearest = (list, note) => list.reduce((a, b) => (Math.abs(b - note) < Math.abs(a - note) ? b : a));

/* A few notes: [beat, steps up or down from the first note, length in beats]. */
export function makeIdea(beats, random) {
  const idea = [];
  let at = random() < 0.6 ? 0 : 1;
  let step = 0;
  while (at < beats - 1.5 && idea.length < 5) {
    const long = [1, 1, 1.5, 2, 2][Math.floor(random() * 5)];
    idea.push([at, step, long]);
    at += long;
    step += [-2, -1, -1, 1, 1, 2, 3][Math.floor(random() * 7)];
    step = Math.max(-3, Math.min(4, step));
  }
  return idea;
}

/* Returns fill(until): puts everything that begins before this time on the plan of the audio context. */
export function makeMusic(ctx, out, piece, start, random = Math.random) {
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  dry.gain.value = piece.level * (1 - piece.echo * 0.5);
  wet.gain.value = piece.level * piece.echo * 2;
  const echo = makeEcho(ctx, 3);
  dry.connect(out);
  wet.connect(echo).connect(out);
  const both = ctx.createGain();
  both.connect(dry);
  both.connect(wet);
  const soft = ctx.createGain(); // a long chord fills the echo by itself, so it gets less of it
  const some = ctx.createGain();
  some.gain.value = 0.3;
  soft.connect(dry);
  soft.connect(some).connect(wet);

  const beats = piece.beats || 8;
  const notes = piece.theme ? [] : ladder(piece, piece.high - 9, piece.high + 9);
  const human = v => v * (0.82 + random() * 0.36);
  const late = () => random() * 0.018; // nobody plays like a clock
  let idea = makeIdea(beats, random);
  let other = makeIdea(beats, random);
  let next = start;
  let bar = 0;

  function chordAt(t, i, round) {
    const chord = piece.chords[i];
    const long = beats * piece.beat;
    const tones = chord.map(n => piece.root + n);
    const first = round === 0;
    pad(ctx, soft, t, tones.slice(piece.bass ? 1 : 0), piece.pad, long, piece.bright, piece.sound);
    if (piece.bass) {
      bass(ctx, dry, t, tones[0] - 12, piece.bass, Math.min(5, long));
    }
    if (piece.roll) {
      const { with: name, level, spread } = piece.roll;
      tones.forEach((n, k) => INSTRUMENTS[name](ctx, both, t + k * spread * piece.beat + late(), n + (k ? 0 : 12), human(level)));
    }
    if (piece.theme) {
      return;
    }
    // the tune: idea, idea, other, silence
    const part = i % 4;
    if (!piece.tune || round === ROUNDS || (first && i < 2) || (part === 3 && random() < 0.75)) {
      return;
    }
    const inChord = notes.filter(n => tones.some(x => (n - x) % 12 === 0));
    const from = nearest(inChord, piece.high + (part === 2 ? 3 : 0));
    const line = part === 2 ? other : idea;
    line.forEach(([at, step, length], k) => {
      let n = notes[Math.max(0, Math.min(notes.length - 1, notes.indexOf(from) + step))];
      if (length >= 2 || k === line.length - 1) {
        n = nearest(inChord, n); // a note that stays has to fit the chord
      }
      if (k && random() < 0.12) {
        return;
      }
      INSTRUMENTS[piece.tune.with](ctx, both, t + at * piece.beat + late(), n, human(piece.tune.level), length * piece.beat);
    });
  }

  /* One line of a written theme. The second time some notes are answered an octave higher, from far away. */
  function themeAt(t, line, again) {
    for (const [at, step, length] of line) {
      const n = piece.root + step;
      const when = t + at * piece.beat + late();
      INSTRUMENTS[piece.tune.with](ctx, both, when, n, human(piece.tune.level), length * piece.beat);
      if (again && length >= 3 && random() < 0.4) {
        INSTRUMENTS.bell(ctx, wet, when + 1.5 * piece.beat, n + 12, piece.tune.level * 0.25);
      }
    }
  }
  const theme = piece.theme && piece.theme.map(line => line.split(', ').map(note => note.split(' ').map(Number)));
  /* The theme twice, then its chords alone, and so on without a gap. */
  function fillTheme(until) {
    for (; next < until; next += beats * piece.beat, bar++) {
      const n = theme.length;
      const i = bar % (n * 3);
      chordAt(next, i % piece.chords.length, 1);
      if (i < n * 2) {
        themeAt(next, theme[i % n], i >= n);
      }
    }
  }

  return {
    fill(until) {
      if (theme) {
        fillTheme(until);
        return;
      }
      while (next < until) {
        const n = piece.chords.length;
        const i = bar % n;
        const round = Math.floor(bar / n) % (ROUNDS + 1);
        chordAt(next, i, round);
        bar++;
        next += beats * piece.beat;
        if (bar % (n * 2) === 0) {
          [idea, other] = [random() < 0.5 ? idea : other, makeIdea(beats, random)];
        }
      }
    }
  };
}
