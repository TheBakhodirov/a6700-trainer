/* 1 quiz: the right answer must not stand out by its length. 2 briefs: the settings the hint leads to give three stars. 3 briefs and lesson goals: whatever random settings pass, the review never corrects the same photo. */
import { go } from './lib.js';

const HINT = {
  b1: { N: 3, ec: 2 },
  b2: { mode: 'S', T: 33, af: 'C' },
  b3: { N: 6 },
  b4: { mode: 'S', T: -9, tripod: true, nd: 6 },
  b5: { mode: 'S', T: -10, tripod: true, ec: -2 },
  b6: { pan: true, T: 15 },
  b7: { N: 6, area: 'spot', fx: 0.71, fy: 0.855 },
  b8: { N: 24, auto: false, S: 0, tripod: true },
  b9: { ec: -3 },
  b10: { N: 18, auto: false, S: 0, wb: 2, tripod: true },
  b11: { stab: true, ec: 2, f: 85 },
  b12: { mode: 'S', T: 12 },
  b13: { mf: 0.786 },
  b14: { af: 'C', T: 30, N: 9, S: 0 },
  b15: { mode: 'A', N: 24, auto: false, S: 0, tripod: true, ec: -2 },
  b16: { mode: 'S', T: 3, tripod: true, nd: 3 },
  b17: { eye: true, mode: 'S', T: 21 },
  b18: { ec: 5 },
  b19: { mode: 'S', T: 24, af: 'C' },
  b20: { wb: -6, area: 'spot', fx: 0.298, fy: 0.86, N: 15, auto: false, S: 3, tripod: true },
  b21: { ec: -2, N: 24 },
  b22: { T: 18, pan: true },
  b23: { f: 50, N: 18 },
  b24: { f: 350, T: 27 },
  b25: { f: 10, N: 18, auto: false, S: 0, tripod: true },
  b26: { wb: 0, N: 3 },
  b27: { meter: 'spot', area: 'spot', fx: 0.68, fy: 0.72 },
  b28: { ec: 5 },
  b29: { wb: 2, f: 85, N: 6, ec: 5 },
  b30: { mode: 'M', auto: true, T: 24, N: 18, f: 35, af: 'C' },
  b31: { f: 16, mode: 'S', T: -9, tripod: true, nd: 6 },
  b32: { pan: true, T: 12 },
  b33: { f: 18, T: 24 },
  b34: { f: 16, N: 18, auto: false, S: 0, ec: -2, tripod: true },
  b35: { f: 16, N: 21, auto: false, S: 0, tripod: true },
  b36: { mode: 'S', T: 27, mag: 1, af: 'C' },
  b37: { mode: 'M', auto: true, T: 24, N: 21, mag: 1 / 3 },
  b38: { T: -3, auto: false, S: 0, ec: -3, tripod: true, nd: 6 },
  b39: { f: 16, T: 9, ec: -3 },
  b40: { mode: 'M', auto: false, N: 3, T: -12, S: 15, tripod: true, af: 'M', mf: 0, f: 16 },
  b41: { N: 6, T: -13, mf: 0.475 },
  b42: { meter: 'spot', area: 'spot', fx: 0.5865, fy: 0.45, f: 135 },
  b43: { N: 9, T: 23, f: 70 },
  b44: { drive: 'hi', mode: 'S', T: 33, af: 'C' },
  b45: { area: 'track', track: 'main', tx: 0.6614, ty: 0.424, af: 'C', f: 70, N: 6, mode: 'M', auto: true, T: 27 }
};
go({ n: 'quality' }, async p => {
  await p.waitForTimeout(800);
  const r = await p.evaluate(async HINT => {
    const out = [];
    const qs = LESSONS.flatMap(l => l.q.map(q => ({ id: l.id, q })));
    let L = 0;
    let Sh = 0;
    for (const { id, q } of qs) {
      const n = q[1].map(x => x.length);
      const a = n[q[2]];
      const w = n.filter((x, i) => i !== q[2]);
      if (a > Math.max(...w)) {
        L++;
      }
      if (a < Math.min(...w)) {
        Sh++;
      }
      if (new Set(q[1]).size !== q[1].length || q[1].length < 3 || !q[3]) {
        out.push('QUIZ ' + id + ': ' + q[0]);
      }
    }
    const pc = n => Math.round((n / qs.length) * 100);
    if (pc(L) > 40 || pc(L) < 20 || pc(Sh) > 45) {
      out.push('QUIZ BALANCE');
    }
    out.push(`quiz: ${qs.length} questions, right answer longest in ${L} (${pc(L)}%), shortest in ${Sh} (${pc(Sh)}%)`);
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const P = a => a[R(0, a.length - 1)];
    const KEYS = ['Brightness', 'Focus', 'Motion', 'Steadiness', 'Stars'];
    const rnd = (c0, s, d, o) => {
      const c = Object.assign({}, c0);
      const g = o.groups;
      const tg = o.toggles || [];
      const has = k => g || tg.includes(k);
      if (o.modes !== false || g) {
        c.mode = P(o.modes || ['P', 'A', 'S', 'M']);
      }
      if (d.includes('A')) {
        c.N = R(3, 27);
      }
      if (d.includes('T')) {
        c.T = R(-15, 36);
      }
      if (d.includes('S')) {
        c.auto = Math.random() < 0.4;
        if (!c.auto) {
          c.S = Math.random() < 0.4 ? 0 : R(0, 25);
        }
      }
      if (d.includes('EC')) {
        c.ec = R(-6, 6);
      }
      if (d.includes('F') || g) {
        if (Sim.realLenses[c.lens]) {
          c.f = P(focalsFor(c));
        } else {
          c.f = Math.random() < 0.5 ? s.f0 : P(FOCALS.filter(f => f >= s.f0 && f <= s.fmax));
        }
      }
      if (d.includes('WB')) {
        c.wb = P(WB_NAMES)[1];
      }
      if (d.includes('MF')) {
        c.mf = R(0, 40) / 40;
      }
      if (has('tripod')) {
        c.tripod = !!R(0, 1);
      }
      if (has('nd')) {
        c.nd = g ? P([0, 3, 6]) : P([0, 6]);
      }
      if (has('pan') && s.move) {
        c.pan = !!R(0, 1);
      }
      if (has('stab')) {
        c.stab = Math.random() < 0.8;
      }
      if (g || o.focusUI) {
        c.af = P(['S', 'C', 'M']);
      } else if (tg.includes('afc')) {
        c.af = P(['S', 'C']);
      }
      if (c.af === 'M' && (g || o.focusUI)) {
        c.mf = R(0, 40) / 40;
      }
      if (has('eye') || o.focusUI) {
        c.eye = !!R(0, 1);
      }
      if (o.meters || (g && Math.random() < 0.3)) {
        c.meter = P(o.meters || Object.keys(Sim.meters));
      }
      if (o.drives || (g && Math.random() < 0.3)) {
        c.drive = P(o.drives || Object.keys(Sim.drives));
        if (Sim.drives[c.drive].steps) {
          Object.assign(c, Sim.bracketed(c, P(Sim.drives[c.drive].steps)));
        }
      }
      if (g || o.lensUI) {
        c.lens = P(Object.keys(Sim.simpleLenses));
      }
      if (Sim.realLenses[c0.lens]) {
        // a brief that starts with a real lens is solved with that one
        c.lens = c0.lens;
        c.f = P(focalsFor(c));
      }
      if (tg.includes('macro')) {
        c.lens = P(['kit', 's105']);
      }
      if (reachKey(c) === 'mag') {
        c.f = Sim.closestOf(c.lens).f;
        if (d.includes('F') || g) {
          c.mag = Math.random() < 0.4 ? Math.max(...reachFor(c)) : P(reachFor(c));
        }
      }
      if ((g || o.tap || o.focusUI) && c.af !== 'M' && Math.random() < 0.6) {
        c.area = P(o.tap ? ['spot', 'zone'] : ['spot', 'zone', 'track']);
        const q = Math.random() < 0.8 ? P(Object.values(s.subs || {}).concat(s.subj)) : { x: Math.random(), y: Math.random() };
        c.fx = q.x + (Math.random() - 0.5) * 0.06;
        c.fy = q.y + (Math.random() - 0.5) * 0.06;
        if (c.area === 'track') {
          Sim.startTracking(c, c.fx, c.fy);
        }
      }
      if (g && c0.scene === 'stage' && Math.random() < 0.3) {
        // the circle has to fit on a small face, and chance alone almost never puts it there
        const face = { x: s.subj.x + 0.01 * Math.random(), y: s.subj.y + 0.015 * Math.random() };
        Object.assign(c, { meter: 'spot', area: 'spot', fx: face.x, fy: face.y, f: P([85, 105, 135]), ec: P([0, c.ec]) });
      }
      if (g && s.sky && Math.random() < 0.95) {
        // starlight asks for all of this at once, and chance alone almost never finds it
        Object.assign(c, {
          mode: 'M',
          auto: false,
          T: R(-15, -9),
          N: R(3, 12),
          S: R(9, 22),
          tripod: true,
          nd: 0,
          af: 'M',
          mf: R(0, 40) / 40
        });
      }
      return c;
    };
    const run = (id, scene, cam, checks, d, o, brief) => {
      const s = Sim.scenes[scene];
      const c0 = Sim.make(Object.assign({ scene }, cam));
      const desc = (c, x) =>
        JSON.stringify([
          x.r.fN,
          x.r.fT,
          x.r.fS,
          c.mode,
          c.f,
          c.lens,
          'ec' + c.ec,
          'AF-' + c.af,
          c.area,
          c.fx && +c.fx.toFixed(2),
          c.fy && +c.fy.toFixed(2),
          c.tripod ? 'tripod' : 'hand'
        ]);
      let n = 0;
      let low = 3;
      let top = 0;
      let bad = null;
      for (let i = 0; n < 400 && i < (n < 25 ? 300000 : 40000); i++) {
        const c = rnd(c0, s, d, o);
        const x = Sim.look(c);
        if (!checks.every(k => k[1](x))) {
          continue;
        }
        n++;
        low = Math.min(low, x.rev.stars);
        top = Math.max(top, x.rev.stars);
        const l = x.rev.list.find(l => l.v < 1 && (brief ? KEYS.includes(l.k) : l.k === 'Focus'));
        if (l && !bad) {
          bad = l.m + ' ' + desc(c, x);
        }
      }
      if (!n) {
        out.push('NEVER MET ' + id);
      } else if (top < 3) {
        out.push('NO THREE STARS ' + id);
      }
      if (bad) {
        out.push('CONTRADICTION ' + id + ': ' + bad);
      }
      if (brief && low < 2) {
        out.push('POOR PHOTO PASSES ' + id);
      }
      if (brief && HINT[id]) {
        const x = Sim.look(Object.assign({}, c0, HINT[id]));
        const f = checks.filter(k => !k[1](x)).map(k => k[0]);
        if (f.length || x.rev.stars < 3) {
          out.push('HINT FAILS ' + id + ' ' + x.rev.stars + ' stars, missing ' + f + ' ' + x.rev.list.filter(l => l.fix).map(l => l.m));
        }
      }
      return n;
    };
    const todo = BRIEFS.map(b => [b.id, b.s, b.cam, b.k, ['A', 'T', 'S', 'EC', 'WB'], { groups: true }, 1]).concat(
      LESSONS.flatMap(l =>
        l.cards
          .map((c, i) => c.w === 'cam' && c.o.goal && [l.id + '/' + i, c.o.scene, c.o.cam, c.o.goal.checks, c.o.dials, c.o])
          .filter(Boolean)
      )
    );
    todo.sort((a, b) => (a[1] < b[1] ? -1 : 1));
    const rare = [];
    for (const t of todo) {
      await Sim.load(t[1]);
      const n = run(...t);
      if (n < 100) {
        rare.push(t[0] + ' ' + n);
      }
    }
    out.push(todo.length + ' goals tried; rarest: ' + rare.join(', '));
    return out;
  }, HINT);
  console.log(r.join('\n'));
}).catch(e => console.log('FAIL', e.message));
