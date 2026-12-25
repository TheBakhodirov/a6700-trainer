/* What one hears behind the photo in the Studio: the place and its music, each for itself or both, or nothing.
   It is on from the start and quiet, the button in the viewfinder turns it off. Whoever had turned off all sounds before there was music does not get any. */

import { PLAIN_SOUNDSCAPE, SOUNDSCAPES } from '../content/sounds.js';
import { audioContext, wakeAudio } from '../lib/sound.js';
import { progress, saveProgress } from '../progress/store.js';
import { makeMusic } from './music.js';
import { makePlace } from './places.js';

export const BACKGROUNDS = [
  ['both', 'Sounds of the place and music'],
  ['place', 'Only sounds of the place'],
  ['music', 'Only music'],
  ['none', 'Nothing']
];
/* In progress.set: back (what one hears), mute ("yes" or "no", so that both survive the cleaning, which drops zeros) and vol (10 to 100). */
const wanted = () => (['place', 'music'].includes(progress.set.back) ? progress.set.back : 'both');
export const isQuiet = () => (['yes', 'no'].includes(progress.set.mute) ? progress.set.mute === 'yes' : !progress.set.snd);
export const backgroundChoice = () => (isQuiet() ? 'none' : wanted());
export function setQuiet(quiet) {
  progress.set.mute = quiet ? 'yes' : 'no';
  saveProgress(true);
}
export function chooseBackground(k) {
  if (k !== 'none') {
    progress.set.back = k;
  }
  setQuiet(k === 'none');
}
export const backgroundVolume = () => Math.max(10, Math.min(100, Math.round(+progress.set.vol) || 60));
const loudness = () => (backgroundVolume() / 60) ** 1.7;

const AHEAD = 5; // seconds that are always on the plan, more than drawing a large photo ever takes
let now = null; // what plays: {scene, choice, bus, place, fills, timer}
let master = null;
let waiting = ''; // the scene to begin with, once the browser allows sound
let limiter = null;

function output(ctx) {
  if (!master) {
    master = ctx.createGain();
    limiter = ctx.createDynamicsCompressor(); // nothing gets suddenly loud, whatever comes together
    limiter.threshold.value = -14;
    limiter.ratio.value = 8;
    master.connect(limiter).connect(ctx.destination);
  }
  master.gain.setTargetAtTime(loudness(), ctx.currentTime, 0.08);
  return master;
}
export function setBackgroundVolume() {
  if (master) {
    output(audioContext());
  }
}
/* Puts together what belongs to a scene. The checks and the example recordings use it with an offline context. */
export function makeSoundscape(ctx, out, scene, choice, start) {
  const s = SOUNDSCAPES[scene] || PLAIN_SOUNDSCAPE;
  const place = choice === 'music' ? null : makePlace(ctx, out, s.place, start);
  const music = choice === 'place' ? null : makeMusic(ctx, out, s.music, start + 1.2);
  return {
    place,
    fill(until) {
      [place, music].forEach(p => p && p.fill(until));
    }
  };
}

function end(seconds) {
  if (!now) {
    return;
  }
  const { bus, scape, timer, ctx } = now;
  now = null;
  clearInterval(timer);
  bus.gain.cancelScheduledValues(ctx.currentTime);
  bus.gain.setTargetAtTime(0, ctx.currentTime, seconds / 4);
  setTimeout(
    () => {
      bus.disconnect();
      if (scape.place) {
        scape.place.stop();
      }
    },
    seconds * 1000 + 200
  );
}
const STARTS = ['click', 'touchend', 'keydown'];
const begin = () => {
  STARTS.forEach(k => removeEventListener(k, begin, true));
  const s = waiting;
  waiting = '';
  if (s) {
    start(s);
  }
};
function start(scene) {
  try {
    const ctx = audioContext();
    wakeAudio();
    const bus = ctx.createGain();
    const t = ctx.currentTime;
    bus.gain.setValueAtTime(0, t);
    bus.gain.setTargetAtTime(1, t, 0.9);
    bus.connect(output(ctx));
    const choice = wanted();
    const scape = makeSoundscape(ctx, bus, scene, choice, t + 0.05);
    const fill = () => scape.fill(ctx.currentTime + AHEAD);
    fill();
    now = { scene, choice, bus, scape, ctx, timer: setInterval(fill, 1000) };
  } catch (e) {
    now = null; // no sound in this browser. The photos do not need it
  }
}
/* Plays what belongs to this scene. The same scene again goes on without a break. */
export function playBackground(scene) {
  clearTimeout(leaving);
  if (isQuiet()) {
    stopBackground();
    return;
  }
  if (now && now.scene === scene && now.choice === wanted()) {
    return;
  }
  end(1.6);
  if (!navigator.userActivation || navigator.userActivation.hasBeenActive) {
    start(scene);
    return;
  }
  if (!waiting) {
    STARTS.forEach(k => addEventListener(k, begin, true));
  }
  waiting = scene;
}
export function stopBackground() {
  clearTimeout(leaving);
  waiting = '';
  STARTS.forEach(k => removeEventListener(k, begin, true));
  end(0.8);
}
/* For a page that goes away. If the next one wants the same scene, as with two briefs in one place, the music goes on as if nothing had happened. */
let leaving = 0;
export function leaveBackground() {
  clearTimeout(leaving);
  leaving = setTimeout(stopBackground, 60);
}
/* What plays at the moment, for the checks. */
export const heard = () => (now ? { scene: now.scene, choice: now.choice, state: now.ctx.state } : null);
/* For each step of the living picture: some sounds follow the thing that moves. */
export function hearScene(c) {
  if (now && now.scape.place && now.scene === c.scene) {
    now.scape.place.hear(c);
  }
}
/* Nobody wants to hear a page they do not see. The sound fades out and in, because a hard cut can be heard. */
let hiding = 0;
document.addEventListener('visibilitychange', () => {
  clearTimeout(hiding);
  if (!now) {
    return;
  }
  const { ctx } = now;
  if (document.hidden) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    hiding = setTimeout(() => ctx.suspend().catch(() => {}), 300);
  } else {
    wakeAudio();
    master.gain.setTargetAtTime(loudness(), ctx.currentTime, 0.4);
  }
});
