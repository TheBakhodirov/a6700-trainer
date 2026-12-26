// Photo of the day: every pair in DAILY can be reached, and is not reached by the settings it starts with. `node daily.js list` prints all pairs that are possible.
// “Fill the frame” needs the middle of its subject in the photo.
// The comment never corrects what the photo of the day asks for, but the same photo without that task is still too dark.
// And a day keeps its photo when scenes are added: these were the photos before the owl lookout, the evening room and the scenes after them joined on 1 January 2027.
// Only the living room is newer: it took the days of a scene that is gone.
import { go } from './lib.js';

const KEPT = {
  '2026-12-01': 'fox-close-fast',
  '2026-12-23': 'cafe-third-hand',
  '2026-12-24': 'portrait-deep-hand',
  '2026-12-30': 'living-deep-man',
  '2026-12-31': 'cafe-melt-kit'
};

const list = process.argv[2] === 'list';
go({ n: 'daily' }, async p => {
  const r = await p.evaluate(
    async ({ list, KEPT }) => {
      const out = {};
      const bad = [];
      const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
      const P = a => a[Math.floor(Math.random() * a.length)];
      for (const s in Sim.scenes) {
        if (!inStudio(Sim.scenes[s]) || !(s in DAILY_PLAN)) {
          continue;
        }
        try {
          await Sim.load(s);
        } catch (e) {}
        const S0 = Sim.scenes[s];
        out[s] = [];
        for (const i in IDEAS) {
          for (const l in DAILY_LIMITS) {
            const want = DAILY_PLAN[s].split(' ').includes(i + '-' + l);
            if (!list && !want) {
              continue;
            }
            if (
              ((i === 'freeze' || i === 'pan') && !/fox|bike/.test(s)) ||
              (i === 'glass' && !S0.water) ||
              (i === 'river' && !S0.cars) ||
              (i === 'stars' && !/night|harbour/.test(s)) ||
              ((i === 'points' || i === 'trails') && !S0.sky) ||
              (S0.sky && !/points|trails/.test(i)) ||
              (i === 'look' && !S0.moment) ||
              (i === 'airy' && !/portrait|window|living/.test(s)) ||
              (i === 'dark' &&
                !/cafe|night|birthday|sea|window|lookout|lounge|bedroom|living|harbour|falls|breakfast|lion|blackcam|goldwatch|perfume|^camp$|campblue/.test(
                  s
                )) ||
              (i === 'third' && /night|sea/.test(s)) ||
              (i === 'melt' && /night|sea|fox|bike|harbour|falls|camp/.test(s)) ||
              (i === 'deep' && /fox|birthday/.test(s)) ||
              (i === 'close' && /night|sea/.test(s)) ||
              (l === 'kit' && !Object.keys(Sim.simpleLenses).includes('kit'))
            ) {
              continue;
            }
            const old = DAILY_PLAN[s];
            DAILY_PLAN[s] = i + '-' + l;
            const save = {};
            for (const k in DAILY_PLAN) {
              if (k !== s) {
                save[k] = DAILY_PLAN[k];
                DAILY_PLAN[k] = '';
              }
            }
            const D = dailyPhoto('2099-01-01'); // late enough for every scene
            Object.assign(DAILY_PLAN, save);
            DAILY_PLAN[s] = old;
            const ok = c => {
              const x = Sim.look(c, true);
              return D.k.every(k => k[1](x));
            };
            const c0 = Sim.make(Object.assign({ scene: s }, D.cam));
            if (!list && ok(c0)) {
              bad.push('starts solved: ' + D.id);
            }
            let sol = null;
            const F = FOCALS.filter(f => f >= S0.f0 && f <= S0.fmax);
            for (let n = 0; n < 30000 && !sol; n++) {
              const c = Object.assign({}, c0, {
                mode: P(['A', 'S', 'M', 'M']),
                N: R(3, 27),
                T: R(-15, 36),
                ec: P([0, 0, 0, -3, -6, 3, -4, 4, 2, -2, 5]),
                af: P(['S', 'C']),
                tripod: Math.random() < 0.5,
                nd: P([0, 0, 0, 3, 6]),
                stab: Math.random() < 0.8,
                wb: P([-6, -4, -1, 0, 2, 4]),
                pan: S0.move ? Math.random() < 0.4 : false,
                lens: P(['prime', 'zoom28', 'kit']),
                pose: i === 'look' ? S0.moment[0] : 0
              });
              c.f = P(focalsFor(c).filter(f => F.includes(f)));
              if (reachKey(c) === 'mag') {
                c.lens = P(['s105', 'kit']);
                c.f = Sim.closestOf(c.lens).f;
                c.mag = P(reachFor(c));
              }
              if (c.mode === 'M') {
                c.auto = Math.random() < 0.4;
                c.S = R(0, 18);
              }
              if (S0.sky && Math.random() < 0.9) {
                // autofocus and the light meter see nothing here
                Object.assign(c, { af: 'M', mf: 0, mode: 'M', auto: false, tripod: true, nd: 0, N: R(3, 9), T: R(-15, -9), S: R(12, 24) });
              }
              if (i === 'glass' && Math.random() < 0.9) {
                // six seconds need a tripod, and by day a filter: guesses without them would find a photo only now and then
                Object.assign(c, { tripod: true, T: R(-15, -8), nd: P([0, 3, 6]) });
              }
              if (i === 'third') {
                const h = 0.5 / Sim.crop(c).z;
                const u = S0.subj.x + (Math.random() < 0.5 ? 1 : -1) * (1 / 6) * 2 * h;
                c.cx = Math.max(h, Math.min(1 - h, u));
                c.cy = Math.max(h, Math.min(1 - h, S0.subj.y));
              }
              if (ok(c)) {
                sol = c;
              }
            }
            if (sol && i === 'close' && reachKey(sol) === 'f') {
              // a frame that is filled with something else does not count
              for (let n = 0; n < 400; n++) {
                const c = Object.assign({}, sol, { cx: Math.random(), cy: Math.random() });
                const { x, y } = Sim.mainSubject(c);
                if (ok(c) && Sim.toView(c, x, y).some(v => v < 0 || v > 1)) {
                  bad.push(`met with ${S0.subj.n} outside the photo: ${D.id}`);
                  break;
                }
              }
            }
            if (sol) {
              const fault = Sim.look(sol, true).rev.list.find(l => l.v < 1 && l.k !== 'Noise');
              if (fault) {
                bad.push(`${D.id} is met, and the comment says: ${fault.m}`);
              }
              if (i === 'dark' && Sim.look(Object.assign({}, sol, { asks: null }), true).rev.stars === 3) {
                bad.push(`three stars for a photo that is dark by accident: ${D.id}`);
              }
            }
            if (sol) {
              out[s].push(i + '-' + l);
            } else if (want) {
              bad.push('cannot be reached: ' + D.id);
            }
          }
        }
      }
      let was = '';
      for (let i = 0; i < 800; i++) {
        const d = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
        const D = dailyPhoto(d);
        if (KEPT[d] && KEPT[d] !== D.id) {
          bad.push(`${d} changed from ${KEPT[d]} to ${D.id}`);
        }
        if (D.s === was) {
          bad.push(`${d}: ${was} twice in a row`);
        }
        was = D.s;
      }
      return {
        out,
        bad,
        n: dailyList().length,
        names: dailyList()
          .slice(0, 9)
          .map((x, i) => dailyPhoto('2027-01-0' + (1 + i)))
          .map(d => d.s + ' | ' + d.t + ' | ' + d.d + ' ' + d.lim)
      };
    },
    { list, KEPT }
  );
  if (list) {
    for (const s in r.out) {
      console.log(`${s}: '${r.out[s].join(' ')}'`);
    }
  }
  console.log(r.n, 'photos of the day.', r.bad.length ? 'NOT OK ' + r.bad.join('; ') : 'all reachable, none solved at the start');
  r.names.forEach(x => console.log('  ', x));
});
