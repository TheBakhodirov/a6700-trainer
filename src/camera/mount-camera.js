/* The camera itself: viewfinder, dials, shutter button and review. The Studio, the briefs, the lessons and the Lens Lab all use this one. */

import { Dial } from './dial.js';
import { focalsFor, nearestIndex, reachFor, reachKey, reachText, ringFor, sizeText } from './focals.js';
import { lampPlan } from './lamp-plan.js';
import { chooser } from './series.js';
import { LENS_LIST, stopsOf } from '../content/lenses.js';
import { hoursOf } from '../content/scenes.js';
import { Sim } from '../engine/index.js';
import { $, $$, escapeHtml, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { checkBadges } from '../progress/badges.js';
import { countUp, progress, saveProgress } from '../progress/store.js';
import { DRIVE_ICONS, METER_ICONS, stars } from '../ui/icons.js';

export const WB_NAMES = [
  ['Tungsten', -6],
  ['Fluorescent', -4],
  ['Daylight', -1],
  ['Auto', 0],
  ['Cloudy', 2],
  ['Shade', 4]
];
/* focals(c): the lengths this lens offers here. A length set by a brief or an old photo stays even if no such prime exists. */
/* o.studio: the studio's own arrangement. The photo shows for a moment, then the camera is ready again. The frame can be moved and zoomed with the fingers.
   o.step makes the scene live, and its subject moves on during a burst. */
/* o: {scene, cam, dials:['A','T','S','EC','F','WB','MF'], modes, meters: the metering modes to choose from, drives: the drive modes to choose from, groups:true for the full studio, light: true for the lamp or the hours of the day, where the scene has them, goal:{title: only in the Studio, text, checks:[[label, x=>bool]] (without them only the text is there), fail(x), met: the words when all are met}, blind(): true while the goals are judged only on the finished photo, onShot(x, ok), hud} */
/* The dial that is open first on a phone: one that can be turned in this mode. */
const freeDial = mode => ({ S: 'T', P: 'EC' })[mode] || 'A';
const BURST = [4, 8]; // photos: at least, and as long as the button is held at most. It is the memory of a phone that sets the limit
const HOLD = 200; // ms until a press counts as holding
export function mountCamera(host, o) {
  let c = Sim.make(Object.assign({ scene: o.scene }, o.cam));
  let dead = false;
  let busy = false;
  let ready = false;
  let failed = false;
  let run = 0;
  let disp = o.disp || 0;
  const hasLight = () => !!Sim.scenes[c.scene].rig || hoursOf(c.scene).length > 0;
  let tab = o.goal && o.studio && hasLight() ? 'lig' : 'exp'; // a task in such a place is about its light
  let light = 'lamp'; // in a product studio: the light whose controls are there
  let frozen = null;
  let cur = freeDial(c.mode);
  let backT = 0;
  let fs = 0;
  let next = false;
  let picking = null; // the small pictures of a burst, while one is chosen
  const full = !!o.groups;
  const quick = !!o.studio;
  const D = {};
  const el = fromHtml(
    `<div class="cam"><div class="vf"><canvas class="v" width="720" height="480" role="img" aria-label="Viewfinder"></canvas><div class="osd"><div class="g" hidden></div><div class="mc" hidden></div><div class="af" hidden></div><div class="t"><span><span class="m"></span><span class="mm" role="img" hidden></span><span class="mm dm" role="img" hidden></span></span><span class="s"></span></div><canvas width="112" height="58" hidden></canvas><div class="b"></div><div class="blk"></div><div class="msg">Setting up the scene…</div></div></div><div class="goalbox"></div><div class="ctl"></div><div class="resbox"></div></div>`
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
  const met = k => {
    const x = Sim.look(k, true);
    return [o.goal.checks.map(q => !!q[1](x)), x];
  };
  const tick = ok => $$('.goal li:not(.tk)', gb).forEach((l, i) => l.classList.toggle('y', ok[i]));
  const blind = () => !!(o.blind && o.blind());
  /* While one turns the dials. When the goals are judged only on the photo, the marks of the last one stay, and the shutter button gives nothing away. */
  const showMet = () => {
    const ok = blind() ? null : met(c)[0];
    if (ok) {
      tick(ok);
    }
    const s = $('.shut', ctl);
    if (s) {
      s.classList.toggle('go', !!ok && ok.every(Boolean));
    }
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
  const focused = () => {
    const a = document.activeElement;
    const k = a && ctl.contains(a) && a.closest('[data-f]');
    return k ? k.dataset.f : '';
  };
  const refocus = f => {
    const e = f && $$('[data-f]', ctl).find(x => x.dataset.f === f);
    if (e) {
      (e.matches('.dial') ? $('.wh', e) : e).focus({ preventScroll: true });
    }
  };
  function build() {
    // makes all controls again, then puts the keyboard back where it was
    const was = focused();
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
        ['dis', quick ? 'Picture' : 'Display'],
        ...(hasLight() ? [['lig', 'Light']] : [])
      ].forEach(([k, n]) => {
        const b = fromHtml(`<button type="button" data-f="tab ${k}" aria-pressed="${tab === k}">${n}</button>`);
        b.onclick = () => {
          tab = k;
          if (quick) {
            thaw();
          }
          build();
          upd();
          if (quick) {
            $('.vals', el).scrollIntoView({ block: 'nearest' }); // on a phone one scrolls to reach the tabs, and the new controls begin above them
          }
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
    /* A list in one row, because the Studio has no room for five more buttons. On a phone it stands under the dial it belongs to. */
    const selectRow = (title, names, key, dial) => {
      const m = fromHtml(
        `<label class="opts mtr" data-with="${dial}"><em>${title}</em><select data-f="${title.toLowerCase().split(' ')[0]}">${names
          .map(([k, n]) => `<option value="${k}">${n}</option>`)
          .join('')}</select></label>`
      );
      const q = $('select', m);
      q.onchange = () => {
        c[key] = q.value;
        playSound('tick');
        explain(key);
        upd();
      };
      q.sync = () => (q.value = c[key]);
      chips.push(q);
      ctl.append(m);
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
        selectRow('Metering', Object.entries(Sim.meters), 'meter', 'EC');
        selectRow('Drive mode', driveNames(Object.keys(Sim.drives)), 'drive', 'T');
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
      if (mode === 'S') {
        single();
      } else {
        c.af = mode;
      }
      if (other) {
        build();
      }
    };
    /* The size of a lamp. Choosing one switches the lamp on, at its first place. */
    const sizeOpts = (title, lamp, soft, first) => {
      const off = Sim.lampOff;
      const size = large => () => Object.assign(c, { [soft]: large, [lamp]: c[lamp] === off ? first : c[lamp] });
      return opts(title, [
        ['Small', () => c[lamp] !== off && !c[soft], size(false)],
        ['Large', () => c[lamp] !== off && c[soft], size(true)],
        ['Off', () => c[lamp] === off, () => (c[lamp] = off)]
      ]);
    };
    const cardOpts = () => opts('Opposite the lamp', [['White card', () => c.card, () => (c.card = !c.card)]]);
    const choice = (title, key, names) =>
      opts(
        title,
        names.map(([v, name]) => [name, () => c[key] === v, () => (c[key] = v)])
      );
    /* The three lights of a product studio. One is chosen, and only its controls are there: beside the plan what belongs to the lamp, below it the film. */
    const studioLights = () => {
      const films = [...Sim.films.entries()];
      const powers = Object.entries(Sim.secondPowers)
        .map(([v, name]) => [Number(v), name])
        .sort((a, b) => a[0] - b[0]);
      const names = { lamp: 'Main', lamp2: 'Second', back: 'Backdrop' };
      const choose = opts(
        'Which light',
        Object.entries(names).map(([k, name]) => [name, () => light === k, () => (light = k)])
      );
      const only = (k, ...list) => {
        const box = fromHtml('<div class="one"></div>');
        box.append(...list);
        box.sync = () => (box.hidden = light !== k);
        chips.push(box);
        return box;
      };
      return {
        choose,
        beside: [
          only('lamp', sizeOpts('Size', 'lamp', 'soft', 0), cardOpts()),
          only('lamp2', sizeOpts('Size', 'lamp2', 'soft2', 4), choice('Stops against the main light', 'pow2', powers)),
          only('back', choice('Light on the backdrop', 'back', [...Sim.backdropPowers.entries()]))
        ],
        below: [only('lamp2', choice('Coloured film', 'film2', films)), only('back', choice('Coloured film', 'film', films))]
      };
    };
    /* The lamp that people place, and the hours of a place that has several. */
    const lightOpts = () => {
      if (s.rig) {
        const plan = lampPlan(
          () => c,
          place => {
            c[light] = place;
            playSound('tick');
            upd();
          },
          () => light
        );
        const kind = fromHtml('<div></div>');
        const studio = Sim.isStudio(c) && studioLights();
        if (studio) {
          ctl.append(studio.choose);
          kind.append(...studio.beside);
        } else {
          kind.append(sizeOpts('Lamp', 'lamp', 'soft', 0), cardOpts());
        }
        plan.append(kind);
        chips.push(plan);
        ctl.append(plan);
        if (studio) {
          ctl.append(...studio.below);
        }
      }
      const hours = hoursOf(c.scene);
      if (hours.length) {
        ctl.append(
          opts(
            'Time of day',
            hours.map(([id, name]) => [name, () => c.scene === id, () => c.scene === id || atHour(id)])
          )
        );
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
        const areas = opts('Focus area<span role="status"></span>', [
          ['Wide', () => c.area === 'wide', () => (c.area = 'wide')],
          ['Zone', () => c.area === 'zone', () => (c.area = 'zone')],
          ['Spot', () => c.area === 'spot', () => (c.area = 'spot')],
          ['Tracking', () => c.area === 'track', () => Object.assign(c, { area: 'track', track: null, fx: null, fy: null })]
        ]);
        areas.classList.add('areas');
        areas.sync = () => {
          $$('.chip', areas)[3].disabled = c.af !== 'C';
          const t = followText();
          const e = $('em span', areas);
          if (e.textContent !== t) {
            e.textContent = t;
          }
        };
        chips.push(areas);
        ctl.append(areas, opts('Recognition', [['Subject recognition', () => c.eye, () => (c.eye = !c.eye)]]));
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
    if ((full && tab === 'lig') || o.light) {
      lightOpts();
    }
    if (o.meters) {
      meterChips(o.meters);
    }
    if (o.drives) {
      ctl.append(
        opts(
          'Drive mode',
          driveNames(o.drives).map(([k, n]) => [
            n,
            () => c.drive === k,
            () => {
              c.drive = k;
              explain('drive');
            }
          ])
        )
      );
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
            if ((cur === 'A' && (k === 'S' || k === 'P')) || (cur === 'T' && (k === 'A' || k === 'P'))) {
              cur = freeDial(k); // the camera sets the open dial now
            }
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
      sh.onclick = () => {
        if (skip) {
          skip = false;
          return;
        }
        shoot();
      };
      sh.addEventListener('pointerdown', hold);
      sh.addEventListener('contextmenu', e => rate() && e.preventDefault());
      sh.addEventListener('keydown', e => {
        if (!rate()) {
          return;
        }
        if (e.repeat) {
          if (e.key === 'Enter') {
            e.preventDefault(); // a held key goes on with this burst and starts no other
          }
        } else if (e.key === ' ') {
          hold();
        } else if (e.key === 'Enter') {
          held = true;
        }
      });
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
          halfPress();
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
    refocus(was);
  }
  /* The same place at another hour. Only the light is new, so frame, focus and task stay. */
  function atHour(scene) {
    const { f, fx, fy, cx, cy, mf, area, subj } = c;
    camera.set({ scene, f, fx, fy, cx, cy, mf, area, subj });
    playSound('tick');
    if (o.onHour) {
      o.onHour();
    }
  }
  const explain = key => {
    const d = Sim.drives[c.drive];
    if (key === 'drive' && c.drive !== 'single' && full) {
      toast(
        d.steps
          ? `One press takes ${d.steps.length === 5 ? 'five' : 'three'} photos, from dark to bright`
          : `Press once for ${BURST[0]} photos, or hold for up to ${BURST[1]}`
      );
    }
  };
  const driveNames = l => l.map(k => [k, Sim.drives[k].n]);
  const single = () => {
    c.af = 'S';
    if (c.area === 'track') {
      c.area = 'spot'; // Tracking needs AF-C, here as on the camera
    }
  };
  const lost = () => c.area === 'track' && c.af === 'C' && c.track === 'lost';
  const followText = () => {
    const s = Sim.scenes[c.scene];
    if (c.af !== 'C') {
      return 'Tracking needs AF-C';
    }
    if (c.area !== 'track') {
      return '';
    }
    return Sim.isTracking(c)
      ? 'Follows ' + (c.track === 'main' ? s.who || s.subj.short || s.subj.n : s.subs[c.track].n)
      : lost()
        ? 'It left the frame. Tap it again'
        : 'Tap what it should follow';
  };
  /* Half-pressing starts Tracking with what is in the focus frame. */
  function halfPress() {
    if (c.area === 'track' && c.af === 'C' && !Sim.isTracking(c)) {
      const f = Sim.focus(c);
      Sim.startTracking(c, f.x, f.y);
      sync();
    }
  }
  // ---- the shutter button in a burst ----
  let held = false; // the button or its key is down: the burst goes on
  let skip = false; // the click at the end of a held press takes no other photo
  let holding = 0;
  const rate = () => Sim.drives[c.drive].rate;
  function hold() {
    if (!rate() || !ready || busy || picking) {
      return;
    }
    held = true;
    skip = false;
    clearTimeout(holding);
    holding = setTimeout(() => {
      if (held && !busy && !dead) {
        skip = true;
        shoot();
      }
    }, HOLD);
  }
  const release = () => {
    held = false;
    clearTimeout(holding);
    setTimeout(() => (skip = false), 400);
  };
  const LETGO = ['pointerup', 'pointercancel', 'keyup', 'blur'];
  LETGO.forEach(k => addEventListener(k, release));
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
    afc: () => ['AF-C', () => c.af === 'C', () => (c.af === 'C' ? single() : (c.af = 'C'))],
    eye: () => ['Subject recognition', () => c.eye, () => (c.eye = !c.eye)],
    macro: () => ['Macro lens', () => c.lens === 's105', () => lens(c.lens === 's105' ? 'kit' : 's105')],
    zebra: () => ['Zebra', () => c.zebra, () => (c.zebra = !c.zebra)],
    loupe: () => ['Magnifier', () => c.loupe, () => (c.loupe = !c.loupe)],
    peak: () => ['Peaking', () => c.peak, () => (c.peak = !c.peak)],
    hist: () => ['Histogram', () => disp === 1, () => (disp = disp === 1 ? 0 : 1)]
  };
  /* On a low screen the text of the task, its checks and the comment on the photo share one place, see studio.css. First stands the text, and the first touch of a control brings the checks. */
  const showGoal = g => {
    gb.innerHTML = g
      ? `<div class="goal task"><p>${g.title ? `<b class="tt">${g.title}. </b>` : ''}${g.text}${quick && g.checks ? ' <span class="tk"><button type="button">Goals</button></span>' : ''}</p>${g.checks ? `<ul>${g.checks.map(k => `<li>${k[0]}</li>`).join('')}${quick ? '<li class="tk"><button type="button">Task</button></li>' : ''}</ul>` : ''}</div>`
      : '';
  };
  showGoal(o.goal);
  if (quick) {
    gb.addEventListener('click', e => {
      if (e.target.closest('.tk')) {
        const on = $('.goal', gb).classList.toggle('task');
        $$('.tk button', gb)[on ? 0 : 1].focus({ preventScroll: true });
      }
    });
    ['pointerdown', 'keydown'].forEach(k =>
      el.addEventListener(k, e => {
        const g = $('.goal', gb);
        if (g && e.target.closest('.ctl,.vals,.note') && !e.target.closest('a,.hint,.note button') && e.key !== 'Tab') {
          if (o.goal.checks) {
            g.classList.remove('task');
          }
          el.classList.remove('says');
        }
      })
    );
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
    stopPicking();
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
    if (Sim.watchTracking(c)) {
      f = Sim.focus(c);
      sync();
    }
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
    const follows = c.area === 'track' && c.af === 'C' ? (Sim.isTracking(c) ? ' follows' : ' waits') : '';
    af.className = 'af' + (follows || (f.eye ? ' eye' : c.area === 'zone' ? ' zone' : '')) + (f.lost ? ' lost' : lock ? ' lock' : '');
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      af.hidden = true;
    }
  }
  const warning = r => r.warn || (lost() ? 'Tracking lost' : Sim.focus(c).lost ? 'No focus' : c.nd ? 'ND' : '');
  function sync() {
    // what follows the focus, without touching the dials
    $('.osd .s', el).textContent = warning(Sim.resolve(c));
    chips.forEach(b => b.sync && b.sync());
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
        'Compensation is not used in M with a fixed ISO. Set ISO to AUTO.'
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
    const dm = $('.osd .dm', el);
    dm.hidden = c.drive === 'single';
    if (!dm.hidden) {
      dm.innerHTML = DRIVE_ICONS[c.drive];
      dm.setAttribute('aria-label', 'Drive mode: ' + Sim.drives[c.drive].n);
    }
    $('.osd .s', el).textContent = warning(r);
    const [time, opening, light, iso] = screenValues(r);
    $('.osd .b', el).innerHTML =
      `<span class="${t ? 'a' : ''}${wn('T')}">${time}</span><span class="${a ? 'a' : ''}${wn('N')}">${opening}</span><span>${light}</span><span class="${c.auto ? 'a' : ''}${wn('S')}">${iso}</span>`;
    $('.g', el).hidden = disp !== 2;
    hc.hidden = disp !== 1;
    place(x.b.fo);
    if (quick) {
      vals(r, a, t);
    }
    if (o.goal && o.goal.checks) {
      showMet();
    }
    if (o.onChange) {
      o.onChange(x);
    }
    need();
  }
  /* In M with a fixed ISO the camera shows what its meter reads, otherwise the compensation. */
  const meterText = r => (c.mode !== 'M' || c.auto ? evText(c.ec) : r.blind ? '– –' : evText(r.meter));
  /* The four values at the lower edge of the viewfinder. */
  const screenValues = r => [r.fT, r.fN, (c.mode === 'M' && !c.auto ? 'M.M. ' : '') + meterText(r), 'ISO ' + r.fS];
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
    $$('.mtr', ctl).forEach(e => e.classList.toggle('cur', cur === e.dataset.with)); // metering decides about the brightness, too, and the drive mode is about the moment
  }
  // ---- the living scene, and framing by hand ----
  let seenEl = true;
  let stir = Date.now();
  let slowF = 0;
  let spf = 42;
  const wake = () => (stir = Date.now());
  if (quick || o.step) {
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
  }
  if (quick) {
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
      if (picking) {
        return;
      }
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
        if (picking || (document.activeElement !== cv && !document.documentElement.classList.contains('shoot'))) {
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
    const put = (e, text) => {
      if (e && e.textContent !== text) {
        e.textContent = text;
      }
    };
    const B = $$('.osd .b span', el);
    const V = $$('.vals button span', el);
    place(x.b.fo);
    screenValues(r).forEach((text, i) => put(B[i], text));
    [r.fT, r.fN, meterText(r), r.fS].forEach((text, i) => put(V[i], text));
    put($('.osd .s', el), warning(r));
    if (D.A && c.mode !== 'A' && c.mode !== 'M') {
      D.A.set(r.N - a0(), true, 'auto');
    }
    if (D.T && (c.mode === 'A' || c.mode === 'P')) {
      D.T.set(r.T + 15, true, 'auto');
    }
    if (o.goal && o.goal.checks) {
      showMet();
    }
  }
  const taps = full || o.focusUI || o.tap;
  const point = (x, y) => {
    c.fx = x;
    c.fy = y;
    if (c.area === 'wide') {
      c.area = 'spot';
    } else if (c.area === 'track') {
      Sim.startTracking(c, x, y);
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
          held = true;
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
  const wait = ms => new Promise(k => setTimeout(k, ms));
  /* A long exposure takes its time here, too, only less of it. t and the answer in seconds. */
  const shownFor = t => Math.min(t, 2.6, 0.5 + t * 0.16);
  async function expose(t, before, off) {
    const T = shownFor(t) * 1000;
    const t0 = performance.now();
    msg.style.background = 'none';
    await new Promise(ok => {
      const tick = () => {
        const p = Math.min(1, (performance.now() - t0) / T);
        msg.textContent = `${before}Exposing… ${(p * t).toFixed(t < 3 ? 1 : 0)} s`;
        p < 1 && !off() ? setTimeout(tick, 60) : ok();
      };
      tick();
    });
    msg.style.background = '';
    if (!off()) {
      msg.textContent = '';
    }
  }
  /* Draws a photo in full. A reset of the graphics chip loses the scene, so load it again rather than judge a blank photo. */
  async function develop(cfg, off) {
    const W = o.shotW || 1296;
    for (let i = 0; i < 3; i++) {
      try {
        await Sim.load(cfg.scene);
      } catch (e) {
        console.warn(e);
      }
      if (off()) {
        return false;
      }
      if (Sim.isLoaded(cfg.scene)) {
        cv.width = W;
        cv.height = W / 1.5;
        if (Sim.draw(cv, cfg, { w: W, shot: true, q: 'full' })) {
          return true;
        }
      }
    }
    return false;
  }
  const failedPhoto = () => toast('The photo could not be drawn. Press the shutter again.');
  async function shoot() {
    if (busy || picking) {
      next = quick && !picking && c.drive === 'single';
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
    halfPress();
    const d = Sim.drives[c.drive];
    if (d.steps || (d.rate && Sim.resolve(c).Tv < 0.5)) {
      series(d); // an exposure of half a second or longer is over after the finger has left the button, so that is one photo
      return;
    }
    busy = true;
    c.seed = 1 + Math.random() * 40;
    const me = ++run;
    const cfg = Object.assign({}, c);
    const x = Sim.look(cfg);
    cfg.read = x.r.read; // the photo keeps what the camera measured
    const [ticks, g] = o.goal && o.goal.checks ? met(c) : [];
    const ok = ticks ? ticks.every(Boolean) : null;
    const blk = $('.blk', el);
    const off = () => dead || me !== run;
    playSound('open');
    blk.classList.add('on');
    try {
      if (x.r.Tv >= 0.5) {
        await expose(x.r.Tv, '', off);
      } else {
        await wait(90);
      }
      if (off()) {
        return;
      }
      const drawn = await develop(cfg, off);
      if (off()) {
        return;
      }
      if (!drawn) {
        failedPhoto();
        return;
      }
      playSound('shut');
      keepPhoto(cfg, x, ok, g);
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
  /* The photo in the viewfinder counts: it is judged, saved and shown. */
  function keepPhoto(cfg, x, ok, g) {
    frozen = cfg;
    if (g && blind()) {
      tick(o.goal.checks.map(k => !!k[1](g)));
    }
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
    hideFrame();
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
  }
  const hideFrame = () => {
    af.hidden = circle.hidden = true;
    $('.osd .t', el).style.visibility = 'hidden';
  };
  /* A burst or a bracket. The scene goes on between the photos by the time that the real camera needs, however long this device takes to draw them. Only long exposures are shorter here.
     The viewfinder does not go black for each one: eight flashes a second are not safe for everyone. */
  async function series(d) {
    busy = true;
    const me = ++run;
    const off = () => dead || me !== run;
    const [least, most] = d.steps ? [d.steps.length, d.steps.length] : BURST;
    const first = [c.mx, c.my, c.ms, c.pose];
    const t0 = performance.now();
    const frames = [];
    const sheet = o.calm ? document.createElement('canvas') : cv; // with less movement on the screen, the photos appear when all are taken
    let at = 0; // seconds since the first photo
    let Tv = 0;
    try {
      playSound('open');
      for (let i = 0; i < most && (i < least || held); i++) {
        if (i) {
          at = goOn(t0 / 1000, at, Math.max(1 / (d.rate || 8), shownFor(Tv)));
          await wait(Math.max(0, t0 + at * 1000 - performance.now()));
          if (off()) {
            return;
          }
        }
        const step = d.steps ? d.steps[i] : null;
        const cfg = Object.assign(step === null ? Object.assign({}, c) : Sim.bracketed(c, step), { seed: 1 + Math.random() * 40 });
        if (i && c.af === 'S') {
          cfg.locked = [...first, at];
        }
        const x = Sim.look(cfg);
        Tv = x.r.Tv;
        cfg.read = x.r.read;
        const [ticks, g] = o.goal && o.goal.checks ? met(cfg) : [];
        const pic = document.createElement('canvas');
        pic.width = 360;
        pic.height = 240;
        if (Tv >= 0.5) {
          await expose(Tv, `${i + 1} of ${most}. `, off);
        }
        if (off()) {
          return;
        }
        if (o.calm) {
          sheet.width = 360;
          sheet.height = 240;
        }
        if (!Sim.draw(sheet, cfg, { w: Math.min(lw, sheet.width), shot: true, q: 'live' })) {
          failedPhoto();
          load();
          return;
        }
        pic.getContext('2d').drawImage(sheet, 0, 0, 360, 240);
        playSound('shut');
        frames.push({ cfg, x, g, step, pic, ticks, ok: ticks ? ticks.every(Boolean) : null });
        await wait(0); // the finger may have left the button by now
      }
    } finally {
      busy = false;
      if (!off() && frames.length < least) {
        need();
      }
    }
    if (!off()) {
      choose(frames); // someone may have chosen another scene while the last photo was drawn
    }
  }
  /* Lets the scene go on for some seconds, in small steps, so that a walk misses none of its own. Returns the new time. */
  function goOn(start, at, seconds) {
    const n = Math.ceil(seconds / 0.05);
    for (let i = 1; o.step && i <= n; i++) {
      o.step(c, start + at + (seconds * i) / n);
      Sim.watchTracking(c);
    }
    return at + seconds;
  }
  function choose(frames) {
    const a = document.activeElement;
    const mine = !a || a === document.body || el.contains(a);
    const me = run;
    const off = () => dead || me !== run || !picking;
    let last = null;
    const done = () => {
      stopPicking();
      refocus('shut');
    };
    const live = () => (quick ? thaw() : resume()); // no photo was kept, so the camera goes on
    picking = true;
    hideFrame();
    if (o.goal && o.goal.checks) {
      $$('.goal', gb).forEach(g => g.classList.remove('task'));
    }
    el.classList.remove('says');
    picking = chooser(frames, {
      blind: blind(),
      show(i) {
        frozen = frames[i].cfg;
        last = develop(frozen, off);
        if (frames[i].ticks && !blind()) {
          tick(frames[i].ticks);
        }
      },
      async keep(i) {
        const ok = await last;
        if (off()) {
          return;
        }
        done();
        if (!ok) {
          failedPhoto();
          live();
          return;
        }
        const f = frames[i];
        keepPhoto(f.cfg, f.x, f.ok, f.g);
      },
      drop() {
        live();
        refocus('shut');
      },
      join() {
        const middle = frames.find(f => f.step === 0);
        const cfg = Object.assign({}, middle.cfg, { joined: true });
        const pic = document.createElement('canvas');
        pic.width = 360;
        pic.height = 240;
        if (!Sim.draw(pic, cfg, { w: 360, shot: true, q: 'live' })) {
          failedPhoto();
          load();
          return false;
        }
        const [ticks, g] = o.goal && o.goal.checks ? met(cfg) : [];
        frames.push({ cfg, x: Sim.look(cfg), g, pic, ticks, ok: ticks ? ticks.every(Boolean) : null, joined: true });
        return true;
      }
    });
    el.classList.add('picking');
    (quick ? $('.side', el) : rb).append(picking);
    if (mine) {
      $('[aria-pressed=true]', picking).focus({ preventScroll: true });
    }
    if (picking.getBoundingClientRect().bottom > innerHeight) {
      picking.scrollIntoView({ block: 'nearest' });
    }
  }
  function stopPicking() {
    if (!picking) {
      return;
    }
    if (picking.remove) {
      picking.remove();
    }
    picking = null;
    el.classList.remove('picking');
    for (const k in D) {
      if (D[k].paint) {
        D[k].paint(); // it had no width while it was hidden
      }
    }
  }
  const secondsText = r => (r.fT.includes('"') ? r.fT.replace('"', ' s') : r.fT + ' s');
  /* A joined picture has the settings of several photos. With Auto ISO, the ISO may change between them too. */
  const lightText = x => {
    const all = Sim.photosOf(x.c).map(Sim.resolve);
    if (all.length < 2) {
      return `${secondsText(x.r)}, ISO ${x.r.fS}`;
    }
    const first = all[0];
    const last = all[all.length - 1];
    const iso = first.fS === last.fS ? first.fS : `${first.fS} to ${last.fS}`;
    return `${all.length} photos from ${secondsText(first)} to ${secondsText(last)}, ISO ${iso}`;
  };
  const exif = x => `${x.r.fN}, ${lightText(x)}, ${x.c.f} mm${reachKey(x.c) === 'mag' ? ', ' + sizeText(x.c.mag) : ''}`;
  /* Enlarges the photo where it was focused, or shows all of it again. */
  function zoomIn(cfg) {
    const s = Sim.subject(cfg);
    const [u, v] = Sim.toView(cfg, s.x, s.y);
    const k = x => Math.max(0, Math.min(100, x * 100));
    cv.style.transformOrigin = `${k(u)}% ${k(v)}%`;
    return $('.vf', el).classList.toggle('z');
  }
  function result(sh, ok, g) {
    const L = sh.x.rev.list;
    const met = (o.goal && o.goal.met) || 'Brief met.';
    rb.textContent = '';
    const a0 = document.activeElement;
    const mine = !a0 || a0 === document.body || el.contains(a0);
    const d = fromHtml(
      `<div class="res" role="group" tabindex="-1" aria-label="Your photo: ${sh.stars} of 3 stars. ${ok ? met + ' ' : ok === false ? 'Not all goals met. ' : ''}${escapeHtml(exif(sh.x))}"><div class="row sp"><b>${exif(sh.x)}</b>${stars(sh.stars)}</div>${ok === false && o.goal.fail ? `<p style="margin:8px 0">${o.goal.fail(g) || 'Not quite the brief yet. Look at the unticked goals.'}</p>` : ok ? `<p style="margin:8px 0"><b>${met}</b></p>` : ''}<ul>${L.map(l => `<li class="${l.v === 1 ? '' : l.v ? 'h' : 'n'}"><b>${l.k}</b><span>${l.m}${l.fix ? `<em>${l.fix}</em>` : ''}</span></li>`).join('')}</ul><div class="row"><button class="btn s" type="button">Shoot again</button><button class="btn q s" type="button">Zoom in</button></div></div>`
    );
    const [a, z] = $$('button', d);
    a.onclick = resume;
    z.onclick = () => {
      z.textContent = zoomIn(sh.cfg) ? 'Zoom out' : 'Zoom in';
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
    stopPicking();
    frozen = null;
    el.classList.remove('done');
    rb.textContent = '';
    if (back) {
      refocus('shut');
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
  const camera = {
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
      const { mode } = c;
      Object.assign(c, p);
      if (p.scene) {
        const { lens } = c;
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
              track: null,
              locked: null,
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
            p
          )
        );
        if (Sim.realLenses[lens] && c.lens !== lens) {
          toast(
            `The ${Sim.realLenses[lens].sh} is too ${Sim.realLenses[lens].f[0] > Sim.scenes[c.scene].fmax ? 'long' : 'wide'} for this scene`
          );
        }
      }
      stopPicking();
      frozen = null;
      cur = c.mode === mode ? cur : freeDial(c.mode);
      tab = tab === 'lig' && !hasLight() ? 'exp' : tab;
      el.classList.remove('done');
      $('.osd .t', el).style.visibility = '';
      $('.vf', el).classList.remove('z');
      rb.textContent = '';
      build();
      upd();
      if (!ready || !Sim.isLoaded(c.scene)) {
        load(); // also when the scene is there: the one before it may still be loading, and its message must go
      }
    },
    resume,
    shoot,
    zoom: () => !!frozen && zoomIn(frozen),
    /* Shows a photo that was taken before, until a control is touched. */
    show(cfg) {
      if (busy || picking) {
        return false;
      }
      const me = ++run;
      clearTimeout(backT);
      $('.vf', el).classList.remove('z');
      frozen = cfg;
      hideFrame();
      el.classList.add('done');
      const off = () => dead || me !== run || frozen !== cfg;
      develop(cfg, off).then(drawn => drawn || off() || failedPhoto());
      return true;
    },
    goal(g) {
      o.goal = g;
      if (!g) {
        c.subj = c.bias = c.asks = null;
      }
      showGoal(g);
      upd();
    },
    kill() {
      dead = true;
      ro.disconnect();
      LETGO.forEach(k => removeEventListener(k, release));
      clearTimeout(holding);
      clearTimeout(slow);
      clearTimeout(backT);
      el.remove();
    }
  };
  return camera;
}
const evText = i => {
  i = Math.round(i);
  if (!i) {
    return '±0.0';
  }
  const a = Math.abs(i);
  return (i > 0 ? '+' : '−') + ((a / 3) | 0) + '.' + [0, 3, 7][a % 3];
};
