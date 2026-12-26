/* One photo, large, with its review and a comparison to pull across. */

import { drawInto } from '../camera/draw-into.js';
import { Sim } from '../engine/index.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { saveFile } from '../lib/files.js';
import { toast } from '../lib/toast.js';
import { keepsakes, photoRoll, saveRoll, setPhotoRoll } from './album.js';
import { reviewList } from './review-words.js';
import { ICONS, stars } from '../ui/icons.js';
import { cleanups } from '../ui/section.js';

function pullCompare(B, p, q) {
  // two photos, one line to pull across them
  B.textContent = '';
  const e = fromHtml(
    '<div class="cmp" tabindex="0" role="slider" aria-label="Compare the two photos" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><canvas width="1080" height="720"></canvas><canvas width="1080" height="720"></canvas><i></i><span style="left:8px"></span><span style="right:8px"></span></div>'
  );
  const [x, y] = $$('canvas', e);
  const s = $$('span', e);
  let v = 50;
  let d = false;
  B.append(e);
  s[0].textContent = p.e;
  s[1].textContent = q.e;
  const pa = () => {
    x.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    $('i', e).style.left = v + '%';
    e.setAttribute('aria-valuenow', Math.round(v));
  };
  const mv = k => {
    const R = e.getBoundingClientRect();
    v = Sim.clamp(((k.clientX - R.left) / R.width) * 100, 0, 100);
    pa();
  };
  x.style.zIndex = 1;
  $('i', e).style.zIndex = 2;
  s.forEach(k => (k.style.zIndex = 2));
  pa();
  e.addEventListener('pointerdown', k => {
    d = true;
    e.setPointerCapture(k.pointerId);
    mv(k);
  });
  e.addEventListener('pointermove', k => d && mv(k));
  e.addEventListener('pointerup', () => (d = false));
  e.addEventListener('keydown', k => {
    const g = { ArrowLeft: -5, ArrowRight: 5 }[k.key];
    if (g) {
      k.stopPropagation();
      v = Sim.clamp(v + g, 0, 100);
      pa();
    }
  });
  return (async () => {
    try {
      await drawInto(x, p.c);
      await drawInto(y, q.c);
    } catch (z) {
      toast('One of these photos could not be made again');
    }
  })();
}
export function viewPhoto(p, o) {
  // o: {list: photos to walk through, compare: begin with this photo beside the newest other one of the same scene, use(p): take the settings into the camera, done(): the album changed}
  let L = o.list && o.list.length ? o.list : [p];
  let i = Math.max(0, L.indexOf(p));
  let run = 0;
  const D = fromHtml(
    `<dialog class="view" aria-label="Your photo"><div class="in"><div class="ph"><button class="ic x" type="button" aria-label="Close">${ICONS.shut}</button><div class="fr"></div></div><div class="if"></div></div></dialog>`
  );
  const ph = $('.fr', D);
  const inf = $('.if', D);
  ph.style.cssText = 'display:grid;place-items:center;width:100%;overflow:hidden';
  document.body.append(D);
  const quit = () => {
    if (D.open) {
      D.close();
    }
  };
  D.addEventListener('close', () => {
    D.remove();
    if (o.back && o.back.isConnected) {
      o.back.focus({ preventScroll: true });
    }
    if (o.done) {
      o.done();
    }
  });
  $('.x', D).onclick = quit;
  cleanups.push(() => {
    if (D.isConnected) {
      o.done = o.back = null;
      quit();
    }
  });
  const big = () => {
    const me = ++run;
    const c = document.createElement('canvas');
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'Photo, ' + L[i].e);
    c.width = 1080;
    c.height = 720;
    const im = new Image();
    im.onload = () => {
      if (me === run && !c.done) {
        c.getContext('2d').drawImage(im, 0, 0, 1080, 720);
      }
    };
    im.src = L[i].i;
    ph.textContent = '';
    ph.append(c);
    drawInto(c, L[i].c).then(
      () => (c.done = 1),
      () => {}
    );
    c.onclick = e => {
      const r = c.getBoundingClientRect();
      const on = !ph.parentNode.classList.contains('z');
      if (on) {
        c.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      }
      ph.parentNode.classList.toggle('z', on);
    };
  };
  const show = () => {
    const q = L[i];
    const x = Sim.look(Sim.make(q.c));
    const mates = photoRoll
      .concat(Object.values(keepsakes.first), Object.values(keepsakes.best))
      .filter((m, k, A) => m.c.scene === q.c.scene && m.id !== q.id && A.findIndex(n => n.id === m.id) === k)
      .slice(0, 8);
    ph.parentNode.classList.remove('z');
    big();
    inf.innerHTML = `<div class="row sp" style="flex-wrap:nowrap"><h2 tabindex="-1">${escapeHtml(Sim.scenes[q.c.scene].name)}</h2>${stars(x.rev.stars)}</div><p class="val">${escapeHtml(q.e).split(', ').join('<br>')}</p><div class="res">${reviewList(x.rev.list)}</div><div class="row"><button class="btn s use" type="button">Use these settings</button><button class="btn q s fav" type="button" aria-pressed="${!!q.f}">${q.f ? 'Favourite, remove' : 'Add to favourites'}</button><button class="btn q s sav" type="button">Save as a picture</button><button class="btn q s del" type="button">Delete</button></div><p class="st" role="status"></p>${mates.length ? '<div><h3>Compare with</h3><div class="roll" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:6px"></div></div>' : ''}<div class="pn"><button class="btn q s pv" type="button" ${i ? '' : 'disabled'}>Newer</button><button class="btn q s nx" type="button" ${i < L.length - 1 ? '' : 'disabled'}>Older</button></div>`;
    $('.use', inf).onclick = () => {
      quit();
      o.use(q);
    };
    $('.fav', inf).onclick = () => {
      q.f = q.f ? 0 : 1;
      const r = photoRoll.find(m => m.id === q.id);
      if (r) {
        r.f = q.f;
      } else if (q.f) {
        photoRoll.push(q);
      }
      saveRoll();
      show();
      $('.fav', inf).focus();
    };
    $('.pv', inf).onclick = () => go(-1);
    $('.nx', inf).onclick = () => go(1);
    $('.del', inf).onclick = () => {
      setPhotoRoll(photoRoll.filter(m => m.id !== q.id));
      for (const w of ['first', 'best']) {
        for (const k in keepsakes[w]) {
          if (keepsakes[w][k].id === q.id) {
            const R = photoRoll.filter(m => m.c.scene === k);
            const n = w === 'first' ? R[R.length - 1] : R.slice().sort((a, b) => b.s - a.s)[0];
            if (n) {
              keepsakes[w][k] = n;
            } else {
              delete keepsakes[w][k];
            }
          }
        }
      }
      saveRoll();
      L = L.filter(m => m !== q);
      if (!L.length) {
        return quit();
      }
      i = Math.min(i, L.length - 1);
      show();
      $('h2', inf).focus();
    };
    $('.sav', inf).onclick = async e => {
      const b = e.target;
      const st = $('.st', inf);
      b.disabled = true;
      st.textContent = 'Making the picture…';
      const c = document.createElement('canvas');
      try {
        await Sim.load(q.c.scene);
        c.width = 1920;
        c.height = 1280;
        Sim.draw(c, Sim.make(q.c), { w: 1920, shot: true, q: 'full' });
        const bl = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
        const [ok, m] = await saveFile(`studio-${q.c.scene}-${q.id}.jpg`, bl, 'image/jpeg');
        st.textContent = m;
        st.classList.toggle('bad', !ok);
      } catch (z) {
        st.textContent = 'The picture could not be made here.';
        st.classList.add('bad');
      }
      b.disabled = false;
    };
    const M = $('.roll', inf);
    if (M) {
      mates.forEach(m => {
        const b = fromHtml('<button type="button"><img alt=""></button>');
        $('img', b).src = m.i;
        b.setAttribute('aria-label', 'Compare with ' + m.e);
        b.onclick = () => {
          run++;
          ph.parentNode.classList.remove('z');
          $$('button', M).forEach(k => k.setAttribute('aria-pressed', k === b));
          pullCompare(ph, q, m);
        };
        M.append(b);
      });
    }
  };
  const go = d => {
    if (L[i + d]) {
      i += d;
      show();
      $('h2', inf).focus({ preventScroll: true });
    }
  };
  D.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') {
      go(1);
    } else if (e.key === 'ArrowLeft') {
      go(-1);
    }
  });
  show();
  if (o.compare) {
    $('.roll button', inf)?.click();
  }
  if (D.showModal) {
    D.showModal();
  } else {
    D.setAttribute('open', '');
  }
  $('h2', inf).focus({ preventScroll: true });
}
