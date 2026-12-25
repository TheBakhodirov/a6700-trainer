/* Short sounds, made by the browser itself. */

import { progress } from '../progress/store.js';

let audio;
/* One audio context for everything one hears. A browser lets it speak only after a tap or a key, and a phone call may silence it later, so every touch wakes it again. */
export function audioContext() {
  if (!audio) {
    try {
      navigator.audioSession.type = 'ambient'; // on an iPhone: obeys the mute switch, and your own music goes on
    } catch (e) {}
    audio = new (window.AudioContext || window.webkitAudioContext)();
    for (const k of ['click', 'touchend', 'keydown']) {
      addEventListener(k, wakeAudio, { capture: true, passive: true });
    }
  }
  return audio;
}
export function wakeAudio() {
  if (audio && audio.state !== 'running' && !document.hidden) {
    audio.resume().catch(() => {});
  }
}
export function playSound(k) {
  if (!progress.set.snd) {
    return;
  }
  try {
    audioContext();
    wakeAudio();
    const t = audio.currentTime;
    const tone = (f, a, d, g, ty) => {
      const o = audio.createOscillator();
      const v = audio.createGain();
      o.type = ty || 'sine';
      o.frequency.value = f;
      v.gain.setValueAtTime(g, t + a);
      v.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      o.connect(v).connect(audio.destination);
      o.start(t + a);
      o.stop(t + a + d);
    };
    const click = (a, g, f) => {
      const n = audio.createBuffer(1, 1400, audio.sampleRate);
      const d = n.getChannelData(0);
      for (let i = 0; i < 1400; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 190);
      }
      const s = audio.createBufferSource();
      const v = audio.createGain();
      const q = audio.createBiquadFilter();
      q.type = 'bandpass';
      q.frequency.value = f || 2300;
      q.Q.value = 0.8;
      v.gain.value = g;
      s.buffer = n;
      s.connect(q).connect(v).connect(audio.destination);
      s.start(t + a);
    };
    if (k === 'tick') {
      click(0, 0.1, 4200);
    } else if (k === 'open') {
      click(0, 0.5, 1900);
      tone(92, 0, 0.05, 0.16, 'triangle');
    } else if (k === 'shut') {
      click(0, 0.42, 2600);
      click(0.048, 0.38, 1500);
      tone(74, 0.045, 0.06, 0.14, 'triangle');
    } else if (k === 'af') {
      tone(1900, 0, 0.05, 0.05);
      tone(1900, 0.08, 0.05, 0.05);
    } else if (k === 'yes') {
      tone(660, 0, 0.11, 0.08);
      tone(880, 0.09, 0.16, 0.08);
    } else if (k === 'no') {
      tone(190, 0, 0.22, 0.09, 'triangle');
    } else if (k === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 0.07));
    }
  } catch (e) {}
}
