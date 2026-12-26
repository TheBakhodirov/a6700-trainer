/* 1 quiz: the right answer must not stand out by its length. 2 briefs: the settings the hint leads to give three stars. 3 briefs and lesson goals: whatever random settings pass, the review never corrects the same photo.
   node quality.js 1/4: the first quarter of the goals. The quiz belongs to the first part.
   node quality.js empty: no brief and no photo of the day is met by a picture without its subject. */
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
  b20: { wb: -6, area: 'spot', fx: 0.298, fy: 0.86, N: 15, auto: false, S: 3, tripod: true },
  b21: { ec: -2, N: 24 },
  b22: { mode: 'A', N: 9, auto: false, S: 0, tripod: true },
  b23: { f: 50, N: 18 },
  b24: { f: 350, T: 27 },
  b25: { f: 10, N: 18, auto: false, S: 0, tripod: true },
  b26: { wb: 0, N: 3 },
  b27: { meter: 'spot', area: 'spot', fx: 0.68, fy: 0.72 },
  b28: { ec: 5 },
  b29: { wb: 2, f: 85, N: 6, ec: 5 },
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
  b44: { drive: 'hi', mode: 'S', T: 33, af: 'C' },
  b46: { f: 10, N: 18, auto: false, S: 0, tripod: true, drive: 'bracket5', joined: true },
  b47: { ec: -6, drive: 'bracket2', joined: true },
  b80: { lamp: 2 },
  b81: { lamp: 4, area: 'spot', fx: 0.708, fy: 0.515 },
  b82: { card: true },
  b83: { lamp: 6, soft: false, card: false, ec: -4 },
  b84: { scene: 'camp', N: 18 },
  b85: { scene: 'campblue', tripod: true, auto: false, S: 0, ec: -2 },
  b86: { scene: 'campnoon', f: 50, N: 9, area: 'spot', fx: 0.7462, fy: 0.708 },
  b94: { area: 'track', track: 'main', af: 'C', f: 85, mode: 'S', T: 33 },
  b95: { mode: 'A', f: 85, N: 6, area: 'spot', fx: 0.456, fy: 0.5153 },
  b96: { f: 24, N: 18 },
  b97: { meter: 'spot', area: 'spot', fx: 0.6195, fy: 0.4846, f: 135 },
  b98: { N: 9, T: 23, ec: -9 },
  b100: { lamp2: 3, soft2: true, pow2: 0 },
  b101: { back: 3, film: 2, N: 24, auto: false, S: 0 },
  b102: { lamp: 1 },
  b103: { lamp: 6, card: true },
  b104: { lamp: -1, back: 3 },
  b105: { lamp: 3, back: 0 },
  b106: { f: 10, N: 15 },
  b107: { lens: 'prime', f: 35, N: 3, area: 'spot', fx: 0.33, fy: 0.622 },
  breakfast: { mode: 'A', N: 6, area: 'spot', fx: 0.781, fy: 0.212 },
  ride: { mode: 'S', T: 15, pan: true, af: 'C', f: 35 },
  snow: { mode: 'A', N: 6, f: 85, wb: 2, ec: 5 },
  gorge: { mode: 'A', N: 21, auto: false, S: 0, tripod: true, nd: 6, ec: -3 },
  night: { mode: 'A', N: 24, auto: false, S: 0, tripod: true, ec: -3 }
};
/* Looks for settings that meet a goal with its subject in the photo. Then moves the frame until the subject is outside, and focuses in every way. */
async function empty(p) {
  const r = await p.evaluate(async HINT => {
    const out = [];
    let tried = 0;
    const FOCUS = [
      {},
      { area: 'wide', eye: true, af: 'S' },
      { area: 'wide', eye: true, af: 'C' },
      { area: 'spot', fx: null, fy: null, af: 'S' },
      ...Array.from({ length: 11 }, (_, i) => ({ af: 'M', mf: i / 10 }))
    ];
    const EDGES = [0, 0.5, 1].flatMap(cx => [0, 0.5, 1].map(cy => ({ cx, cy })));
    const check = (id, start, checks, settings) => {
      const reach = reachKey(start) === 'mag' ? reachFor(start).map(mag => ({ mag })) : focalsFor(start).map(f => ({ f }));
      const met = c => {
        const x = Sim.look(c, true);
        return checks.every(k => k[1](x)) && x;
      };
      let full = 0;
      let bare = '';
      for (const c of settings.flatMap(more => reach.map(r => ({ ...start, ...more, ...r })))) {
        const { x, y } = Sim.look(c, true).sub;
        const side = 1 / 6 / Sim.crop(c).z;
        const usual = [{}, { cx: null, cy: null }, { cx: x + side, cy: y }, { cx: x - side, cy: y }];
        if (!usual.some(frame => FOCUS.slice(0, 4).some(focus => met({ ...c, ...frame, ...focus })))) {
          continue;
        }
        full++;
        for (const frame of EDGES) {
          for (const focus of FOCUS) {
            const x = met({ ...c, ...frame, ...focus });
            const [u, v] = x ? Sim.toView(x.c, x.sub.x, x.sub.y) : [0, 0];
            const far = x ? 0.13 * Sim.crop(x.c).z : 0; // no named thing is larger
            if (u < -far || u > 1 + far || v < -1.5 * far || v > 1 + 1.5 * far) {
              bare ||= JSON.stringify([c.f, frame, focus]);
            }
          }
        }
      }
      tried++;
      if (bare) {
        out.push(`NOT OK ${id} is met without ${Sim.look(start, true).sub.n}: ${bare}`);
      }
      if (!full) {
        out.push(`NOT OK ${id} was never met, so this proves nothing`);
      }
    };
    /* A place is there in every frame. Only a brief that names a thing asks for that thing. */
    const about = (scene, subj) => !Sim.scenes[scene].place || (subj && subj !== 'main');
    for (const b of [...BRIEFS, ...JOB_PHOTOS].filter(b => about(b.s, b.cam.subj))) {
      const settings = { scene: b.s, ...b.cam, ...HINT[b.id] };
      await Sim.load(settings.scene);
      check(b.id, Sim.make(settings), b.k, [{}]);
    }
    const DAY = '2099-01-01'; // late enough for every scene
    const plan = { ...DAILY_PLAN };
    for (const [scene, idea, limit] of dailyList(DAY).filter(([scene]) => about(scene))) {
      for (const s in plan) {
        DAILY_PLAN[s] = s === scene ? `${idea}-${limit}` : '';
      }
      const photo = dailyPhoto(DAY);
      Object.assign(DAILY_PLAN, plan);
      await Sim.load(scene);
      const s = Sim.scenes[scene];
      // the prime lens is as wide as the picture of the product studio, so nobody can come nearer with it
      const zoom = idea === 'close' || (idea === 'third' && Sim.isStudio({ scene }));
      const lens = limit === 'kit' ? 'kit' : scene === 'bloom' ? 's105' : zoom ? 'zoom28' : 'prime';
      const start = Sim.make({ scene, ...photo.cam, lens });
      const settings = [];
      for (const [T, N] of [-9, -8, 0, 9, 15, 18, 24, 27, 30, 33].flatMap(T => [3, 9, 18, 21, 24].map(N => [T, N]))) {
        for (const ec of [0, -4, 3, 8, -7]) {
          settings.push({
            mode: 'M',
            T,
            N,
            ec: limit === 'man' ? 0 : ec,
            auto: limit !== 'man',
            S: { 0: 0, '-4': 6, 3: 12, 8: 9, '-7': 3 }[ec],
            tripod: limit !== 'hand',
            nd: T < 0 && s.water && s.lamps === 0 ? 6 : 0,
            wb: idea === 'warm' ? 4 : 0,
            pan: idea === 'pan',
            pose: idea === 'look' ? s.moment[0] : 0
          });
        }
      }
      check(photo.id, start, photo.k, settings);
    }
    out.push(`${tried} goals tried with the frame everywhere`);
    return out;
  }, HINT);
  console.log(r.join('\n'));
}

/* The quiz, and the words that name a length. */
async function words(p) {
  const r = await p.evaluate(() => {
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
    /* A length in mm that somebody is told to use has to be on the dial, with the lens that is on the camera at that moment. */
    const lengths = (id, c, words) => {
      const all = reachKey(c) === 'mag' ? [c.f] : focalsFor(c);
      for (const [, f] of words.replace(/<[^>]+>/g, '').matchAll(/(?<![\d-])(\d+) mm/g)) {
        if (!all.includes(+f)) {
          out.push(`NOT OK ${id}: no ${f} mm on this lens, only ${all.join(', ')}. ${words}`);
        }
      }
    };
    for (const s in NEXT_TRIES) {
      for (const t of NEXT_TRIES[s]) {
        lengths(s, Sim.make({ scene: s, ...(/f\/2\.8 zoom/.test(t) ? { lens: 'zoom28' } : null) }), t);
      }
    }
    for (const b of BRIEFS) {
      if (!b.i || b.i === b.h) {
        out.push(`NOT OK ${b.id}: no first hint`);
      }
      lengths(b.id, Sim.make({ scene: b.s, ...b.cam }), `${b.i} ${b.h}`);
    }
    for (const j of JOB_PHOTOS) {
      lengths(j.id, Sim.make({ scene: j.s, ...j.cam }), `${j.d} ${j.h}`);
      if (!lessonLink(j.l)) {
        out.push(`NOT OK ${j.id}: no lesson ${j.l}`);
      }
    }
    for (const l of LESSONS) {
      for (const { w, text = '', o } of l.cards) {
        if (w === 'cam') {
          lengths(l.id, Sim.make({ scene: o.scene, ...o.cam }), text + ' ' + (o.goal ? `${o.goal.text} ${o.goal.fail}` : ''));
        }
      }
    }
    return out;
  });
  console.log(r.join('\n'));
}

const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number);
async function goals(p) {
  const given = { HINT, part, parts };
  const r = await p.evaluate(async ({ HINT, part, parts }) => {
    const out = [];
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const P = a => a[R(0, a.length - 1)];
    const KEYS = ['Brightness', 'Focus', 'Motion', 'Steadiness', 'Stars'];
    /* Any light that people can choose here. */
    const light = c => {
      if (Sim.scenes[c.scene].rig) {
        Object.assign(c, { lamp: R(-1, 7), soft: !!R(0, 1), card: !!R(0, 1) });
        if (Sim.isStudio(c)) {
          Object.assign(c, { lamp2: R(-1, 7), soft2: !!R(0, 1), pow2: R(-3, 0), film2: R(0, 3), back: R(0, 3), film: R(0, 3) });
        }
      }
      if (hoursOf(c.scene).length) {
        c.scene = P(hoursOf(c.scene))[0];
      }
    };
    const rnd = (c0, s, d, o) => {
      const c = Object.assign({}, c0);
      const g = o.groups;
      const tg = o.toggles || [];
      const has = k => g || tg.includes(k);
      if (g || o.light) {
        light(c);
      }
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
        c.ec = R(-9, 9);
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
          Object.assign(c, Math.random() < 0.5 ? { joined: true } : Sim.bracketed(c, P(Sim.drives[c.drive].steps)));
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
    const todo = [...BRIEFS, ...JOB_PHOTOS]
      .map(b => [b.id, b.s, b.cam, b.k, ['A', 'T', 'S', 'EC', 'WB'], { groups: true }, 1])
      .concat(
        LESSONS.flatMap(l =>
          l.cards
            .map((c, i) => c.w === 'cam' && c.o.goal && [l.id + '/' + i, c.o.scene, c.o.cam, c.o.goal.checks, c.o.dials, c.o])
            .filter(Boolean)
        )
      );
    todo.sort((a, b) => (a[1] < b[1] ? -1 : 1));
    const from = i => Math.round((todo.length * i) / parts);
    const mine = todo.slice(from(part - 1), from(part));
    const rare = [];
    for (const t of mine) {
      await Promise.all([t[1], ...hoursOf(t[1]).map(h => h[0])].map(id => Sim.load(id)));
      const n = run(...t);
      if (n < 100) {
        rare.push(t[0] + ' ' + n);
      }
    }
    out.push(`${mine.length} of ${todo.length} goals tried; rarest: ${rare.join(', ')}`);
    return out;
  }, given);
  console.log(r.join('\n'));
}
go({ n: 'quality' }, async p => {
  await p.waitForTimeout(800);
  if (process.argv[2] === 'empty') {
    await empty(p);
    return;
  }
  if (part === 1) {
    await words(p);
  }
  await goals(p);
}).catch(e => console.log('FAIL', e.message));
