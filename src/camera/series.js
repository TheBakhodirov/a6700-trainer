/* Several photos from one press, a burst or a bracket: which one the trainer would keep, and the small pictures to choose from. The person decides. The photos of a bracket can also be joined into one. */

import { Sim } from '../engine/index.js';
import { $, $$, fromHtml } from '../lib/dom.js';

/* The moment a burst is taken for in each scene: [is it this one, what to say about it, what to say when no photo has it]. */
const looks = who => [
  x => x.c.pose === 2,
  `${who} looks at you`,
  `${who} did not look at you this time. Press when the head begins to turn.`
];
const MOMENTS = {
  portrait: looks('Ella'),
  pet: looks('Tibu'),
  snow: looks('Tibu'),
  atelier: looks('Vera'),
  singer: [x => x.c.pose === 2, 'both arms are open', 'The arms did not go up this time. Press when Malik lets go of the microphone.'],
  fox: [x => x.c.pose === 0, 'the wings are at the very top', 'The wings did not come up this time. Press while they beat.'],
  bike: [x => x.across('main') > 0.12 && x.across('main') < 0.45, 'there is free road ahead of the cyclist']
};
const moment = x => !!(MOMENTS[x.c.scene] && x.here && MOMENTS[x.c.scene][0](x));
/* A task has its own moment: it may ask for another one than this. */
const counts = f => moment(f.x) && f.ok === null;
const part = (x, k) => x.rev.list.find(l => l.k === k) || { v: 0, m: '' };
const quality = x => x.rev.list.reduce((a, l) => a * (0.25 + 0.75 * l.v), 1);
/* frames: [{x: what Sim.look() says, ok: the goal is met, or null without one, ticks: which parts of it, step: only in a bracket, joined: made of all the others}]. The goal counts first, then the review, then the moment, then sharpness. */
const share = f => (f.ticks ? f.ticks.filter(Boolean).length / f.ticks.length : 0);
const worth = f => (f.ok ? 10 : 0) + share(f) * 4 + quality(f.x) * 4 + (counts(f) ? 0.5 : 0) - Math.min(f.x.b.defocus * 1080, 40) / 100;
const bestOf = frames => frames.reduce((best, f, i) => (worth(f) > worth(frames[best]) + 1e-6 ? i : best), 0);

const some = (frames, test) => frames.some(test) && !frames.every(test);
const isBracket = frames => frames[0].step != null;
const stepName = step => (step ? (step < 0 ? 'The dark photo' : 'The bright photo') : 'The middle photo');
const stepText = step => (step ? (step < 0 ? '−' : '+') + Math.abs(step) / 3 + ' EV' : '±0 EV');
/* Why this one: only what tells it from the others. */
function adviceFor(frames) {
  const i = bestOf(frames);
  const { x, ok } = frames[i];
  if (isBracket(frames)) {
    return `${stepName(frames[i].step)} fits ${x.sub.n} best. Joined, they can show the bright and the dark parts together.`;
  }
  if (frames.every(f => !f.x.here)) {
    const who = x.s.who || x.sub.n;
    return `${who[0].toUpperCase() + who.slice(1)} ${x.sub.pl && !x.s.who ? 'are' : 'is'} in none of them. ${Sim.isGone(x.c) ? `Press while ${who} is in the frame.` : 'Move the frame and try again.'}`;
  }
  const sharp = f => part(f.x, 'Focus').v === 1;
  const lags = x.c.af === 'S' && x.s.move && !sharp(frames[frames.length - 1]);
  const missed = MOMENTS[x.c.scene] && !frames.some(f => moment(f.x)) && (ok === null || x.c.scene === 'fox') && MOMENTS[x.c.scene][2];
  const more = lags ? ' With AF-S the focus stays where it was for the first photo. AF-C follows.' : missed ? ' ' + missed : '';
  const why = [];
  if (some(frames, f => f.ok)) {
    why.push('it does all that was asked');
  }
  if (counts(frames[i]) && some(frames, counts)) {
    why.push(MOMENTS[x.c.scene][1]);
  }
  if (sharp(frames[i]) && some(frames, sharp)) {
    why.push('it is sharp');
  }
  if (x.here && some(frames, f => !f.x.here)) {
    why.push(`${x.s.who || x.sub.n} is in the photo`);
  }
  if (why.length) {
    return `I would keep number ${i + 1}: ${why.slice(0, 2).join(' and ')}.${more}`;
  }
  if (!ok && !sharp(frames[i])) {
    return `None of them is sharp. Number ${i + 1} comes closest.${more}`;
  }
  if (ok === false) {
    return `None of them does all that was asked. Number ${i + 1} comes closest.${more}`;
  }
  return x.s.move
    ? `They are all good. I would keep number ${i + 1}.${more}`
    : 'They are all alike, because nothing moved. One photo is enough here.';
}
/* What is wrong with this one, or that nothing is. */
const verdict = f => {
  const l = f.x.rev.list.filter(k => k.v < 1).sort((a, b) => a.v - b.v)[0];
  return l ? l.m : `${part(f.x, 'Focus').m} The brightness is right.`;
};
/* frames: as above, with pic: a small canvas. show(i) puts one of them into the viewfinder, keep(i) saves it, drop() saves none.
   blind: say nothing about which one is best, because the person wants to find out alone.
   join() adds the joined photo to the frames of a bracket and says whether that worked.
   Returns the element. Arrow keys walk through the photos. */
export function chooser(frames, { show, keep, drop, join, blind }) {
  let at = blind ? 0 : bestOf(frames);
  const bracket = isBracket(frames);
  const name = i => (frames[i].joined ? 'Joined' : bracket ? stepText(frames[i].step) : String(i + 1));
  const el = fromHtml(
    `<div class="pick" role="group" aria-label="Choose one of ${frames.length} photos"><p>${blind ? 'Look at each of them. Which one does what was asked?' : adviceFor(frames)}</p><div class="few" style="--n:${bracket ? frames.length : Math.min(4, frames.length)}"></div><p class="one" role="status"></p><div class="row"><button class="btn s" type="button">Keep this photo</button>${bracket ? '<button class="btn q s join" type="button">Join the photos</button>' : ''}<button class="btn q s none" type="button">Keep none</button></div></div>`
  );
  const list = $('.few', el);
  const yes = $('.row button', el);
  const no = $('.none', el);
  $('p', el).id = 'pick-why';
  const go = i => {
    at = i;
    $$('button', list).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('.one', el).textContent = `${bracket ? name(i) : 'Number ' + name(i)}${blind ? '' : ': ' + verdict(frames[i])}`;
    show(i);
  };
  const add = (f, i) => {
    const b = fromHtml(`<button type="button" aria-label="Photo ${name(i)}"><small>${name(i)}</small></button>`);
    b.prepend(f.pic);
    if (i === at) {
      b.setAttribute('aria-describedby', 'pick-why'); // the keyboard lands on this one, so a screen reader says why it was chosen
    }
    b.onclick = () => go(i);
    list.append(b);
  };
  frames.forEach(add);
  list.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (d) {
      e.preventDefault();
      go(Sim.clamp(at + d, 0, frames.length - 1));
      $$('button', list)[at].focus({ preventScroll: true });
    }
  });
  yes.onclick = () => keep(at);
  no.onclick = drop;
  if (bracket) {
    const button = $('.join', el);
    button.onclick = () => {
      if (!join()) {
        return;
      }
      const last = frames.length - 1;
      add(frames[last], last);
      list.style.setProperty('--n', frames.length);
      button.hidden = true;
      $('p', el).textContent = 'Each part comes from the photo that shows it best. With your own photos, a computer does this.';
      go(last);
      $$('button', list)[last].focus({ preventScroll: true });
    };
  }
  go(at);
  return el;
}
