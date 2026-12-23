/* Try a lens. */

import { lensById } from '../content/lenses.js';
import { inStudio } from '../content/scenes.js';
import { Sim } from '../engine/index.js';
import { scaleArt } from './drawings.js';
import { mountFinder } from './finder.js';
import { labHead, labNote } from './head.js';
import { PLACES, fitsPlace, placeTabs } from './places.js';
import { lensShelf } from './shelf.js';
import { CAMERA_GRAMS, apertureText, isZoom, lengthText, nearText, weightText } from './words.js';
import { $, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';
import { progress, saveProgress } from '../progress/store.js';
import { setFreeShooting } from '../studio/studio-page.js';
import { section, setAddress } from '../ui/section.js';

export const LENS_FACTS = [
  ['Zoom', l => (isZoom(l) ? lengthText(l) : `${lengthText(l)}, a prime (no zoom)`)],
  ['Widest aperture', l => apertureText(l)],
  ['Focuses from', nearText],
  ['Weight', l => weightText(l.g)],
  ['Size', l => `${Math.round(l.d)} mm thick, ${Math.round(l.l)} mm long`],
  ['Stabilizer', l => (l.os ? 'In the lens and in the camera' : 'Only in the camera')],
  ['Filter size', l => l.fil + ' mm'],
  ['Aperture blades', l => l.bl]
];
export const labChoice = { id: 's1850', place: 'lookout' };
export function lensPage(id) {
  let l = lensById(id) || lensById(labChoice.id);
  let fd = null;
  labHead(
    'a6700-lenses',
    'Try a lens',
    'Pick one of 25 real lenses and look through it on the a6700. Turn the rings, tap to focus, take the photo.',
    1
  );
  const b = section('lab', '<div class="lbg"><div class="lv1"></div><div class="lin"></div></div>');
  const V = $('.lv1', b);
  const I = $('.lin', b);
  if (!fitsPlace(l, labChoice.place)) {
    labChoice.place = 'lookout';
  }
  const info = () => {
    I.textContent = '';
    I.append(
      fromHtml(`<div><h3 class="lnm">${l.n.replace(' mm', ' mm')}</h3><p>${l.good} ${l.but}</p></div>`),
      scaleArt([l]),
      fromHtml(`<p class="sm soft">To scale, next to a drinks can. With the camera it weighs ${weightText(CAMERA_GRAMS + l.g)}.</p>`),
      fromHtml(`<dl class="fx">${LENS_FACTS.map(([n, f]) => `<div><dt>${n}</dt><dd>${f(l)}</dd></div>`).join('')}</dl>`),
      fromHtml(
        `<div class="row"><a class="btn q s" href="#compare-${l.id}">Compare it</a><button class="btn q s ts" type="button">Shoot with it in the Studio</button></div>`
      )
    );
    const t = $('.ts', I);
    const sc = Object.keys(Sim.scenes).find(k => inStudio(Sim.scenes[k]) && Sim.fitsScene(l.id, k));
    t.hidden = !sc;
    t.onclick = () => {
      progress.set.lens = l.id;
      saveProgress(true);
      setFreeShooting(1);
      location.hash = 'studio';
    };
  };
  const pt = placeTabs(
    V,
    () => (fd ? fd.st.place : labChoice.place),
    k => fitsPlace(l, k),
    k => {
      labChoice.place = k;
      fd.set({ place: k });
      $('.pd', V).textContent = PLACES[k].d;
    }
  );
  fd = mountFinder(V, { lens: l.id, place: labChoice.place });
  fd.el.after(fromHtml(`<p class="soft pd">${PLACES[labChoice.place].d}</p>`));
  pt.sync();
  info();
  const s = section('', '<h2>The shelf</h2>');
  lensShelf(
    s,
    i => i === l.id,
    i => {
      l = lensById(i);
      labChoice.id = i;
      const f = fd.st.f;
      fd.set({ lens: l, f });
      labChoice.place = fd.st.place;
      $('.pd', V).textContent = PLACES[labChoice.place].d;
      pt.sync();
      info();
      setAddress('lens-' + i);
      playSound('tick');
      b.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  );
  labNote();
  labChoice.id = l.id;
  return id && lensById(id) ? l.sh : 'Lens Lab';
}
