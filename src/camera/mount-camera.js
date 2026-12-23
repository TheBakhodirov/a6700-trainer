/* The camera itself: viewfinder, dials, shutter button and review. The Studio, the briefs, the lessons and the Lens Lab all use this one. */

import { Dial } from './dial.js';
import { focalsFor, nearestIndex, reachFor, reachKey, reachText, ringFor, sizeText } from './focals.js';
import { LENS_LIST, stopsOf } from '../content/lenses.js';
import { Sim } from '../engine/index.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { checkBadges } from '../progress/badges.js';
import { countUp, progress, saveProgress } from '../progress/store.js';
import { METER_ICONS, stars } from '../ui/icons.js';

export const WB_NAMES = [
  ['Tungsten', -6],
  ['Fluorescent', -4],
  ['Daylight', -1],
  ['Auto', 0],
  ['Cloudy', 2],
  ['Shade', 4]
];
/* focals(c): the lengths this lens offers here. A length set by a brief or an old photo stays even if no such prime exists. */
/* o.studio: the studio's own arrangement. The photo shows for a moment, then the camera is ready again. The frame can be moved and zoomed with the fingers, and o.step makes the scene live. */
/* o: {scene, cam, dials:['A','T','S','EC','F','WB','MF'], modes, meters: the metering modes to choose from, groups:true for the full studio, goal:{text, checks:[[label, x=>bool]], fail(x)}, onShot(x, ok), hud} */
export function mountCamera(host, o) {
  let c = Sim.make(Object.assign({ scene: o.scene }, o.cam));
  let dead = false;
  let busy = false;
  let ready = false;
  let failed = false;
  let run = 0;
  let disp = o.disp || 0;
  let tab = 'exp';
  let frozen = null;
  let cur = 'A';
  let backT = 0;
  let fs = 0;
  let next = false;
  const full = !!o.groups;
  const quick = !!o.studio;
  const D = {};
  const el = fromHtml(
    `<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" role="img" aria-label="Viewfinder"></canvas><div class="osd"><div class="g" hidden></div><div class="mc" hidden></div><div class="af" hidden></div><div class="t"><span><span class="m"></span><span class="mm" role="img" hidden></span></span><span class="s"></span></div><canvas width="112" height="58" hidden></canvas><div class="b"></div><div class="blk"></div><div class="msg">Setting up the scene…</div></div></div><div class="goalbox"></div><div class="ctl"></div><div class="resbox"></div></div>`
  );
  if (quick) {
    el.classList.add('stc', 'quick');
    $('.vf', el).classList.add('xp');
    const sd = fromHtml(
      '<div class="side"><div class="hd"></div><div class="vals" role="group" aria-label="Which dial to turn"></div></div>'
    );
    $('.hd', sd).after($('.goalbox', el));
    sd.append($('.ctl', el));
    $('.vf', el).append(fromHtml('<div class="map" hidden><i></i></div>'));
    $('.vf', el).after(
      fromHtml('<div class="note" role="status"></div>'),
      sd,
      fromHtml('<div class="scs" role="group" aria-label="Scenes"></div>')
    );
  }
  host.append(el);
  const cv = $('canvas.v', el);
  const hc = $('.osd canvas', el);
  const msg = $('.msg', el);
  const af = $('.af', el);
  const circle = $('.mc', el);
  const ctl = $('.ctl', el);
  const rb = $('.resbox', el);
  const gb = $('.goalbox', el);
  const X = () => Sim.look(c);
  const met = () => {
    const x = Sim.look(c, true);
    return [o.goal.checks.map(k => !!k[1](x)), x];
  };
  // controls
  ctl.className = 'ctl dials';
  const has = k => (o.dials || ['A', 'T', 'S', 'EC']).includes(k);
  const chip = (t, get, set) => {
    const b = fromHtml(`<button class="chip" type="button" data-f="${t}">${t}</button>`);
    b.onclick = () => {
      set();
      upd();
    };
    b.sync = () => b.setAttribute('aria-pressed', !!get());
    return b;
  };
  let chips = [];
  const held = () => {
    const a = document.activeElement;
    const k = a && ctl.contains(a) && a.closest('[data-f]');
    return k ? k.dataset.f : '';
  };
  const hold = f => {
    const e = f && $$('[data-f]', ctl).find(x => x.dataset.f === f);
    if (e) {
      (e.matches('.dial') ? $('.wh', e) : e).focus({ preventScroll: true });
    }
  };
  function build() {
    // makes all controls again, then puts the keyboard back where it was
    const was = held();
    ctl.textContent = '';
    chips = [];
    for (const k in D) {
      delete D[k];
    }
    const s = Sim.scenes[c.scene];
    const opts = (t, l) => {
      const d = fromHtml(`<div class="opts"><em>${t}</em></div>`);
      l.forEach(([n, g, f]) => {
        const b = chip(n, g, f);
        chips.push(b);
        d.append(b);
      });
      return d;
    };
    const dial = (k, d) => {
      D[k] = d;
      d.el.dataset.f = 'dial ' + k;
      ctl.append(d.el);
    };
    if (full) {
      const t = fromHtml('<div class="tabs" role="group" aria-label="Controls"></div>');
      [
        ['exp', 'Exposure'],
        ['foc', 'Focus'],
        ['len', quick ? 'Lens' : 'Lens and support'],
        ['dis', quick ? 'Picture' : 'Display']
      ].forEach(([k, n]) => {
        const b = fromHtml(`<button type="button" data-f="tab ${k}" aria-pressed="${tab === k}">${n}</button>`);
        b.onclick = () => {
          tab = k;
          if (quick) {
            thaw();
          }
          build();
          upd();
        };
        t.append(b);
      });
      ctl.append(t);
    }
    const on = k => !full || tab === k;
    const wb = () =>
      dial(
        'WB',
        Dial(
          'White balance',
          WB_NAMES.map(([s, i]) => ({ s, i })),
          x => {
            c.wb = x.i;
            upd();
          }
        )
      );
    const meterChips = l => {
      const d = opts(
        'Metering',
        l.map(k => [Sim.meters[k], () => c.meter === k, () => (c.meter = k)])
      );
      $$('.chip', d).forEach(b => (b.dataset.f = 'meter ' + b.textContent)); // the focus areas have a Spot, too
      ctl.append(d);
    };
    ctl.classList.toggle('one', quick && tab === 'exp');
    if (on('exp')) {
      if (has('A')) {
        dial(
          'A',
          Dial('Aperture', apers(), x => {
            c.N = x.i;
            upd();
          })
        );
      }
      if (has('T')) {
        dial(
          'T',
          Dial(
            quick ? 'Shutter' : 'Shutter speed',
            Sim.shutters.map(t => ({
              s: t.s,
              i: t.i,
              a: t.s.includes('"') ? t.s.replace('"', t.s === '1"' ? ' second' : ' seconds') : t.s + ' of a second'
            })),
            x => {
              c.T = x.i;
              upd();
            },
            'Shutter speed'
          )
        );
      }
      if (has('S')) {
        dial(
          'S',
          Dial('ISO', (o.noAuto ? [] : [{ s: 'AUTO', i: -1 }]).concat(Sim.isos), x => {
            if (x.i < 0) {
              c.auto = true;
            } else {
              c.auto = false;
              c.S = x.i;
            }
            upd();
          })
        );
      }
      if (has('EC')) {
        dial(
          'EC',
          Dial(
            quick ? 'Exp. comp.' : 'Exposure comp.',
            Array.from({ length: 19 }, (_, i) => ({ i: i - 9, s: evText(i - 9) })),
            x => {
              c.ec = x.i;
              upd();
            },
            'Exposure compensation'
          )
        );
      }
      if (has('WB') && !quick) {
        wb();
      }
      if (full) {
        // one row, because the Studio has no room for five more buttons
        const m = fromHtml(
          `<label class="opts mtr"><em>Metering</em><select data-f="metering">${Object.entries(Sim.meters)
            .map(([k, n]) => `<option value="${k}">${n}</option>`)
            .join('')}</select></label>`
        );
        const q = $('select', m);
        q.onchange = () => {
          c.meter = q.value;
          playSound('tick');
          upd();
        };
        q.sync = () => (q.value = c.meter);
        chips.push(q);
        ctl.append(m);
      }
    }
    if ((full && !quick && tab === 'len') || (quick && tab === 'exp') || (!full && has('F'))) {
      const key = reachKey(c);
      const near = key === 'mag';
      const fs = reachFor(c).map(v => ({ s: reachText(c, v) + (near ? ', ' + sizeText(v) : ''), i: v }));
      const one = !near && (c.lens === 'prime' || fs.length < 2);
      D.fs = fs;
      dial(
        'F',
        Dial(
          near ? 'Distance' : quick ? 'Zoom' : c.lens === 'prime' ? 'Swap prime' : 'Focal length',
          fs,
          x => {
            c[key] = x.i;
            upd();
          },
          near ? 'Distance to the subject' : one ? 'Swap the prime lens' : 'Focal length'
        )
      );
    }
    if (quick && tab === 'len') {
      // simple lenses and real ones in one list
      const w = fromHtml(
        `<div class="opts"><em>Lens</em><select data-f="real" aria-label="Lens"><optgroup label="Simple lenses">${Object.entries(
          Sim.simpleLenses
        )
          .map(([k, l]) => `<option value="${k}">${l.n}</option>`)
          .join(
            ''
          )}</optgroup><optgroup label="Real lenses">${LENS_LIST.map(l => `<option value="${l.id}"${Sim.fitsScene(l.id, c.scene) ? '' : ' disabled'}>${l.sh}</option>`).join('')}</optgroup></select><a class="lkl" href="#a6700-lenses">Lens Lab</a></div>`
      );
      const q = $('select', w);
      q.value = c.lens;
      q.onchange = () => {
        progress.set.lens = Sim.realLenses[q.value] ? q.value : '';
        saveProgress(true);
        lens(q.value);
        playSound('tick');
        upd();
      };
      q.sync = () => {
        q.value = c.lens;
      };
      chips.push(q);
      ctl.append(w);
    }
    if (full && tab === 'len') {
      if (!quick) {
        ctl.append(
          opts(
            'Lens',
            Object.entries(Sim.simpleLenses).map(([k, l]) => [l.n, () => c.lens === k, () => lens(k)])
          )
        );
      }
      ctl.append(
        opts('Support', [
          ['SteadyShot', () => c.stab && !c.tripod, () => (c.stab = !c.stab)],
          ['Tripod', () => c.tripod, () => (c.tripod = !c.tripod)]
        ]),
        opts(
          'ND filter',
          [
            [0, 'None'],
            [3, '3 stops'],
            [6, '6 stops']
          ].map(([v, n]) => [n, () => c.nd === v, () => (c.nd = v)])
        )
      );
      if (s.move && !Sim.isCloseUp(s)) {
        ctl.append(opts('Technique', [['Pan with ' + (s.who || 'the subject'), () => c.pan, () => (c.pan = !c.pan)]]));
      }
    }
    // the ring and the magnifier belong to manual focus, the areas to autofocus
    const focusWith = mode => () => {
      const other = (c.af === 'M') !== (mode === 'M');
      if (other && mode === 'M' && Sim.isCloseUp(Sim.scenes[c.scene])) {
        c.mf = Math.sqrt(Sim.focus(c).q); // the ring stands where autofocus left it, or one would search for a long time
      }
      c.af = mode;
      if (other) {
        build();
      }
    };
    const focusOpts = () => {
      ctl.append(
        opts('Focus mode', [
          ['AF-S', () => c.af === 'S', focusWith('S')],
          ['AF-C', () => c.af === 'C', focusWith('C')],
          ['Manual', () => c.af === 'M', focusWith('M')]
        ])
      );
      if (c.af !== 'M') {
        ctl.append(
          opts('Focus area', [
            ['Wide', () => c.area === 'wide', () => (c.area = 'wide')],
            ['Zone', () => c.area === 'zone', () => (c.area = 'zone')],
            ['Spot', () => c.area === 'spot', () => (c.area = 'spot')]
          ]),
          opts('Recognition', [['Subject recognition', () => c.eye, () => (c.eye = !c.eye)]])
        );
      }
    };
    if ((full && tab === 'foc') || o.focusUI) {
      focusOpts();
    }
    if (full && tab === 'foc' && c.af === 'M') {
      ctl.append(opts('Focus aid', [TG.loupe()]));
    }
    if ((full && tab === 'foc' && c.af === 'M') || has('MF')) {
      D.ring = ringFor(c);
      dial(
        'MF',
        Dial('Focus ring', D.ring, x => {
          c.mf = x.i;
          upd();
        })
      );
    }
    if (quick && tab === 'dis') {
      wb();
    }
    if (full && tab === 'dis') {
      ctl.append(
        opts('Screen', [
          ['Clean', () => disp === 0, () => (disp = 0)],
          ['Histogram', () => disp === 1, () => (disp = 1)],
          ['Grid', () => disp === 2, () => (disp = 2)]
        ]),
        opts('Warnings', [
          ['Zebra', () => c.zebra, () => (c.zebra = !c.zebra)],
          ['Peaking', () => c.peak, () => (c.peak = !c.peak)]
        ])
      );
    }
    if (o.meters) {
      meterChips(o.meters);
    }
    if (o.lensUI) {
      ctl.append(
        opts(
          'Lens',
          Object.entries(Sim.simpleLenses).map(([k, l]) => [l.n, () => c.lens === k, () => lens(k)])
        )
      );
    }
    if (o.toggles) {
      ctl.append(
        opts(
          '',
          o.toggles.map(t => TG[t](() => c))
        )
      );
    }
    const row = fromHtml('<div class="row"></div>');
    if (o.modes !== false) {
      const m = fromHtml('<div class="md" role="group" aria-label="Mode dial"></div>');
      ['P', 'A', 'S', 'M']
        .filter(k => !o.modes || o.modes.includes(k))
        .forEach(k => {
          const b = fromHtml(`<button type="button" data-f="mode ${k}" aria-label="Mode ${k}">${k}</button>`);
          b.onclick = () => {
            const r = Sim.resolve(c);
            if (k === 'M' && c.mode !== 'M') {
              c.N = r.N;
              c.T = r.T;
            }
            c.mode = k;
            playSound('tick');
            upd();
          };
          b.sync = () => b.setAttribute('aria-pressed', c.mode === k);
          chips.push(b);
          m.append(b);
        });
      row.append(m);
    }
    if (!o.noShot) {
      const sb = fromHtml('<div class="sh"><button class="shut" type="button" data-f="shut" aria-label="Take the photo"></button></div>');
      const sh = $('.shut', sb);
      sh.onclick = shoot;
      row.append(sb);
      if (quick) {
        row.prepend(fromHtml('<button class="last" type="button" aria-label="Open your last photo"></button>'));
        sh.addEventListener('pointerdown', () => {
          if (!ready || busy) {
            return;
          }
          if (frozen) {
            thaw();
          }
          sh.classList.add('hp');
          af.classList.add('lock');
          if (c.af !== 'M' && !Sim.focus(c).lost) {
            playSound('af');
          }
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(k =>
          sh.addEventListener(k, () => {
            sh.classList.remove('hp');
            af.classList.remove('lock');
          })
        );
        if (o.onBuild) {
          setTimeout(() => o.onBuild(ctl));
        }
      }
    }
    if (row.children.length) {
      ctl.append(row);
    }
    hold(was);
  }
  const apers = () => {
    const l = Sim.realLenses[c.lens];
    return l ? stopsOf(l) : Sim.apertures;
  };
  const a0 = () => apers()[0].i;
  const lens = k => {
    // a prime has only its own length, so the nearest one is mounted
    c.lens = k;
    if (reachKey(c) === 'mag') {
      c.f = Sim.closestOf(k).f;
      c.mag = Sim.sizeOf(c);
      build();
      return;
    }
    const a = focalsFor(Object.assign({}, c, { f: 0 })).filter(Boolean);
    if (
      (Sim.realLenses[k] || Sim.simpleLenses[k].only) &&
      a.length &&
      !(Sim.realLenses[k] ? c.f >= a[0] && c.f <= a[a.length - 1] : a.includes(c.f))
    ) {
      c.f = a.reduce((p, f) => (Math.abs(Math.log(f / c.f)) < Math.abs(Math.log(p / c.f)) ? f : p));
    }
    build();
  };
  const TG = {
    stab: () => ['SteadyShot', () => c.stab, () => (c.stab = !c.stab)],
    tripod: () => ['Tripod', () => c.tripod, () => (c.tripod = !c.tripod)],
    nd: () => ['ND filter, 6 stops', () => c.nd > 0, () => (c.nd = c.nd ? 0 : 6)],
    pan: () => ['Pan with ' + (Sim.scenes[c.scene].who || 'the subject'), () => c.pan, () => (c.pan = !c.pan)],
    afc: () => ['AF-C', () => c.af === 'C', () => (c.af = c.af === 'C' ? 'S' : 'C')],
    eye: () => ['Subject recognition', () => c.eye, () => (c.eye = !c.eye)],
    macro: () => ['Macro lens', () => c.lens === 's105', () => lens(c.lens === 's105' ? 'kit' : 's105')],
    zebra: () => ['Zebra', () => c.zebra, () => (c.zebra = !c.zebra)],
    loupe: () => ['Magnifier', () => c.loupe, () => (c.loupe = !c.loupe)],
    peak: () => ['Peaking', () => c.peak, () => (c.peak = !c.peak)],
    hist: () => ['Histogram', () => disp === 1, () => (disp = disp === 1 ? 0 : 1)]
  };
  if (o.goal) {
    gb.innerHTML = `<div class="goal"><p>${o.goal.text}</p><ul>${(o.goal.checks || []).map(k => `<li>${k[0]}</li>`).join('')}</ul></div>`;
  }
  let raf = 0;
  let slow = 0;
  let later = 0;
  let lw = o.liveW || 540;
  const need = () => {
    if (!raf) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint('live');
      });
    }
    clearTimeout(slow);
    slow = setTimeout(() => paint('full'), 170);
  };
  function paint(q) {
    if (dead || !ready || frozen) {
      return;
    }
    if (!Sim.isLoaded(c.scene)) {
      load();
      return;
    }
    if (q === 'live' && Sim.pending()) {
      if (!later) {
        later = setTimeout(() => {
          later = 0;
          need();
        }, 12);
      }
      return;
    }
    const w = Math.max(320, Math.min(1080, Math.round((cv.clientWidth || 700) * Math.min(2, devicePixelRatio || 1))));
    const W = q === 'live' ? Math.min(lw, w) : w;
    let k = c;
    if (quick) {
      const key = reachKey(c);
      if (!fs || o.calm) {
        fs = c[key];
      }
      fs = Math.abs(Math.log(fs / c[key])) < 0.006 ? c[key] : fs * Math.pow(c[key] / fs, 0.42);
      if (fs !== c[key]) {
        k = Object.assign({}, c, { [key]: fs });
        setTimeout(need, 0);
      }
    }
    if (cv.width !== w) {
      cv.width = w;
      cv.height = Math.round(w / 1.5);
    }
    if (!Sim.draw(cv, k, { w: W, q })) {
      load();
      return;
    }
    if (disp === 1 && q === 'full') {
      histo();
    }
  }
  function histo() {
    const d = Sim.histogram(cv);
    const x = hc.getContext('2d');
    const m = Math.max(...d.H.slice(1, 63), 1);
    x.clearRect(0, 0, 112, 58);
    x.fillStyle = '#efefef';
    d.H.forEach((v, i) => {
      const y = Math.min(54, (v / m) * 52);
      x.fillRect(i * 1.75, 57 - y, 1.5, y);
    });
    if (d.hi > 0.015) {
      x.fillStyle = '#ff5a48';
      x.fillRect(109, 0, 3, 58);
    }
    if (d.lo > 0.02) {
      x.fillStyle = '#5aa8ff';
      x.fillRect(0, 0, 3, 58);
    }
  }
  function thaw() {
    if (!quick || !frozen) {
      return;
    }
    clearTimeout(backT);
    frozen = null;
    el.classList.remove('done');
    $('.vf', el).classList.remove('z');
    $('.osd .t', el).style.visibility = '';
    place(Sim.focus(c)); // the focus frame and the metering circle were hidden with the photo
    if (o.onResume) {
      o.onResume();
    }
    need();
  }
  /* where the focus frame sits in the picture; called for every frame of a living scene */
  function place(f) {
    circle.hidden = c.meter !== 'spot';
    if (!circle.hidden) {
      const [u, v] = Sim.toView(c, ...Sim.spotPoint(c));
      circle.style.cssText = `left:${u * 100}%;top:${v * 100}%;width:${Sim.spotRadius * 200}%`;
    }
    const lock = af.classList.contains('lock') && !f.lost;
    af.hidden = f.manual || (f.lost && c.area === 'wide') || !(full || o.focusUI || o.showAF);
    if (af.hidden) {
      return;
    }
    const [u, v] = Sim.toView(c, f.x, f.y);
    af.style.left = u * 100 + '%';
    af.style.top = v * 100 + '%';
    af.className = 'af' + (f.eye ? ' eye' : c.area === 'zone' ? ' zone' : '') + (f.lost ? ' lost' : lock ? ' lock' : '');
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      af.hidden = true;
    }
  }
  function upd() {
    if (frozen) {
      thaw();
    }
    if (failed && Sim.works()) {
      load();
    }
    const x = X();
    const r = x.r;
    const a = c.mode === 'P' || c.mode === 'S';
    const t = c.mode === 'P' || c.mode === 'A';
    const cam = 'auto';
    if (D.A) {
      D.A.set(r.N - a0(), a, a ? cam : '');
    }
    if (D.T) {
      D.T.set(r.T + 15, t, t ? cam : '');
    }
    if (D.S) {
      D.S.set(c.auto ? 0 : c.S + (o.noAuto ? 0 : 1), false, c.auto ? 'now ' + r.fS : '');
    }
    if (D.EC) {
      D.EC.set(
        c.ec + 9,
        c.mode === 'M' && !c.auto,
        c.mode === 'M' && !c.auto ? 'not used in M' : '',
        'Exposure compensation is not used in M with a fixed ISO. Set ISO to AUTO to use it.'
      );
    }
    if (D.F && reachKey(c) === 'mag') {
      const at = nearestIndex(D.fs, c.mag);
      D.F.set(at, false, at === D.fs.length - 1 ? 'nearest' : '');
    } else if (D.F) {
      D.F.set(
        D.fs.findIndex(f => f.i === c.f),
        false,
        D.fs.length < 2 || c.lens === 'prime' ? (quick ? 'prime lens' : 'primes do not zoom') : ''
      );
    }
    if (D.WB) {
      D.WB.set(WB_NAMES.findIndex(w => w[1] === c.wb));
    }
    if (D.MF) {
      D.MF.set(nearestIndex(D.ring, c.mf == null ? 0.5 : c.mf));
    }
    chips.forEach(b => b.sync && b.sync());
    const wn = k => (r.blink.includes(k) ? ' w' : '');
    $('.osd .m', el).textContent =
      (o.modes === false && !full ? '' : c.mode + '   ') + (full || o.focusUI ? (c.af === 'M' ? 'MF' : 'AF-' + c.af) : '');
    const mm = $('.osd .mm', el);
    mm.hidden = c.meter === 'multi';
    if (!mm.hidden) {
      mm.innerHTML = METER_ICONS[c.meter];
      mm.setAttribute('aria-label', 'Metering: ' + Sim.meters[c.meter]);
    }
    $('.osd .s', el).textContent = r.warn || (x.b.fo.lost ? 'No focus' : c.nd ? 'ND' : '');
    $('.osd .b', el).innerHTML =
      `<span class="${t ? 'a' : ''}${wn('T')}">${r.fT}</span><span class="${a ? 'a' : ''}${wn('N')}">${r.fN}</span><span>${c.mode === 'M' && !c.auto ? 'M.M. ' : ''}${meterText(r)}</span><span class="${c.auto ? 'a' : ''}${wn('S')}">ISO ${r.fS}</span>`;
    $('.g', el).hidden = disp !== 2;
    hc.hidden = disp !== 1;
    place(x.b.fo);
    if (quick) {
      vals(r, a, t);
    }
    if (o.goal && o.goal.checks) {
      const [ok] = met();
      $$('.goal li', gb).forEach((l, i) => l.classList.toggle('y', ok[i]));
      const s = $('.shut', ctl);
      if (s) {
        s.classList.toggle('go', ok.every(Boolean));
      }
    }
    if (o.onChange) {
      o.onChange(x);
    }
    need();
  }
  /* In M with a fixed ISO the camera shows what its meter reads, otherwise the compensation. */
  const meterText = r => (c.mode !== 'M' || c.auto ? evText(c.ec) : r.blind ? '– –' : evText(r.meter));
  function vals(r, a, t) {
    // on a phone the settings themselves are the buttons that choose the dial
    const V = $('.vals', el);
    const L = [
      ['T', 'Shutter', r.fT, t],
      ['A', 'Aperture', r.fN, a],
      ['EC', 'Exp. comp.', meterText(r), 0],
      ['S', 'ISO', r.fS, c.auto],
      ['F', reachKey(c) === 'mag' ? 'Distance' : 'Zoom', reachText(c, c[reachKey(c)]), 0]
    ];
    if (!V.children.length) {
      L.forEach(([k, n]) => {
        const b = fromHtml(`<button type="button" data-v="${k}"><small>${n}</small><span></span></button>`);
        b.onclick = () => {
          cur = k;
          if (tab !== 'exp') {
            tab = 'exp';
            build();
          }
          upd();
          const d = D[k];
          if (d) {
            d.paint();
          }
        };
        V.append(b);
      });
    }
    $$('button', V).forEach((b, i) => {
      const [k, n, s, au] = L[i];
      $('small', b).textContent = n;
      $('span', b).textContent = s;
      b.setAttribute('aria-pressed', tab === 'exp' && cur === k);
      b.classList.toggle('a', !!au);
      b.classList.toggle('w', r.blink.includes({ T: 'T', A: 'N', S: 'S' }[k] || '?'));
    });
    for (const k in D) {
      if (D[k].el) {
        D[k].el.classList.toggle('cur', k === cur);
      }
    }
    $$('.mtr', ctl).forEach(e => e.classList.toggle('cur', cur === 'EC')); // both decide how bright the camera makes the photo
  }
  // ---- the living scene, and framing by hand ----
  let seenEl = true;
  let stir = Date.now();
  let slowF = 0;
  let spf = 42;
  const wake = () => (stir = Date.now());
  if (quick) {
    const io = new IntersectionObserver(e => (seenEl = e[0].isIntersecting));
    io.observe($('.vf', el));
    el.addEventListener('pointerdown', wake);
    el.addEventListener('keydown', wake);
    const beat = () => {
      if (dead) {
        io.disconnect();
        return;
      }
      setTimeout(beat, spf);
      if (
        document.hidden ||
        !ready ||
        frozen ||
        busy ||
        !seenEl ||
        o.calm ||
        !o.step ||
        Date.now() - stir > 60000 ||
        !Sim.isLoaded(c.scene) ||
        Sim.pending()
      ) {
        return;
      }
      const k = o.step(c, performance.now() / 1000);
      if (!k) {
        return;
      }
      if (k > 1) {
        clearTimeout(slow);
        const d = Sim.frameTime();
        slowF = slowF ? slowF * 0.8 + d * 0.2 : d;
        spf = Math.max(42, Math.min(160, slowF * 1.5));
        if (slowF > 60) {
          lw = Math.max(320, lw * 0.94);
        } else if (slowF < 26) {
          lw = Math.min(o.liveW || 540, lw * 1.04);
        }
        quietUpd();
        paint('live');
      }
    };
    setTimeout(beat, 60);
    const P = new Map();
    const vf = $('.vf', el);
    const map = $('.map', el);
    let x0;
    let y0;
    let cx;
    let cy;
    let d0;
    let f0;
    let moved = false;
    const dist = () => {
      const [a, b] = [...P.values()];
      return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    };
    const zoomTo = f => {
      const L = reachFor(c);
      const key = reachKey(c);
      const g = L.reduce((p, q) => (Math.abs(Math.log(q / f)) < Math.abs(Math.log(p / f)) ? q : p));
      if (g !== c[key]) {
        c[key] = g;
        if (D.MF && key === 'mag') {
          build(); // the distances on the ring have changed
        }
        playSound('tick');
        upd();
      }
    };
    const zoomed = () => Sim.crop(c).z > 1.02;
    const frame = on => {
      const k = Sim.crop(c);
      map.hidden = !on || k.z <= 1.02;
      $('i', map).style.cssText =
        `left:${(k.cx - 0.5 / k.z) * 100}%;top:${(k.cy - 0.5 / k.z) * 100}%;width:${100 / k.z}%;height:${100 / k.z}%`;
      vf.classList.toggle('pan', k.z > 1.02);
      cv.style.touchAction = k.z > 1.02 || document.documentElement.classList.contains('shoot') ? 'none' : 'pan-y';
    };
    cv.addEventListener('pointerdown', e => {
      if (frozen) {
        thaw();
      }
      P.set(e.pointerId, [e.clientX, e.clientY]);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (z) {}
      const k = Sim.crop(c);
      x0 = e.clientX;
      y0 = e.clientY;
      cx = k.cx - Sim.follow(c);
      cy = k.cy;
      moved = false;
      if (P.size === 2) {
        d0 = dist();
        f0 = c[reachKey(c)];
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) {
        return;
      }
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) {
        moved = true;
        zoomTo((f0 * dist()) / d0);
        return;
      }
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!moved && Math.hypot(dx, dy) < 7) {
        return;
      }
      if (!zoomed()) {
        if (!moved && Math.abs(dx) > 24) {
          toast(`${reachKey(c) === 'mag' ? 'Go nearer' : 'Zoom in'} first, then you can move the frame`);
        }
        moved = true;
        return;
      }
      moved = true;
      const r = cv.getBoundingClientRect();
      const z = Sim.crop(c).z;
      c.cx = cx - dx / r.width / z;
      c.cy = cy - dy / r.height / z;
      const k = Sim.crop(c);
      c.cx = k.cx - Sim.follow(c);
      c.cy = k.cy;
      vf.classList.add('drag');
      frame(true);
      place(Sim.focus(c));
      need();
    });
    const up = e => {
      P.delete(e.pointerId);
      if (!P.size) {
        vf.classList.remove('drag');
        if (moved) {
          upd();
          setTimeout(() => frame(false), 500);
        }
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener(
      'click',
      e => {
        if (moved) {
          e.stopImmediatePropagation();
          moved = false;
        }
      },
      true
    );
    let acc = 0;
    cv.addEventListener(
      'wheel',
      e => {
        if (document.activeElement !== cv && !document.documentElement.classList.contains('shoot')) {
          return;
        }
        e.preventDefault();
        acc += e.deltaY;
        if (Math.abs(acc) > 40) {
          const L = reachFor(c);
          const i = L.findIndex(v => v >= c[reachKey(c)]) - Math.sign(acc);
          acc = 0;
          if (L[i]) {
            zoomTo(L[i]);
          }
        }
      },
      { passive: false }
    );
    o.frame = frame;
  }
  function quietUpd() {
    // values that follow the light, without touching the controls
    const x = X();
    const r = x.r;
    const B = $$('.osd .b span', el);
    place(x.b.fo);
    if (B[0] && B[0].textContent !== r.fT) {
      B[0].textContent = r.fT;
    }
    if (B[1] && B[1].textContent !== r.fN) {
      B[1].textContent = r.fN;
    }
    if (B[3] && B[3].textContent !== 'ISO ' + r.fS) {
      B[3].textContent = 'ISO ' + r.fS;
    }
    const V = $$('.vals button span', el);
    if (V[0] && V[0].textContent !== r.fT) {
      V[0].textContent = r.fT;
    }
    if (V[1] && V[1].textContent !== r.fN) {
      V[1].textContent = r.fN;
    }
    if (V[3] && V[3].textContent !== r.fS) {
      V[3].textContent = r.fS;
    }
    if (D.A && c.mode !== 'A' && c.mode !== 'M') {
      D.A.set(r.N - a0(), true, 'auto');
    }
    if (D.T && (c.mode === 'A' || c.mode === 'P')) {
      D.T.set(r.T + 15, true, 'auto');
    }
    if (o.goal && o.goal.checks) {
      const [ok] = met();
      $$('.goal li', gb).forEach((l, i) => l.classList.toggle('y', ok[i]));
      const s = $('.shut', ctl);
      if (s) {
        s.classList.toggle('go', ok.every(Boolean));
      }
    }
  }
  const taps = full || o.focusUI || o.tap;
  const point = (x, y) => {
    c.fx = x;
    c.fy = y;
    if (c.area === 'wide') {
      c.area = 'spot';
    }
    const lost = Sim.focus(c).lost;
    if (!lost) {
      playSound('af');
    }
    upd();
    if (!lost) {
      af.classList.add('lock');
      setTimeout(() => af.classList.remove('lock'), 420);
    }
    if (o.onTap) {
      o.onTap(X());
    }
  };
  cv.addEventListener('click', e => {
    if (frozen || !taps) {
      return;
    }
    if (c.af === 'M') {
      toast('Manual focus: turn the focus ring');
      return;
    }
    const q = cv.getBoundingClientRect();
    point(...Sim.toPicture(c, (e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height));
  });
  if (taps) {
    // like the control wheel on the camera, the arrow keys move the focus point
    const say = () => {
      const f = Sim.focus(c);
      const s = Sim.scenes[c.scene];
      cv.setAttribute(
        'aria-label',
        'Viewfinder. Arrow keys move the focus point' + (f.manual ? '' : f.eye || f.k ? ', now on ' + (f.eye ? s.subj : s.subs[f.k]).n : '')
      );
    };
    cv.tabIndex = 0;
    cv.style.outlineOffset = '-4px';
    cv.setAttribute('role', 'application');
    say();
    cv.addEventListener('focus', say);
    cv.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (quick && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        if (!e.repeat) {
          shoot();
        }
        return;
      }
      if (!d || frozen) {
        return;
      }
      e.preventDefault();
      if (c.af === 'M') {
        toast('Manual focus: turn the focus ring');
        return;
      }
      const f = Sim.focus(c);
      const [u, v] = Sim.toView(c, f.x, f.y);
      const k = x => Math.max(0.03, Math.min(0.97, x));
      point(...Sim.toPicture(c, k(u + d[0] * 0.04), k(v + d[1] * 0.05)));
      say();
    });
  }
  async function shoot() {
    if (busy) {
      next = quick;
      return;
    }
    if (!ready) {
      return;
    }
    if (frozen) {
      if (!quick) {
        resume();
        return;
      }
      thaw();
    }
    wake();
    busy = true;
    c.seed = 1 + Math.random() * 40;
    const me = ++run;
    const cfg = Object.assign({}, c);
    const x = Sim.look(cfg);
    cfg.read = x.r.read; // the photo keeps what the camera measured
    const [ticks, g] = o.goal && o.goal.checks ? met() : [];
    const ok = ticks ? ticks.every(Boolean) : null;
    const blk = $('.blk', el);
    const t = x.r.Tv;
    const off = () => dead || me !== run;
    playSound('open');
    blk.classList.add('on');
    try {
      if (t >= 0.5) {
        const T = Math.min(2600, 500 + t * 160);
        const t0 = performance.now();
        msg.style.background = 'none';
        await new Promise(ok => {
          const tick = () => {
            const p = Math.min(1, (performance.now() - t0) / T);
            msg.textContent = `Exposing… ${(p * t).toFixed(t < 3 ? 1 : 0)} s`;
            p < 1 && !off() ? setTimeout(tick, 60) : ok();
          };
          tick();
        });
        msg.style.background = '';
        if (!off()) {
          msg.textContent = '';
        }
      } else {
        await new Promise(k => setTimeout(k, 90));
      }
      if (off()) {
        return;
      }
      const W = o.shotW || 1296;
      let got = null;
      for (let i = 0; i < 3 && !got; i++) {
        try {
          await Sim.load(cfg.scene);
        } catch (e) {
          console.warn(e);
        }
        if (off()) {
          return;
        }
        if (Sim.isLoaded(cfg.scene)) {
          cv.width = W;
          cv.height = W / 1.5;
          got = Sim.draw(cv, cfg, { w: W, shot: true, q: 'full' });
        }
      } // a reset of the graphics chip loses the scene, so load it again rather than judge a blank photo
      if (!got) {
        toast('The photo could not be drawn. Press the shutter again.');
        return;
      }
      playSound('shut');
      frozen = cfg;
      countUp('shot');
      if (x.rev.stars === 3) {
        countUp('three');
        if (cfg.mode === 'M' && !cfg.auto) {
          countUp('manual');
        }
      }
      const thumb = document.createElement('canvas');
      thumb.width = 360;
      thumb.height = 240;
      thumb.getContext('2d').drawImage(cv, 0, 0, 360, 240);
      const shot = { cfg: frozen, x, img: thumb.toDataURL('image/jpeg', 0.72), stars: x.rev.stars, exif: exif(x) };
      saveProgress();
      checkBadges();
      af.hidden = circle.hidden = true;
      $('.osd .t', el).style.visibility = 'hidden';
      if (o.review !== false) {
        result(shot, ok, g);
      }
      if (quick) {
        el.classList.add('done');
      }
      if (quick && !o.hold) {
        clearTimeout(backT);
        backT = setTimeout(thaw, o.calm ? 2600 : 1500);
      }
      if (o.onShot) {
        o.onShot(x, ok, shot); // may call cancelBack(), so the timer has to run already
      }
    } finally {
      busy = false;
      blk.classList.remove('on');
      if (!frozen && !dead) {
        need();
      }
      if (next) {
        next = false;
        if (!dead) {
          shoot();
        }
      }
    }
  }
  const exif = x =>
    `${x.r.fN}, ${x.r.fT.includes('"') ? x.r.fT.replace('"', ' s') : x.r.fT + ' s'}, ISO ${x.r.fS}, ${x.c.f} mm${reachKey(x.c) === 'mag' ? ', ' + sizeText(x.c.mag) : ''}`;
  function result(sh, ok, g) {
    const L = sh.x.rev.list;
    rb.textContent = '';
    const a0 = document.activeElement;
    const mine = !a0 || a0 === document.body || el.contains(a0);
    const d = fromHtml(
      `<div class="res" role="group" tabindex="-1" aria-label="Your photo: ${sh.stars} of 3 stars. ${ok ? 'Brief met. ' : ok === false ? 'Not all goals met. ' : ''}${escapeHtml(exif(sh.x))}"><div class="row sp"><b>${exif(sh.x)}</b>${stars(sh.stars)}</div>${ok === false && o.goal.fail ? `<p style="margin:8px 0">${o.goal.fail(g) || 'Not quite the brief yet. Look at the unticked goals.'}</p>` : ok ? '<p style="margin:8px 0"><b>Brief met.</b></p>' : ''}<ul>${L.map(l => `<li class="${l.v === 1 ? '' : l.v ? 'h' : 'n'}"><b>${l.k}</b><span>${l.m}${l.fix ? `<em>${l.fix}</em>` : ''}</span></li>`).join('')}</ul><div class="row"><button class="btn s" type="button">Shoot again</button><button class="btn q s" type="button">Zoom in</button></div></div>`
    );
    const [a, z] = $$('button', d);
    a.onclick = resume;
    const vf = $('.vf', el);
    z.onclick = () => {
      const on = vf.classList.toggle('z');
      z.textContent = on ? 'Zoom out' : 'Zoom in';
      const s = Sim.subject(sh.cfg);
      const [u, v] = Sim.toView(sh.cfg, s.x, s.y);
      const k = x => Math.max(0, Math.min(100, x * 100));
      cv.style.transformOrigin = `${k(u)}% ${k(v)}%`;
    };
    rb.append(d);
    el.classList.add('done');
    if (mine) {
      d.focus({ preventScroll: true });
    } // the shutter button is hidden now; a screen reader reads the result
    const top = el.getBoundingClientRect().top;
    if (top < 60 || top > innerHeight * 0.5) {
      el.scrollIntoView({ block: 'start' });
    }
  }
  function resume() {
    clearTimeout(backT);
    const back = rb.contains(document.activeElement);
    frozen = null;
    el.classList.remove('done');
    rb.textContent = '';
    if (back) {
      hold('shut');
    }
    $('.vf', el).classList.remove('z');
    $('.osd .t', el).style.visibility = '';
    upd();
    if (o.onResume) {
      o.onResume();
    }
  }
  async function load() {
    ready = failed = false;
    msg.textContent = 'Setting up the scene…';
    const id = c.scene;
    try {
      await Sim.load(id);
      if (dead || id !== c.scene) {
        return;
      }
      ready = true;
      msg.textContent = '';
      upd();
      paint('full');
      if (o.onReady) {
        o.onReady();
      }
    } catch (e) {
      if (dead || id !== c.scene) {
        return;
      }
      console.error(e);
      failed = true;
      msg.textContent = Sim.works()
        ? 'The scene did not load. Check your connection, then change any setting to try again.'
        : 'The pictures here need WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari.';
    }
  }
  build();
  upd();
  load();
  const ro = new ResizeObserver(() => {
    for (const k in D) {
      if (D[k].paint) {
        D[k].paint();
      }
    }
    if (ready && !frozen) {
      need();
    }
  });
  ro.observe(el);
  return {
    el,
    get cam() {
      return c;
    },
    X,
    thaw,
    upd,
    wake,
    get frozen() {
      return frozen;
    },
    cancelBack() {
      clearTimeout(backT);
    },
    set(p) {
      run++;
      clearTimeout(backT);
      fs = 0;
      const left = Sim.scenes[c.scene].lens; // a close-up scene brings its own lens, which stays there unless you chose it yourself
      const was = c.lens === left && c.lens !== progress.set.lens ? null : c.lens;
      Object.assign(c, p);
      if (p.scene) {
        const lens = p.lens || (quick && !o.goal && progress.set.lens) || Sim.scenes[p.scene].lens || was;
        c = Sim.make(
          Object.assign(
            {},
            c,
            {
              f: null,
              mag: null,
              fx: null,
              fy: null,
              mf: null,
              loupe: false,
              pan: false,
              area: 'wide',
              subj: null,
              cx: null,
              cy: null,
              pose: 0,
              mx: 0,
              my: 0,
              ms: 1,
              lt: 0,
              ct: 0
            },
            p,
            { lens }
          )
        );
        if (Sim.realLenses[lens] && c.lens !== lens) {
          toast(
            `The ${Sim.realLenses[lens].sh} is too ${Sim.realLenses[lens].f[0] > Sim.scenes[c.scene].fmax ? 'long' : 'wide'} for this scene`
          );
        }
      }
      frozen = null;
      el.classList.remove('done');
      $('.osd .t', el).style.visibility = '';
      $('.vf', el).classList.remove('z');
      rb.textContent = '';
      build();
      upd();
      if (!Sim.isLoaded(c.scene)) {
        load();
      }
    },
    resume,
    shoot,
    goal(g) {
      o.goal = g;
      if (!g) {
        c.subj = c.bias = null;
      }
      gb.innerHTML = g ? `<div class="goal"><p>${g.text}</p><ul>${(g.checks || []).map(k => `<li>${k[0]}</li>`).join('')}</ul></div>` : '';
      upd();
    },
    kill() {
      dead = true;
      ro.disconnect();
      clearTimeout(slow);
      clearTimeout(backT);
      el.remove();
    }
  };
}
const evText = i => {
  i = Math.round(i);
  if (!i) {
    return '±0.0';
  }
  const a = Math.abs(i);
  return (i > 0 ? '+' : '−') + ((a / 3) | 0) + '.' + [0, 3, 7][a % 3];
};
