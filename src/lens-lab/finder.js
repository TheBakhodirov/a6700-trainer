/* The viewfinder of the Lens Lab, with a zoom ring and an aperture ring. */

import { Dial } from '../camera/dial.js';
import { lensById, stopsOf } from '../content/lenses.js';
import { Sim } from '../engine/index.js';
import { describeView } from './describe.js';
import { PLACES, fitsPlace } from './places.js';
import { isZoom, stopText } from './words.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { countUp, saveProgress } from '../progress/store.js';
import { cleanups } from '../ui/section.js';

/* o: {lens, place, f, N, only: [allowed lengths], shoot, checks: [[label, x => bool]], onChange(x), onShot(x, ok), name}. Returns {el, st, set(partial), x()}. st.N = 0 means: wide open. */
export function mountFinder(host, o) {
  const st = { lens: lensById(o.lens), place: o.place || 'lookout', f: o.f || 0, N: o.N || 0, fx: null, fy: null, pose: 0, seed: 1 };
  const el = fromHtml(
    `<div class="cam fnd2"><div class="vf${o.name ? '' : ' xp'}"><canvas class="v" width="720" height="480" tabindex="0" role="application"></canvas><div class="osd"><div class="af"></div><div class="b"></div><div class="blk"></div><div class="msg">Setting up the scene…</div></div></div><p class="says" aria-live="polite"></p><div class="ctl dials"></div></div>`
  );
  host.append(el);
  const cv = $('canvas.v', el);
  const af = $('.af', el);
  const msg = $('.msg', el);
  const says = $('.says', el);
  const ctl = $('.ctl', el);
  const blk = $('.blk', el);
  let dead = false;
  let ready = '';
  let shot = null;
  let ring = [];
  let stops = [];
  let Z = null;
  let A = null;
  let busy = false;
  let last = null;
  const near = (L, f) => L.reduce((a, b) => (Math.abs(Math.log(b / f)) < Math.abs(Math.log(a / f)) ? b : a));
  const cfg = () => {
    const l = st.lens;
    const c = { scene: PLACES[st.place].scene(st.f), lens: l.id, f: st.f, mode: 'A', N: st.N || l.min(st.f), pose: st.pose, seed: st.seed };
    if (st.fx != null) {
      Object.assign(c, { area: 'spot', fx: st.fx, fy: st.fy });
    }
    if (st.place === 'close') {
      c.mag = Math.max(0.1, l.mag(st.f));
    }
    return Sim.make(c);
  };
  const X = () => Sim.look(cfg());
  function settle() {
    const l = st.lens;
    if (!fitsPlace(l, st.place)) {
      st.place = 'lookout';
    }
    ring = PLACES[st.place].ring(l);
    st.f = near(
      ring,
      st.f || (st.place === 'lookout' ? l.f[0] : st.place === 'close' ? (l.mg[0] > l.mg[1] ? l.f[0] : l.f[1]) : Math.min(l.f[1], 50))
    );
    if (st.N && st.N <= l.min(st.f)) {
      st.N = 0;
    }
  }
  function build() {
    const was = ctl.contains(document.activeElement) ? $$('.wh,button', ctl).indexOf(document.activeElement) : -1;
    ctl.textContent = '';
    const l = st.lens;
    stops = stopsOf(l);
    Z = null;
    if (ring.length > 1) {
      Z = Dial(
        'Zoom ring',
        ring.map(f => ({ s: f + ' mm', i: f })),
        x => {
          st.f = x.i;
          upd();
        },
        (o.name ? o.name + ': z' : 'Z') + 'oom ring'
      );
      ctl.append(Z.el);
    } else {
      ctl.append(
        fromHtml(
          `<div class="opts one1"><em>${isZoom(l) ? 'Zoom ring' : 'Prime lens'}</em><span class="val">${ring[0]} mm${isZoom(l) ? ' here' : ' only'}</span></div>`
        )
      );
    }
    A = Dial(
      'Aperture',
      stops,
      x => {
        const m = st.lens.min(st.f);
        st.N = x.i <= m ? 0 : x.i;
        if (x.i < m) {
          toast(`At ${st.f} mm this lens opens to ${st.lens.say(m, st.f) || stopText(m)} at most`);
        }
        upd();
      },
      (o.name ? o.name + ': a' : 'A') + 'perture'
    );
    ctl.append(A.el);
    if (o.shoot !== false) {
      const r = fromHtml(
        '<div class="row"><button class="btn s ph" type="button">Take the photo</button><span class="ex val" role="status"></span></div>'
      );
      $('.ph', r).onclick = () => (shot ? live() : shoot());
      ctl.append(r);
    }
    if (was >= 0) {
      const e = $$('.wh,button', ctl)[was];
      if (e) {
        e.focus({ preventScroll: true });
      }
    }
  }
  let raf = 0;
  let slow = 0;
  let later = 0;
  const need = () => {
    if (!raf) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint('live');
      });
    }
    clearTimeout(slow);
    slow = setTimeout(() => paint('full'), 190);
  };
  function paint(q) {
    if (dead || shot) {
      return;
    }
    const c = cfg();
    if (!Sim.isLoaded(c.scene)) {
      load(c.scene);
      return;
    }
    if (q === 'live' && Sim.pending()) {
      if (!later) {
        later = setTimeout(() => {
          later = 0;
          need();
        }, 14);
      }
      return;
    }
    const w = Math.max(320, Math.min(1080, Math.round((cv.clientWidth || 700) * Math.min(2, devicePixelRatio || 1))));
    if (cv.width !== w) {
      cv.width = w;
      cv.height = Math.round(w / 1.5);
    }
    if (!Sim.draw(cv, c, { w: q === 'live' ? Math.min(o.liveW || 540, w) : w, q })) {
      load(c.scene);
    } else {
      last = c.scene;
      if (msg.textContent) {
        msg.textContent = '';
      }
    }
  }
  async function load(id) {
    if (ready === id) {
      return;
    }
    ready = id;
    if (!last) {
      msg.textContent = 'Setting up the scene…';
    }
    try {
      await Sim.load(id);
      if (dead) {
        return;
      }
      if (ready === id) {
        ready = '';
      }
      msg.textContent = '';
      last = id;
      paint('full');
      if (cfg().scene !== id) {
        need();
      }
    } catch (e) {
      if (dead) {
        return;
      }
      ready = '';
      console.error(e);
      msg.textContent = Sim.works()
        ? 'The scene did not load. Check your connection, then turn a ring to try again.'
        : 'The pictures here need WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari.';
    }
  }
  function upd() {
    if (shot) {
      live(true);
    }
    settle();
    const x = X();
    const r = x.r;
    const fo = x.b.fo;
    if (Z) {
      Z.set(ring.indexOf(st.f));
    }
    A.set(
      stops.findIndex(s => s.i === r.N),
      false,
      st.N ? '' : 'wide open'
    );
    $('.osd .b', el).innerHTML =
      `<span>${st.f} mm</span><span>${r.fN}</span><span class="a">${r.fT}</span><span class="a">ISO ${r.fS}</span>`;
    const [u, v] = Sim.toView(x.c, fo.x, fo.y);
    af.hidden = u < 0 || u > 1 || v < 0 || v > 1;
    af.style.left = u * 100 + '%';
    af.style.top = v * 100 + '%';
    af.className = 'af' + (fo.eye ? ' eye' : '') + (fo.close ? ' no' : '');
    says.innerHTML = describeView(st, x);
    cv.setAttribute('aria-label', `Viewfinder with the ${st.lens.sh} at ${st.f} mm. Arrow keys move the focus point.`);
    if (o.onChange) {
      o.onChange(x, st);
    }
    need();
  }
  const live = q => {
    shot = null;
    el.classList.remove('shown');
    const b = $('.ph', ctl);
    const e = $('.ex', ctl);
    if (b) {
      b.textContent = 'Take the photo';
    }
    if (e) {
      e.textContent = '';
    }
    af.style.visibility = '';
    if (!q) {
      upd();
    }
  };
  async function shoot() {
    if (busy || dead) {
      return;
    }
    busy = true;
    st.seed = 1 + Math.random() * 40;
    const c = cfg();
    const x = Sim.look(c);
    playSound('open');
    blk.classList.add('on');
    try {
      await new Promise(k => setTimeout(k, 90));
      await Sim.load(c.scene);
      if (dead) {
        return;
      }
      cv.width = 1296;
      cv.height = 864;
      if (!Sim.draw(cv, c, { w: 1296, shot: true, q: 'full' })) {
        toast('The photo could not be drawn. Press the button again.');
        return;
      }
      playSound('shut');
      shot = x;
      el.classList.add('shown');
      af.style.visibility = 'hidden';
      countUp('shot');
      saveProgress();
      const k = x.b.shake * 1080;
      const g = x.r.Sv;
      const d = x.b.defocus * 1080;
      const T = [
        x.b.fo.close ? 'The subject is too close, so nothing important is sharp.' : d > 5 ? 'The subject is out of focus.' : '',
        k > 4 ? 'Your hands shook it.' : k > 1.6 ? 'A little shake from your hands.' : '',
        g > 6500 ? 'A lot of grain from the high ISO.' : g > 3300 ? 'Some grain from the high ISO.' : ''
      ].filter(Boolean);
      $('.ph', ctl).textContent = 'Back to the viewfinder';
      $('.ex', ctl).textContent = T.length ? T.join(' ') : 'Sharp and clean.';
      if (o.onShot) {
        o.onShot(x, st);
      }
    } catch (e) {
      console.error(e);
      toast('The photo could not be drawn. Press the button again.');
    } finally {
      busy = false;
      blk.classList.remove('on');
      if (!shot && !dead) {
        need();
      }
    }
  }
  const point = (x, y) => {
    if (shot) {
      live();
      return;
    }
    st.fx = Math.max(0.001, Math.min(0.999, x));
    st.fy = Math.max(0.001, Math.min(0.999, y));
    playSound('af');
    upd();
  };
  cv.addEventListener('click', e => {
    const q = cv.getBoundingClientRect();
    point(...Sim.toPicture(cfg(), (e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height));
  });
  cv.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) {
      return;
    }
    e.preventDefault();
    const c = cfg();
    const f = Sim.focus(c);
    const [u, v] = Sim.toView(c, f.x, f.y);
    const k = x => Math.max(0.03, Math.min(0.97, x));
    point(...Sim.toPicture(c, k(u + d[0] * 0.05), k(v + d[1] * 0.06)));
  });
  settle();
  build();
  upd();
  const ro = new ResizeObserver(() => {
    if (Z) {
      Z.paint();
    }
    A.paint();
    if (!shot) {
      need();
    }
  });
  ro.observe(el);
  cleanups.push(() => {
    dead = true;
    ro.disconnect();
    clearTimeout(slow);
    clearTimeout(later);
  });
  return {
    el,
    st,
    x: X,
    get shot() {
      return shot;
    },
    shoot,
    set(p) {
      if (p.lens && typeof p.lens === 'string') {
        p.lens = lensById(p.lens);
      }
      const np = p.place && p.place !== st.place;
      const nl = p.lens && p.lens !== st.lens;
      if (np || nl) {
        st.fx = st.fy = null;
        if (np && p.f == null) {
          st.f = 0;
        }
      }
      Object.assign(st, p);
      if (shot) {
        live(true);
      }
      settle();
      if (np || nl) {
        build();
      }
      upd();
    }
  };
}
