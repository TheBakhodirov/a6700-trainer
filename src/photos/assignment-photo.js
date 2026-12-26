/* Your own photo inside an assignment: add it, see what its settings prove, take it again and compare both. Everything happens on this device. */

import { changes, checkPhoto, isSamePhoto } from './check.js';
import { keepPhotos, keptPhotos } from './kept.js';
import { enlarge } from './large-photo.js';
import { measureLight } from './light.js';
import { isSmallSensor, readExif, settingsText } from './settings.js';
import { $, $$, escapeHtml, focusOn } from '../lib/dom.js';
import { loadImage } from '../lib/load-image.js';
import { cleanups } from '../ui/section.js';

const COPY_SIDE = 1600;
/* A small copy and the light of a photo, or null when this browser cannot show the file (some HEIF and every RAW). */
async function develop(url) {
  try {
    const im = await loadImage(url);
    const k = Math.min(1, COPY_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, c.width, c.height);
    const { white, black, mean } = measureLight(x.getImageData(0, 0, c.width, c.height).data);
    const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', 0.85));
    return blob && { blob, light: { white, black, mean } };
  } catch (e) {
    return null;
  }
}
const SIGNS = new Map([
  [1, ['y', '<span aria-hidden="true">✓</span><span class="vh">Met: </span> ']],
  [0, ['n', 'Not yet: ']],
  [null, ['', 'Not known: ']]
]);
const fact = f => `<li class="${SIGNS.get(f.v)[0]}"><b>${SIGNS.get(f.v)[1]}${f.k}</b><span>${escapeHtml(f.say)}</span></li>`;
/* One sentence that says what worked before what to change. */
function verdict(photo, facts) {
  if (!facts) {
    return isSmallSensor(photo.e)
      ? `${photo.e.model || 'A phone'} took this photo. On its small sensor the same numbers mean something else, so they are not compared with this assignment. Take it with the a6700 and add that photo.`
      : 'This file has no settings in it. Some apps remove them when they share a photo. Take the original from the memory card or from Creators’ App.';
  }
  const met = facts.filter(f => f.v === 1).length;
  const open = facts.filter(f => f.v === 0).length;
  if (open) {
    return met
      ? `${met} of ${facts.length} fit this assignment. ${open === 1 ? 'One thing' : 'These things'} to change next.`
      : 'These settings do not fit the assignment yet.';
  }
  return met === facts.length ? 'Your settings fit this assignment.' : 'What the file says fits this assignment.';
}
function sinceLast(now, before, facts) {
  const was = checkPhoto(before.id, before);
  const better = facts && was ? facts.filter((f, i) => f.v === 1 && was[i].v === 0).map(f => f.k) : [];
  const list = changes(now, before).map(([a, b]) => `${a} became ${b}`);
  return `<p><b>Since the last one:</b> ${list.length ? list.join(', ') : 'the same settings'}.${better.length ? ` Now right: ${better.join(', ')}.` : ''}</p>`;
}

/* host: where it goes, id: the assignment, tick(i): called for each line of the assignment that a photo proves. Returns nothing; it cleans up when the page changes. */
export async function assignmentPhoto(host, id, tick) {
  const urls = new Map(); // photo: address of its picture
  const originals = new Map(); // photo: address of the full file, only until the page is left
  let list = (await keptPhotos(id)).map(p => ({ ...p, id }));
  let busy = false;
  let note = '';
  const picture = p => {
    if (p.blob && !urls.has(p)) {
      urls.set(p, URL.createObjectURL(p.blob));
    }
    return urls.get(p);
  };
  const forget = p => {
    for (const m of [urls, originals]) {
      if (m.has(p)) {
        URL.revokeObjectURL(m.get(p));
        m.delete(p);
      }
    }
  };
  cleanups.push(() => [...urls.keys(), ...originals.keys()].forEach(forget));

  const figure = (p, name) =>
    `<figure>${p.blob ? `<button class="big" type="button" aria-label="Enlarge ${name.toLowerCase()}"><img src="${picture(p)}" alt=""></button>` : '<p class="none">This browser cannot show this kind of file. Its settings are read all the same.</p>'}<figcaption><b>${name}</b><span class="val">${escapeHtml(settingsText(p.e)) || 'No settings'}</span></figcaption></figure>`;
  const choose = (text, quiet) =>
    `<label class="btn s ${quiet}">${text}<input type="file" accept="image/*,.arw,.hif,.heif,.heic" class="fi"></label>`;
  const draw = () => {
    const [now, before] = list;
    if (!now) {
      host.innerHTML = `<p class="row">${choose('Add your photo', 'q')}</p><p class="sm soft">The trainer reads its settings and compares them with this assignment. The photo stays on this device.</p><p class="say" role="status">${note}</p>`;
    } else {
      const facts = checkPhoto(id, now);
      host.innerHTML = `<div class="tries${before ? ' two2' : ''}">${before ? figure(before, 'The last one') : ''}${figure(now, before ? 'This one' : 'Your photo')}</div><p class="say">${escapeHtml(verdict(now, facts))}</p>${facts ? `<ul class="facts">${facts.map(fact).join('')}</ul>` : ''}${before ? sinceLast(now, before, facts) : ''}<p>${now.blob ? 'Whether the right thing is sharp, only you can see. Tap the photo to enlarge it, then tick the lines below.' : 'Whether the right thing is sharp, only you can see. Enlarge it on the camera, then tick the lines below.'}</p><p class="row">${choose('Take it again and add it', 'q')}<button class="btn q s off" type="button">Remove this photo</button></p><p class="sm soft">The last two photos stay here as small copies, only on this device and not in your backup.</p><p class="note2" role="status">${note}</p>`;
      $$('.big', host).forEach((b, i) => {
        const p = list.filter(q => q.blob).reverse()[i];
        b.onclick = () => enlarge(originals.get(p) || picture(p), { full: originals.has(p), text: settingsText(p.e), back: b });
      });
      $('.off', host).onclick = async () => {
        forget(now);
        list = list.slice(1);
        note = 'Photo removed.';
        await keepPhotos(id, list.map(bare));
        draw();
        focusOn($('.say', host));
      };
    }
    $('.fi', host).onchange = e => add(e.target.files[0]);
  };
  /* what is stored: without the id, which is the name it is stored under */
  const bare = p => ({ e: p.e, light: p.light, blob: p.blob, name: p.name, size: p.size, t: p.t });
  const add = async file => {
    if (!file || busy) {
      return;
    }
    busy = true;
    note = '';
    const say = $('[role=status]', host);
    say.textContent = 'Reading your photo…';
    const url = URL.createObjectURL(file);
    let e = null;
    try {
      e = readExif(await file.arrayBuffer());
    } catch (x) {}
    const d = await develop(url);
    busy = false;
    const p = { id, e: e || {}, light: d && d.light, blob: d && d.blob, name: file.name, size: file.size, t: Date.now() };
    const empty = !d && !settingsText(p.e);
    if (empty || list.some(q => isSamePhoto(q, p)) || !host.isConnected) {
      URL.revokeObjectURL(url);
      note = empty
        ? 'This file is not a photo that the trainer can read. Try a JPEG from the camera.'
        : 'You already added this photo. Take a new one and add that.';
      draw();
      focusOn($('[role=status]', host));
      return;
    }
    if (d) {
      originals.set(p, url);
    } else {
      URL.revokeObjectURL(url);
    }
    list.slice(1).forEach(forget);
    list = [p, ...list.slice(0, 1)];
    if (!(await keepPhotos(id, list.map(bare)))) {
      note = 'This browser cannot keep photos, so it is gone when you close the trainer.';
    }
    (checkPhoto(id, p) || []).forEach(f => f.tick !== undefined && tick(f.tick));
    draw();
    focusOn($('.say', host));
  };
  draw();
}
