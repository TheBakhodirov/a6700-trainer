import { go } from './lib.js';

go({ n: 'goals' }, async p => {
  await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const out = [];
    const run = async (id, scene, cam, checks, dials, o) => {
      try {
        await Promise.all([scene, ...hoursOf(scene).map(h => h[0])].map(id => Sim.load(id)));
      } catch (e) {}
      const X = c => Sim.look(c, true);
      const c0 = Sim.make(Object.assign({ scene }, cam));
      const ok0 = checks.every(k => k[1](X(c0)));
      let sol = null;
      let n = 0;
      const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
      const s = Sim.scenes[scene];
      const tg = o.toggles || [];
      /* It stops at the first one found. Some goals are met by one guess in ten thousand, so the end has to be far away. */
      for (; n < 400000 && !sol; n++) {
        const c = Object.assign({}, c0);
        if (s.rig && (o.groups || o.light)) {
          Object.assign(c, { lamp: R(-1, 7), soft: !!R(0, 1), card: !!R(0, 1) });
          if (Sim.isStudio(c)) {
            Object.assign(c, { lamp2: R(-1, 7), soft2: !!R(0, 1), pow2: R(-3, 0), film2: R(0, 3), back: R(0, 3), film: R(0, 3) });
          }
        }
        if (hoursOf(scene).length && (o.groups || o.light)) {
          c.scene = hoursOf(scene)[R(0, 2)][0];
        }
        if (dials.includes('A')) {
          c.N = R(3, 27);
        }
        if (dials.includes('T')) {
          c.T = R(-15, 36);
        }
        if (dials.includes('S')) {
          c.auto = Math.random() < 0.4;
          if (!c.auto) {
            c.S = R(0, 25);
          }
        }
        if (dials.includes('EC')) {
          c.ec = R(-9, 9);
        }
        if (dials.includes('F') || o.groups) {
          const F = focalsFor(c);
          c.f = F[R(0, F.length - 1)];
        }
        if (reachKey(c) === 'mag') {
          c.lens = (o.toggles || []).includes('macro') ? ['kit', 's105'][R(0, 1)] : c0.lens;
          c.f = Sim.closestOf(c.lens).f;
          const F = reachFor(c);
          c.mag = dials.includes('F') || o.groups ? F[R(0, F.length - 1)] : c0.mag;
        }
        if (dials.includes('WB')) {
          c.wb = WB_NAMES[R(0, 5)][1];
        }
        if (dials.includes('MF')) {
          c.mf = R(0, 40) / 40;
        }
        if (o.groups) {
          c.mode = 'PASM'[R(0, 3)];
          c.af = 'SCM'[R(0, 2)];
          if (c.af == 'M') {
            c.mf = R(0, 40) / 40;
          }
          c.eye = Math.random() < 0.6;
          c.tripod = Math.random() < 0.5;
          c.nd = [0, 3, 6][R(0, 2)];
          c.pan = Math.random() < 0.4;
          c.stab = Math.random() < 0.8;
        }
        if (o.meters || o.groups) {
          const m = o.meters || Object.keys(Sim.meters);
          c.meter = m[R(0, m.length - 1)];
        }
        if (o.modes) {
          c.mode = o.modes[R(0, o.modes.length - 1)];
        }
        if (o.drives || o.groups) {
          const d = o.drives || Object.keys(Sim.drives);
          c.drive = d[R(0, d.length - 1)];
          const l = Sim.drives[c.drive].steps;
          if (l) {
            Object.assign(c, R(0, 1) ? { joined: true } : Sim.bracketed(c, l[R(0, l.length - 1)]));
          }
        }
        for (const t of tg) {
          if (t == 'nd') {
            c.nd = R(0, 1) * 6;
          }
          if (t == 'tripod') {
            c.tripod = !!R(0, 1);
          }
          if (t == 'stab') {
            c.stab = !!R(0, 1);
          }
          if (t == 'pan') {
            c.pan = !!R(0, 1);
          }
          if (t == 'afc') {
            c.af = R(0, 1) ? 'C' : 'S';
          }
          if (t == 'eye') {
            c.eye = !!R(0, 1);
          }
        }
        if ((o.tap || o.focusUI || o.groups) && Math.random() < 0.6) {
          c.area = 'spot';
          c.fx = Math.random();
          c.fy = Math.random();
          const sb = Object.values(s.subs || {}).concat(s.subj);
          if (Math.random() < 0.7) {
            const q = sb[R(0, sb.length - 1)];
            c.fx = q.x;
            c.fy = q.y;
          }
          if (o.focusUI) {
            c.af = 'SC'[R(0, 1)];
          }
          if (!o.tap && Math.random() < 0.3) {
            c.area = 'track';
            Sim.startTracking(c, c.fx, c.fy);
          }
        }
        if (o.groups && s.sky && n % 10) {
          // starlight asks for all of this at once, and chance alone almost never finds it
          Object.assign(c, { mode: 'M', auto: false, T: R(-15, -9), tripod: true, nd: 0, af: 'M', mf: R(0, 40) / 40 });
        }
        if (checks.every(k => k[1](X(c)))) {
          sol = [X(c).r.fN, X(c).r.fT, X(c).r.fS, c.mode, c.f, c.ec];
        }
      }
      out.push([id, ok0 ? 'ALREADY MET' : '', sol ? '' : 'NO SOLUTION', n, JSON.stringify(sol)]);
    };
    for (const l of LESSONS) {
      for (let i = 0; i < l.cards.length; i++) {
        const c = l.cards[i];
        if (c.w === 'cam' && c.o.goal) {
          await run(
            l.id + '/' + i,
            c.o.scene,
            c.o.cam,
            c.o.goal.checks,
            c.o.dials,
            Object.assign({}, c.o, { modes: c.o.modes === undefined && !c.o.groups ? ['P', 'A', 'S', 'M'] : null })
          );
        }
      }
    }
    for (const b of BRIEFS) {
      await run('brief ' + b.id, b.s, b.cam, b.k, ['A', 'T', 'S', 'EC', 'WB'], { groups: true });
    }
    for (const j of JOB_PHOTOS) {
      await run('job ' + j.id, j.s, j.cam, j.k, ['A', 'T', 'S', 'EC', 'WB'], { groups: true });
    }
    const inMenu = (tab, item) => {
      const t = MENU.find(x => x[0] === tab);
      return !!t && t[1].some(g => g[1].includes(item));
    };
    const items = MENU.flatMap(m => m[1].flatMap(g => g[1]));
    const bad = MENU_QUESTS.flatMap(q => {
      const o = q[q.length - 1];
      const also = (o && o.also) || [];
      return [[q[1], q[2]]]
        .concat(also)
        .filter(r => !inMenu(...r))
        .concat(MENU_NOTES[q[2]] ? [] : [['no explanation', q[2]]]);
    }).concat(
      Object.keys(MENU_NOTES)
        .filter(k => !items.includes(k))
        .map(k => ['not in menu', k]),
      REAL_MISSIONS.filter(r => r.ok.length !== 3 || !BRIEFS.some(b => b.id === r.b) || !r.set).map(r => r.id),
      FIRST_HOUR.filter(f => !f.t || !f.d || (f.k && !BODY_PARTS[f.k])).map(f => f.id + ' ' + f.k),
      CHEAT_SHEETS.filter(s => s.length !== 7).map(s => s[0]),
      GLOSSARY.filter(g => g.length !== 2 || !g[1]).map(g => g[0])
    );
    const pb = BUTTON_HUNT.filter(h => !BODY_PARTS[h[1]]).length;
    return {
      out,
      bad,
      pb,
      wg: LESSONS.flatMap(l => l.cards.filter(c => c.w && !EXERCISES[c.w]).map(c => c.w)),
      ans: LESSONS.flatMap(l => l.q.filter(q => !(q[2] in q[1])).map(q => q[0]))
    };
  });
  for (const x of r.out) {
    if (x[1] || x[2] || x[3] > 8000) {
      console.log(x.join(' | '));
    }
  }
  console.log(r.out.length, 'goals checked', JSON.stringify({ bad: r.bad, pb: r.pb, wg: r.wg, ans: r.ans }));
}).catch(e => console.log('FAIL', e.message));
