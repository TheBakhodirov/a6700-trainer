// The simulator and the camera component. node engine.js [part]; parts: sim, meter, macro, drive, stars, ui, reset, cloud
import { go } from './lib.js';

const part = process.argv[2] || '';
let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 600));
};
const w = (p, t) => p.waitForTimeout(t || 250);
const studio = async (p, scene) => {
  await p.evaluate(() => (location.hash = 'studio'));
  await p.waitForSelector('.cam');
  await w(p, 900);
  if (scene) {
    await p.click(`.sc[data-s=${scene}]`);
    await w(p, 900);
  }
};
const foc = p =>
  p.evaluate(() => {
    const a = document.activeElement;
    return a.dataset.f || a.getAttribute('aria-label') || a.className || a.tagName;
  });
const P = {
  async sim(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      for (const k in Sim.scenes) {
        await Sim.load(k);
      }
      await Sim.load('cafe');
      const s = Sim.scenes.cafe.subs;
      const foc = c => {
        const x = Sim.look(Sim.make(Object.assign({ scene: 'cafe', mode: 'A', N: 3 }, c)));
        const l = x.rev.list.find(l => l.k === 'Focus');
        return [l.v, l.m, l.fix, x.rev.stars, +(x.b.defocus * 1080).toFixed(1)];
      };
      o.tap = {};
      for (const f of [24, 50, 70]) {
        for (const area of ['spot', 'zone']) {
          for (const k in s) {
            const c = { f, area, fx: s[k].x, fy: s[k].y, subj: k };
            o.tap[[k, f, area]] = [foc(c), f === 24 ? foc(Object.assign({}, c, { subj: null })) : 0, s[k].n];
          }
        }
      }
      o.wide = foc({ subj: 'cup' });
      o.blind = foc({ subj: 'cup', eye: false, area: 'wide', f: 24 });
      o.guess = foc({ eye: false });
      o.cross = foc({ subj: 'camera', area: 'spot', fx: s.flowers.x, fy: s.flowers.y });
      o.mf = ['cup', 'camera', 'flowers', 'candle'].map(k =>
        foc({ af: 'M', mf: Math.sqrt(Sim.scenes.cafe.zmin / s[k].z) })
          .slice(0, 2)
          .join()
      );
      o.mfNear = foc({ af: 'M', mf: 1, subj: 'camera' });
      o.mfFar = foc({ af: 'M', mf: 0 });
      o.mfCup = foc({ af: 'M', mf: 0, subj: 'cup' });
      let hit = 0;
      let n = 0;
      for (let a = 0; a < 6.28; a += 0.13) {
        for (const q of [0.01, 0.03, 0.05, 0.07, 0.09]) {
          n++;
          const l = foc({ area: 'spot', fx: s.flowers.x + Math.cos(a) * q, fy: s.flowers.y + Math.sin(a) * q * 0.9 });
          if (/flowers/.test(l[1]) && l[0] === 1) {
            hit++;
          }
        }
      }
      o.petals = [hit, n];
      o.saucer = foc({ area: 'spot', fx: 0.79, fy: 0.93 });
      o.coarse = [];
      for (const [scene, f, layer, lens = 'prime'] of [
        ['snow', 105, 'dog'],
        ['lounge', 85, 'dog'],
        ['living', 35, 'bg', 'zoom28'],
        ['fox', 200, 'gull'],
        ['bike', 135, 'cyclist'],
        ['lion', 105, 'lion'],
        ['ukulele', 135, 'set']
      ]) {
        const l = (await Sim.load(scene)).layers.find(l => l.n === layer);
        l.p.forEach((pose, i) => {
          if (tileFor(l, Sim.crop(Sim.make({ scene, f, lens })), i) === pose[0]) {
            o.coarse.push([scene, f, i]);
          }
        });
      }
      await Sim.load('fox');
      const fx = c => {
        const x = Sim.look(Sim.make(Object.assign({ scene: 'fox', mode: 'S', T: 30, f: 85, N: 3 }, c)));
        return x.rev.list
          .slice(1, 3)
          .map(l => l.m + ' ' + l.fix)
          .join(' | ');
      };
      o.fox = [fx({ af: 'S' }), fx({ af: 'C' }), fx({ af: 'S', area: 'spot', fx: 0.1, fy: 0.2 }), fx({ af: 'C', T: 12 })];
      // depth maps
      o.z = [];
      for (const id in Sim.scenes) {
        await Sim.load(id);
        const q = Sim.scenes[id];
        for (const u of [q.subj].concat(Object.values(q.subs || {}))) {
          let best = 9;
          for (let dx = -0.03; dx <= 0.03; dx += 0.005) {
            for (let dy = -0.04; dy <= 0.04; dy += 0.005) {
              best = Math.min(best, Math.abs(Sim.depthAt(id, u.x + dx, u.y + dy) - q.zmin / u.z));
            }
          }
          if (best > 0.012) {
            o.z.push([id, u.n, +best.toFixed(3)]);
          }
        }
      }
      // hand shake against the pocket calculator
      o.shake = [];
      for (const f of [16, 24, 30, 35, 50, 70, 85, 105, 135]) {
        for (const st of [0, 1]) {
          const need = (f * 1.5) / (st ? 8 : 1);
          const calc = Sim.shutters.filter(x => 1 / x.v >= need - 0.01)[0].s;
          const mine = Sim.shutters.find(
            t => Sim.look(Sim.make({ scene: 'fox', mode: 'M', auto: false, f, stab: !!st, T: t.i })).b.shake * 1080 < 1.6
          ).s;
          if (mine !== calc) {
            o.shake.push([f, st, calc, mine]);
          }
        }
      }
      // blinking values
      const bl = c => {
        const r = Sim.resolve(Sim.make(c));
        return r.blink + ':' + r.warn.split(':')[0];
      };
      o.blink = [
        bl({ scene: 'fox', mode: 'A', N: 3, auto: false, S: 20 }),
        bl({ scene: 'fox', mode: 'S', T: 36, auto: false, S: 0, lens: 'kit' }),
        bl({ scene: 'fox', mode: 'P', auto: false, S: 25, ec: -9 }),
        bl({ scene: 'cafe', mode: 'M', N: 21, T: 30 }),
        bl({ scene: 'fox', mode: 'M', N: 3, T: 0 }),
        bl({ scene: 'fox', mode: 'M', N: 9, T: 33 }),
        bl({ scene: 'cafe', mode: 'M', auto: false, N: 27, T: 36, S: 0 }),
        bl({ scene: 'cafe', mode: 'A', N: 9 })
      ];
      o.prime = {};
      for (const id in Sim.scenes) {
        o.prime[id] = focalsFor(Sim.make({ scene: id })).join();
      }
      o.zoom = focalsFor(Sim.make({ scene: 'cafe', lens: 'zoom28' })).join();
      o.odd = focalsFor(Sim.make({ scene: 'cafe', f: 60 })).join();
      o.unknown = Sim.make({ scene: 'nope', lens: 'x' }).scene;
      try {
        await Sim.load('nope');
        o.load = 'loaded';
      } catch (e) {
        o.load = 'error';
      }
      const g = Sim.look(Sim.make({ scene: 'portrait', mode: 'A', N: 3, area: 'spot', fx: 0.181, fy: 0.18 }));
      const h = Sim.look(g.c, true);
      o.goal = [g.b.defocus * 1080 < 3, h.b.defocus * 1080 < 3];
      const B = Sim.scenes.portrait.subs.lamp;
      const ex = c => {
        const x = Sim.look(Sim.make(Object.assign({ scene: 'portrait', mode: 'A', bias: 0, N: 9 }, c)));
        return [x.r.off, x.r.meter, x.rev.list[0].v].join();
      };
      o.ev = [ex({ subj: 'lamp', ec: -8 })];
      B.ev = 8;
      o.ev.push(ex({ subj: 'lamp', ec: -8 }), ex({ subj: 'lamp' }), ex({ ec: -8 }));
      delete B.ev;
      o.nolamp = {};
      for (const k of ['window', 'living']) {
        await Sim.load(k);
      }
      for (const k of ['window', 'living']) {
        o.nolamp[k] = Sim.look(Sim.make({ scene: k, mode: 'A', N: 24, tripod: true })).rev.list.some(l => l.k === 'Star rays');
      }
      await Sim.load('night');
      o.nolamp.night = !Sim.look(Sim.make({ scene: 'night', mode: 'A', N: 24, tripod: true })).rev.list.some(l => l.k === 'Star rays');
      await Sim.load('cafe');
      const star = c => {
        const x = Sim.look(Sim.make(Object.assign({ scene: 'night', mode: 'A', tripod: true, auto: false, S: 0 }, c)));
        return (x.rev.list.find(l => l.k === 'Star rays') || { m: '-' }).m.match(/\d+ rays|-/)[0];
      };
      await Sim.load('night');
      o.star = [star({ N: 15 }), star({ N: 24 }), star({ N: 24, lens: 'kit' })];
      return o;
    });
    const t = Object.entries(r.tap).filter(
      ([, [a, b, n]]) => a[0] !== 1 || !a[1].includes(n) || a[4] > 1 || (b && (b[0] !== 1 || !b[1].includes(n)))
    );
    ok('tapping cup, flowers, candle, camera: sharp and named, with and without subj', !t.length, t);
    ok(
      'advice for the wrong subject',
      /Recognition chose the old camera\. Place a Spot on the teacup/.test(r.wide[2]) &&
        /Turn on subject recognition/.test(r.guess[2]) &&
        !/Turn on/.test(r.blind[2]) &&
        /Put the focus point on the old camera/.test(r.cross[2]) &&
        /missed the old camera/.test(r.cross[1]),
      [r.wide, r.blind, r.guess, r.cross]
    );
    ok(
      'manual focus names what is sharp',
      ['teacup', 'old camera', 'flowers', 'candle'].every((n, i) => r.mf[i] === '1,Sharp on the ' + n + '.'),
      r.mf
    );
    ok(
      'manual focus advice',
      /too near.*longer/.test(r.mfNear[2]) && /too far.*shorter/.test(r.mfFar[2]) && /missed the teacup/.test(r.mfCup[1]),
      [r.mfNear, r.mfFar, r.mfCup]
    );
    ok('taps between the petals: ' + r.petals.join(' of '), r.petals[0] / r.petals[1] > 0.97, r.petals);
    ok('a tap on the saucer means the cup', /Sharp on the teacup/.test(r.saucer[1]), r.saucer);
    ok(
      'gull advice',
      /AF-S locked, then the gull moved/.test(r.fox[0]) &&
        /Sharp on the gull/.test(r.fox[1]) &&
        /Put the focus point on the gull/.test(r.fox[2]) &&
        /faster shutter: 1\/800 s/.test(r.fox[3]),
      r.fox
    );
    ok('a long lens gets the detailed picture of the subject', !r.coarse.length, r.coarse);
    ok('scene distances match the depth maps', !r.z.length, r.z);
    ok('hand shake agrees with the pocket calculator', !r.shake.length, r.shake);
    ok('blinking values', r.blink.join('|') === 'T:Too bright|N:Too dark|TN:Too bright|S:Too dark|S:Too bright|:|:|:', r.blink);
    ok('star rays only where there are lamps', !r.nolamp.window && !r.nolamp.pet && !r.nolamp.night, r.nolamp);
    ok(
      'prime lengths',
      r.prime.cafe === '24,30,35,50,85' &&
        r.prime.portrait === '35,50,85,105,135' &&
        r.prime.fox === '50,85,105,135' &&
        /28.*40.*70/.test(r.zoom) &&
        r.odd.includes('60'),
      [r.prime, r.zoom, r.odd]
    );
    ok('unknown scene', r.unknown === 'portrait' && r.load === 'error', [r.unknown, r.load]);
    ok('a goal judges the main subject, a free photo the tapped thing', r.goal.join() === 'true,false', r.goal);
    ok('a brighter thing (ev) is judged on its own light', r.ev.join('|') === '-8,-8,0|0,-8,1|8,0,0|-8,-8,0', r.ev);
    ok('star rays', r.star.join() === '-,18 rays,14 rays', r.star);
    // Whatever is outside the photo: no comment, no goal and no burst may call it sharp. `quality empty` asks the same of every brief and photo of the day.
    const empty = await p.evaluate(async () => {
      const bad = [];
      let n = 0;
      const FOCUS = [
        { af: 'S' },
        { af: 'C' },
        { af: 'S', area: 'spot' },
        ...Array.from({ length: 21 }, (_, i) => ({ af: 'M', mf: i / 20 })) // by hand it can be at the right distance all the same
      ];
      const LENGTHS = [0.3, 0.6, 1];
      for (const scene of Object.keys(Sim.scenes).filter(k => inStudio(Sim.scenes[k]))) {
        await Sim.load(scene);
        const s = Sim.scenes[scene];
        for (const subj of [null, 'main', ...Object.keys(s.subs || {})]) {
          for (const at of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]) {
            const c = Sim.make({ scene, subj, mode: 'A', N: 9, tripod: true, cx: Math.floor(at) / 4, cy: at % 1 ? 1 : 0 });
            const dial = reachFor(c);
            for (const part of LENGTHS) {
              c[reachKey(c)] = dial[Math.round((dial.length - 1) * part)];
              for (const focus of FOCUS) {
                const cfg = Object.assign({}, c, focus);
                const x = Sim.look(cfg);
                const u = x.sub;
                const far = 0.13 * Sim.crop(cfg).z; // no named thing is larger
                const [left, top] = Sim.toView(cfg, u.x, u.y);
                if (
                  u.points ||
                  (left > -far && left < 1 + far && top > -1.5 * far && top < 1 + 1.5 * far) ||
                  (s.place && u.n === s.subj.n)
                ) {
                  continue; // it may be there, at least a part of it
                }
                n++;
                const said = [reviewWords(x), x.rev.list.map(l => l.m)].flat().join(' ');
                const frame = () => ({ x, ok: null, ticks: null, step: null, pic: document.createElement('canvas') });
                const burst = chooser([frame(), frame()], { show() {}, keep() {}, drop() {} }).textContent;
                if (
                  x.here ||
                  GOALS.sharp(x) ||
                  GOALS.at(subj || 'main')(x) ||
                  /sharp on |(is|are) sharp( and|\.)|melts/i.test(said) ||
                  !/in none of them/.test(burst) ||
                  /sharp/i.test(burst)
                ) {
                  bad.push([scene, u.n, cfg.f, cfg.cx, cfg.cy, focus, said, burst]);
                }
              }
            }
          }
        }
      }
      return { bad: bad.slice(0, 3), count: bad.length, n };
    });
    ok(`nothing is sharp in a photo that does not show it: ${empty.n} photos`, !empty.count && empty.n > 5000, empty);
  },
  async meter(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
      const text = x => JSON.stringify([x.r, x.b, x.rev]);
      // Multi: the bias of the scene and nothing else, before a scene is loaded and after. blind: under the stars the meter stops, and `stars` checks that it does so nowhere else
      o.multi = [];
      o.known = ['before'].concat(Object.keys(Sim.scenes));
      for (const id of o.known) {
        if (id !== 'before') {
          await Sim.load(id);
        }
        for (let i = 0; i < 200; i++) {
          const scene = id === 'before' ? o.known[R(1, o.known.length - 1)] : id;
          const s = Sim.scenes[scene];
          const c = {
            scene,
            mode: 'PASM'[R(0, 3)],
            N: R(3, 27),
            T: R(-15, 36),
            S: R(0, 25),
            auto: R(0, 1) > 0,
            ec: R(-9, 9),
            f: R(s.f0, s.fmax),
            area: 'spot'
          };
          c.fx = Math.random();
          c.fy = Math.random();
          if (R(0, 5) === 0) {
            c.bias = R(-6, 6);
          }
          const x = Sim.look(Sim.make(c));
          const same = [{ meter: 'multi' }, { meter: 'nonsense' }, { meter: 7 }].every(
            m => text(Sim.look(Sim.make(Object.assign({}, c, m)))) === text(x)
          );
          if (
            !same ||
            x.r.read !== null ||
            Math.abs(x.r.meter - x.r.off + (x.sub.ev || 0) - (c.bias === undefined ? s.bias : c.bias) - x.r.blind) > 1e-6
          ) {
            o.multi.push(c);
          }
        }
      }
      // what the modes make of the window
      await Sim.load('window');
      const look = c => Sim.look(Sim.make(Object.assign({ scene: 'window', mode: 'A', N: 12, subj: 'plant' }, c)));
      const pot = { meter: 'spot', area: 'spot', fx: 0.68, fy: 0.72 };
      const garden = Object.assign({}, pot, { fx: 0.3, fy: 0.45 });
      const light = c => look(c).rev.list[0];
      o.off = Object.fromEntries(Object.keys(Sim.meters).map(meter => [meter, look({ meter }).r.off]));
      o.pot = look(pot).r.off;
      o.leaf = look(Object.assign({}, pot, { fx: 0.565, fy: 0.27 })).r.off;
      o.garden = look(garden).r.off;
      // on a phone a finger misses the middle of the lantern
      await Sim.load('night');
      o.finger = [];
      const lantern = Sim.scenes.night.subj;
      for (let a = 0; a < 8; a++) {
        const c = { scene: 'night', mode: 'A', N: 6, f: Sim.scenes.night.fmax, meter: 'spot', area: 'spot', subj: 'main' };
        const [x, y] = Sim.toPicture(Sim.make(c), 0, 0);
        const [x1, y1] = Sim.toPicture(Sim.make(c), 0.02 * Math.cos((a * Math.PI) / 4), 0.03 * Math.sin((a * Math.PI) / 4)); // 8 px on a phone
        const r = Sim.look(Sim.make(Object.assign(c, { fx: lantern.x + x1 - x, fy: lantern.y + y1 - y }))).r;
        if (Math.abs(r.off) > 2) {
          o.finger.push([a, r.off]);
        }
      }
      await Sim.load('window');
      // on Wide and Zone the circle stays in the middle
      o.middle = ['wide', 'zone'].map(area => look(Object.assign({}, pot, { area })).r.off === o.off.spot);
      o.said = {
        window: light({ meter: 'spot' }),
        garden: light(garden),
        pot: light(pot),
        highlight: light({ meter: 'highlight' }),
        up: light({ meter: 'multi' }),
        noSpot: light(Object.assign({}, pot, { ec: 9 }))
      };
      // the frame decides: only the table and the pot, then only the window
      const near = m => look({ meter: m, f: 105, lens: 'zoom28', cx: 0.66, cy: 0.78 }).r.off;
      const far = m => look({ meter: m, f: 105, lens: 'zoom28', cx: 0.3, cy: 0.3 }).r.off;
      o.frame = ['center', 'average', 'highlight', 'spot'].map(m => [m, near(m), far(m)]);
      // the meter in M, automatic ISO and compensation agree with it
      const m = look(Object.assign({ mode: 'M', auto: false, T: 21, S: 0 }, garden));
      const m0 = look({ mode: 'M', auto: false, T: 21, S: 0 });
      o.manual = [m.r.off === m0.r.off, m.r.meter - m0.r.meter, m.r.read - m0.r.multi, m.rev.list[0].m === m0.rev.list[0].m];
      o.iso = [
        look(Object.assign({ mode: 'M', auto: true, T: 30 }, pot)).r,
        look(Object.assign({ mode: 'M', auto: true, T: 30, ec: 3 }, pot)).r
      ].map(x => [x.S, x.meter]);
      o.comp = look(Object.assign({}, pot, { ec: 2 })).r.off - o.pot;
      const seen = c => {
        const cv = document.createElement('canvas');
        cv.width = 300;
        cv.height = 200;
        Sim.draw(cv, Sim.make(Object.assign({ scene: 'window', mode: 'A', N: 12 }, c)), { shot: true, clean: true });
        return Sim.histogram(cv);
      };
      o.histogram = [seen(garden), seen({}), seen(pot)].map(h => h.mean);
      o.white = [seen({ meter: 'highlight' }).hi, seen({}).hi];
      // Spot makes black things grey
      await Sim.load('cafe');
      const black = Sim.look(Sim.make({ scene: 'cafe', mode: 'A', N: 9, meter: 'spot', area: 'spot', fx: 0.4, fy: 0.605 }));
      o.black = [black.r.off, black.rev.list[0].m, black.rev.list[0].fix];
      // no mode is far from Multi without a reason (in the product studio most of the frame is dark), and Highlight never makes a photo brighter
      o.wild = [];
      for (const id in Sim.scenes) {
        await Sim.load(id);
        for (const meter of ['center', 'average', 'highlight']) {
          const { read, multi } = Sim.resolve(Sim.make({ scene: id, meter }));
          if (
            !Number.isInteger(read) ||
            (meter === 'highlight' ? read < multi : Math.abs(read - multi) > (Sim.isStudio({ scene: id }) ? 9 : 6))
          ) {
            o.wild.push([id, meter, read, multi]);
          }
        }
      }
      // a photo keeps its reading, also before its scene is there, and also when the scene has made room for others
      const shot = Object.assign({ scene: 'window', mode: 'A', N: 12, subj: 'plant' }, garden, { read: look(garden).r.read });
      o.kept = [look(garden).r.off === o.garden, Sim.look(Sim.make(shot)).r.off === o.garden, Sim.isLoaded('window')];
      o.clean = [{}, { meter: 'spot' }, { meter: 'x', read: 3 }].map(c => {
        const q = cleanPhoto({ c: Object.assign({ scene: 'window' }, c), i: 'data:image/' }).c;
        return [q.meter, q.read];
      });
      const t0 = performance.now();
      for (let i = 0; i < 300; i++) {
        look({ meter: 'average', f: 50, lens: 'zoom28', cx: Math.random(), cy: 0.5 });
      }
      o.ms = (performance.now() - t0) / 300;
      return o;
    });
    ok('Multi is as before in every scene, and unknown modes are Multi', !r.multi.length, r.multi);
    ok('Spot on the window makes the room dark', r.off.spot <= -9 && r.garden <= -9 && r.off.multi === -5, r.off);
    ok('Spot on the plant saves it', Math.abs(r.pot) <= 2 && Math.abs(r.leaf) <= 2, [r.pot, r.leaf]);
    ok('a tap beside the middle of the lantern is good enough', !r.finger.length, r.finger);
    ok('with Wide and Zone the circle stays in the middle', r.middle.every(Boolean), r.middle);
    ok('Highlight keeps the curtains', r.off.highlight < -8 && r.white[0] < 0.02 && r.white[1] > 0.2, [r.off, r.white]);
    ok('Center and the average count the window, too', r.off.center < -6 && r.off.average < -6, r.off);
    ok(
      'Spot makes black things grey',
      r.black[0] > 6 && /old camera is darker than that/.test(r.black[1]) && /down/.test(r.black[2]),
      r.black
    );
    ok(
      'the frame decides',
      r.frame.every(([, a, b]) => a - b >= 6),
      r.frame
    );
    ok('no mode is wild without a reason', !r.wild.length, r.wild);
    ok('M: only the scale changes', r.manual[0] && r.manual[1] === r.manual[2] && r.manual[1] > 5 && r.manual[3], r.manual);
    ok(
      'automatic ISO and compensation follow it',
      r.iso[0][1] === 0 && r.iso[1][1] === 3 && r.iso[1][0] - r.iso[0][0] === 3 && r.comp === 2,
      [r.iso, r.comp]
    );
    ok('the histogram shows it', r.histogram[0] + 30 < r.histogram[1] && r.histogram[1] + 15 < r.histogram[2], r.histogram);
    ok(
      'the comment names what the mode did, and only then',
      /Spot metering read something bright, not the plant\./.test(r.said.window.m) &&
        /Put the spot on the plant/.test(r.said.window.fix) &&
        /read the garden, not the plant/.test(r.said.garden.m) &&
        /looks right\. Spot metering read the plant/.test(r.said.pot.m) &&
        /Highlight metering looked after/.test(r.said.highlight.m) &&
        !/etering/.test(r.said.up.m + r.said.up.fix + r.said.noSpot.m),
      r.said
    );
    ok('a photo keeps its reading', r.kept.join() === 'true,true,false', r.kept);
    ok(
      'old photos stay as they are, a mode that does not exist becomes Multi',
      JSON.stringify(r.clean) === '[[null,null],["spot",null],["multi",null]]',
      r.clean
    );
    ok(`measuring is quick: ${r.ms.toFixed(2)} ms`, r.ms < 6, r.ms);
    // in the Studio
    await studio(p, 'window');
    const vf = p.locator('.stu .vf canvas.v');
    const see = () =>
      p.evaluate(() =>
        ['.mm', '.mc']
          .map(q => !document.querySelector('.stu .osd ' + q).hidden)
          .concat(document.querySelector('.stu .osd .mm').getAttribute('aria-label'))
      );
    ok('Multi has no symbol', (await see()).slice(0, 2).join() === 'false,false', await see());
    await p.selectOption('.ctl [data-f="metering"]', { label: 'Spot' });
    await w(p);
    const at = () => p.$eval('.stu .osd .mc', e => [parseFloat(e.style.left), parseFloat(e.style.top)]);
    ok(
      'Spot shows its symbol and its circle in the middle',
      (await see()).join() === 'true,true,Metering: Spot' && (await at()).join() === '50,50',
      [await see(), await at()]
    );
    const b = await vf.boundingBox();
    await p.mouse.click(b.x + b.width * 0.68, b.y + b.height * 0.72);
    await w(p);
    ok('the circle follows a tap', Math.abs((await at())[0] - 68) < 1 && Math.abs((await at())[1] - 72) < 1, await at());
    await p.click('.stu .shut');
    await w(p, 1200);
    const s = await p.evaluate(() => [photoRoll[0].c.meter, photoRoll[0].c.read, document.querySelector('.stu .note').textContent]);
    ok(
      'the photo remembers the mode, and the comment knows it',
      s[0] === 'spot' && Math.abs(s[1]) < 4 && /Spot metering read the plant/.test(s[2]),
      s
    );
    await p.selectOption('.ctl [data-f="metering"]', { label: 'Multi' });
    await w(p);
    ok('back in Multi both are gone', (await see()).slice(0, 2).join() === 'false,false', await see());
    await p.click('.alb .roll button');
    await w(p);
    await p.click('dialog.view .use');
    await w(p, 900);
    ok(
      '“Use these settings” brings the mode back, without the old reading',
      (await see())[0] && (await p.inputValue('.ctl [data-f="metering"]')) === 'spot',
      await see()
    );
  },
  async macro(p) {
    const r = await p.evaluate(async () => {
      await Sim.load('bloom');
      await Sim.load('close');
      const o = {};
      const S0 = Sim.scenes.bloom;
      const make = c => Sim.make(Object.assign({ scene: 'bloom', mode: 'M', N: 9, T: 27, af: 'C' }, c));
      const look = c => Sim.look(make(c));
      // how much of the sensor a millimetre beside the subject takes: 23.3 mm at life size
      o.frame = [1 / 5, 1 / 2, 1].map(mag => +(S0.f0 && (Sim.crop(make({ mag })).z * S0.macro) / mag).toFixed(3));
      // at the edges of the sharp zone 2Nc(m+1)/m² a point is a disc of c = 0.02 mm
      o.disc = [];
      for (const mag of [1 / 3, 1 / 2, 1]) {
        for (const N of [9, 21]) {
          const x = look({ mag, N });
          const f = Math.pow(2, N / 6);
          const half = (f * 0.02 * (mag + 1)) / mag ** 2 / 1000;
          const z = S0.subj.z;
          o.disc.push(+(Math.abs(S0.zmin / z - S0.zmin / (z + half)) * x.b.k * 23.3).toFixed(4));
        }
      }
      o.limits = ['s105', 'kit', 'prime', 'zoom28', 't18300'].map(lens => +Sim.sizeOf(make({ lens, mag: 1 })).toFixed(3));
      o.real = Object.keys(Sim.realLenses).every(id => Math.abs(Sim.sizeOf(make({ lens: id, mag: 1 })) - Sim.closestOf(id).mag) < 1e-9);
      o.start = [make({}).lens, make({ scene: 'cafe' }).lens, look({}).c.f];
      o.way = [1 / 10, 1 / 5, 1 / 2, 1].map(m => Sim.distanceFor('s105', m));
      const wide = look({ mag: 1 });
      const small = look({ mag: 1, N: 24 });
      const back = look({ mag: 1 / 3, N: 21 });
      o.depth = [wide, small, back].map(x => [x.at('eye'), x.at('wing')].map(v => +v.toFixed(1)));
      const shake = (mag, stab) => look({ mag, stab, T: 20 }).b.shake;
      o.shake = [shake(1, true) / shake(0.1, true), shake(1, false) / shake(0.1, false), shake(1, false) / shake(1, true)];
      o.wind = [18, 24, 27].map(T => +(look({ mag: 1, T }).b.motion * 1080).toFixed(1));
      o.windSize = look({ mag: 1 }).b.motion / look({ mag: 0.5 }).b.motion;
      o.iso = [0.1, 0.5, 1].map(mag => look({ mag, T: 27, N: 18 }).r.S);
      o.single = look({ mag: 1, af: 'S' }).b.defocus * 1080 > 3 && look({ mag: 1 }).b.defocus * 1080 < 0.5;
      const swayed = make({ mag: 1, mx: 0.01, area: 'spot' });
      swayed.fx = S0.subs.flower.x + 0.01;
      swayed.fy = S0.subs.flower.y;
      o.sways = Sim.look(swayed).at('flower') < 3;
      o.lab = [0.1, 0.5, 1].map(mag => {
        const x = Sim.look(Sim.make({ scene: 'close', lens: 's105', f: 105, mag, mode: 'M', N: 9, T: 21, S: 0, auto: false }));
        return [Sim.crop(x.c).z, x.b.k, x.r.off, x.b.shake * 1080].map(v => +v.toFixed(3));
      });
      return o;
    });
    const near = (a, b, e) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= e);
    ok('close up: the size on the sensor frames the photo', near(r.frame, [1, 1, 1], 0.01), r.frame);
    ok('close up: the sharp zone is as deep as the formula says', near(r.disc, Array(6).fill(0.02), 0.001), r.disc);
    ok(
      'close up: 1:1 with the macro lens, other lenses end where their makers say',
      near(r.limits, [1, 0.215, 0.14, 0.2, 0.5], 0.001) && r.real,
      r
    );
    ok('close up: the scene brings its macro lens, the others keep the prime', r.start.join() === 's105,prime,105', r.start);
    ok(
      'close up: nearer means larger, 29.5 cm at 1:1',
      Math.abs(r.way[3] - 0.295) < 1e-9 && r.way.every((v, i) => !i || v < r.way[i - 1]),
      r.way
    );
    ok(
      'close up: f/2.8 holds the eye only, a small opening and a step back hold the wing',
      r.depth[0][0] < 3 && r.depth[0][1] > 15 && r.depth[1][1] < r.depth[0][1] / 4 && r.depth[2][1] < 3,
      r.depth
    );
    ok(
      'close up: hands shake more, and SteadyShot helps less',
      r.shake[0] > 3 && r.shake[1] > 3 && r.shake[1] < 3.5 && r.shake[2] < 8,
      r.shake
    );
    ok(
      'close up: the wind needs 1/500 at life size',
      r.wind[0] > 5 && r.wind[1] > 5 && r.wind[2] < 5 && Math.abs(r.windSize - 2) < 0.01,
      r
    );
    ok('close up: life size costs two stops of light', r.iso[2] - r.iso[0] === 5 && r.iso[1] > r.iso[0], r.iso);
    ok('close up: the flower sways away from AF-S, and a Spot goes along with it', r.single && r.sways, r);
    ok(
      'the Lens Lab counts close-ups as before',
      JSON.stringify(r.lab) === '[[1,0.082,-3,0.254],[4.505,1.504,-3,0.254],[9.009,4.512,-3,0.254]]',
      r.lab
    );
    await studio(p, 'bloom');
    const dial = () => p.evaluate(() => [...document.querySelectorAll('.vals button')].map(b => b.textContent).join(' | '));
    const first = await dial();
    ok('the Studio shows a distance instead of a zoom', /Distance/.test(first) && !/Zoom/.test(first), first);
    await studio(p, 'cafe');
    const other = await dial();
    ok('and the zoom again in the next scene, with the lens from before', /Zoom/.test(other) && !/105 mm/.test(other), other);
  },
  async drive(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
      const text = x => JSON.stringify([x.r, x.b, x.rev]);
      // the drive mode alone changes no photo, and neither does Tracking that has not begun: it is a Spot
      o.same = [];
      const scenes = Object.keys(Sim.scenes).filter(id => !Sim.scenes[id].lab);
      for (const scene of scenes) {
        await Sim.load(scene);
        for (let i = 0; i < 120; i++) {
          const s = Sim.scenes[scene];
          const c = { scene, mode: 'PASM'[R(0, 3)], N: R(3, 27), T: R(-15, 36), S: R(0, 25), f: R(s.f0, s.fmax), af: 'SC'[R(0, 1)] };
          Object.assign(c, { area: ['spot', 'zone', 'wide'][R(0, 2)], fx: Math.random(), fy: Math.random(), eye: R(0, 1) > 0 });
          const x = text(Sim.look(Sim.make(c)));
          const as = m => text(Sim.look(Sim.make(Object.assign({}, c, m)))) === x;
          if (!['hi', 'lo', 'bracket1', 'nonsense', 7].every(drive => as({ drive }))) {
            o.same.push(c);
          }
          const plain = m => JSON.stringify([m.r, m.b, m.rev.stars]);
          if (c.area === 'spot' && plain(Sim.look(Sim.make(c))) !== plain(Sim.look(Sim.make(Object.assign({}, c, { area: 'track' }))))) {
            o.same.push([c, 'track']);
          }
        }
      }
      // a burst: eight moments of a scene that lives
      const burst = (cam, from) => {
        const step = liveStep();
        const c = Sim.make(cam);
        step(c, 100);
        for (let t = 0; t < from; t += 0.05) {
          step(c, 100 + t);
        }
        const first = [c.mx, c.my, c.ms, c.pose];
        const out = [];
        for (let i = 0; i < 8; i++) {
          const at = i / Sim.drives.hi.rate;
          if (i) {
            step(c, 100 + from + at - 0.06);
            step(c, 100 + from + at);
          }
          const k = Object.assign({}, c);
          if (i && c.af === 'S') {
            k.locked = [...first, at];
          }
          const x = Sim.look(k);
          out.push([[k.mx, k.my, k.ms, k.pose].map(v => +v.toFixed(3)).join(), x.b.defocus * 1080]);
        }
        return out;
      };
      // some look at us or walk only now and then, so the hand at the button gets a few tries
      const most = (cam, value) => Math.max(...[...Array(24).keys()].map(i => value(burst(cam, i * 0.6))));
      const kinds = l => new Set(l.map(q => q[0])).size;
      o.moments = Object.fromEntries(
        ['fox', 'snow', 'bike', 'portrait'].map(scene => [scene, most({ scene, mode: 'S', T: 30, af: 'C', f: 35 }, kinds)])
      );
      const gull = { scene: 'fox', f: 50, mode: 'A', N: 3, area: 'wide', eye: true };
      const bike = { scene: 'bike', f: 35, mode: 'A', N: 6, area: 'wide', eye: true };
      const grows = l => (l.some(q => q[1] > 90) ? 0 : l[7][1] - l[0][1]); // gone is not soft
      const softest = l => (l.some(q => q[1] > 90) ? 0 : Math.max(...l.map(q => q[1])));
      o.softer = {
        S: most(Object.assign({ af: 'S' }, gull), grows),
        C: most(Object.assign({ af: 'C' }, gull), softest),
        bikeS: most(Object.assign({ af: 'S' }, bike), grows),
        bikeC: most(Object.assign({ af: 'C' }, bike), softest)
      };
      // a bracket: one EV apart, whoever sets the exposure
      o.bracket = ['A', 'S', 'P', 'M', 'auto'].map(m => {
        const c = Sim.make({ scene: 'window', mode: m === 'auto' ? 'M' : m, auto: m === 'auto', N: 12, T: m === 'auto' ? 33 : 21, S: 6 });
        return [m].concat([-3, 0, 3].map(k => Sim.look(Sim.bracketed(c, k)).r).map(q => [q.off, q.fN, q.fT, q.fS]));
      });
      // Tracking on the cyclist, frame by frame
      const walk = (cam, begin, beside = 0) => {
        const step = liveStep();
        const c = Sim.make(Object.assign({ scene: 'bike', af: 'C', area: 'track', N: 3, mode: 'A' }, cam));
        const seen = { on: 0, off: 0, soft: 0, lost: 0, back: 0 };
        for (let t = 0; t < 30; t += 0.05) {
          step(c, 100 + t);
          const m = Sim.mainSubject(c);
          if (!c.track && t > begin) {
            Sim.startTracking(c, m.x + beside * c.ms, m.y + 0.1 * Math.sign(-beside) * c.ms);
          }
          if (Sim.watchTracking(c)) {
            seen.lost++;
          }
          if (Sim.isTracking(c)) {
            const f = Sim.focus(c);
            const x = Sim.look(c);
            seen.on++;
            if (x.seen('main')) {
              // the head leaves first, and then the frame stays on the back
              seen.off = Math.max(seen.off, Math.hypot(f.x - m.x, f.y - m.y));
              seen.soft = Math.max(seen.soft, x.at('main'));
            }
            seen.back += seen.lost;
          }
        }
        return seen;
      };
      await Sim.load('bike');
      o.eye = walk({ f: 18, eye: true }, 4.7);
      o.head = walk({ f: 18, eye: false }, 4.7);
      o.beside = [18, 24, 50].map(f => walk({ f, eye: true }, 1, -0.05).lost);
      const cam = m => Sim.make(Object.assign({ scene: 'bike', af: 'C', area: 'track', f: 35 }, m));
      const car = cam({ cx: 0.58, cy: 0.55 });
      o.car = [Sim.startTracking(car, 0.58, 0.55), car.track, Sim.look(car).sub.n];
      car.cx = 0.4;
      o.car.push(Sim.watchTracking(car), Sim.isTracking(car));
      car.cx = 0.3;
      o.car.push(Sim.watchTracking(car), car.track, Sim.watchTracking(car));
      car.cx = 0.58;
      o.car.push(Sim.isTracking(car));
      const still = cam({ af: 'S' });
      Sim.startTracking(still, 0.338, 0.503);
      const nothing = cam({});
      o.not = [Sim.isTracking(still), Sim.startTracking(nothing, 0.45, 0.1), nothing.track];
      // photos from storage or from a backup
      const clean = c => cleanPhoto({ c: Object.assign({ scene: 'bike' }, c), i: 'data:image/x' }).c;
      o.clean = [
        clean({}),
        clean({ drive: 'hi', track: 'car', area: 'track', locked: [0, 0, 1, 0, 0.5] }),
        clean({ drive: 'x', track: 'main', locked: [1, 'a'] }),
        clean({ track: 'toString', drive: { a: 1 } })
      ];
      return o;
    });
    ok('drive mode and waiting Tracking change no photo', !r.same.length, r.same.slice(0, 2));
    ok('the photos of a burst differ', Object.values(r.moments).every(n => n > 1) && r.moments.bike === 8, r.moments);
    ok('with AF-S who comes nearer gets softer from photo to photo', r.softer.S > 2 && r.softer.bikeS > 0.5, r.softer);
    ok('with AF-C they stay sharp', r.softer.C < 1.5 && r.softer.bikeC < 1.5, r.softer);
    ok(
      'a bracket is one EV darker, normal, one EV brighter',
      r.bracket.every(b => b[1][0] - b[2][0] === -3 && b[3][0] - b[2][0] === 3),
      r.bracket
    );
    const changes = b => ['fN', 'fT', 'fS'].filter((k, i) => new Set(b.slice(1).map(q => q[i + 1])).size > 1).join();
    // joined photos: right is what lies between the darkest and the brightest, and the picture shows it
    const j = await p.evaluate(async () => {
      await Sim.load('bedroom');
      const cv = document.createElement('canvas');
      cv.width = 300;
      cv.height = 200;
      const white = m => {
        const c = Sim.make({ scene: 'bedroom', f: 10, mode: 'A', N: 18, S: 0, auto: false, tripod: true, ...m });
        Sim.draw(cv, c, { w: 300, shot: true });
        const x = Sim.look(c, true);
        const at = (u, v) =>
          Array.from(cv.getContext('2d').getImageData(u * 300 - 8, v * 200 - 8, 16, 16).data).filter((_, i) => i % 4 < 3);
        const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
        return [x.light('main'), x.light('view'), Math.round(mean(at(0.12, 0.58))), Math.round(mean(at(0.8, 0.3))), x.b.shake];
      };
      return {
        one: white({}),
        five: white({ drive: 'bracket5', joined: true }),
        three: white({ drive: 'bracket2', joined: true }),
        plain: Sim.make({ scene: 'bedroom', drive: 'single', joined: true }).joined,
        // the middle photo is quick enough for the butterfly, but the slowest of the five is not
        slow: Sim.look(
          Sim.make({ scene: 'bloom', lens: 's105', mode: 'A', N: 15, S: 15, auto: false, mag: 1, af: 'C', drive: 'bracket5', joined: true })
        ).r.T,
        hand: [{}, { drive: 'bracket5', joined: true }].map(m => white({ tripod: false, ...m })[4])
      };
    });
    ok('one photo loses the view', j.one[0] < 3 && j.one[1] > 6 && j.one[2] > 245, j);
    ok('five joined hold room and view', !j.five[0] && !j.five[1] && j.five[2] < 235 && j.five[3] > 90, j);
    ok('three around the room do not reach the view', j.three[1] > 2, j);
    ok('a single photo cannot be joined', j.plain === false, j);
    ok('joined photos are only as fast as the slowest of them', j.slow < 27, j.slow);
    ok('joined photos shake as much as the longest of them', j.hand[1] > j.hand[0] * 10, j);
    ok('it changes what the camera changes', r.bracket.map(changes).join(' ') === 'fT fN fN,fT fT fS', r.bracket.map(changes));
    ok('Tracking stays on the eye', r.eye.on > 60 && r.eye.off < 0.01 && r.eye.soft < 1, r.eye);
    ok('Tracking without recognition stays on the cyclist', r.head.on > 60 && r.head.off < 0.12, r.head);
    ok('who leaves the frame is lost for good', r.eye.lost === 1 && !r.eye.back && r.head.lost === 1 && !r.head.back, [r.eye, r.head]);
    ok('also after a tap at the edge of the back', r.beside.join() === '1,1,1', r.beside);
    ok(
      'it follows a thing while the frame moves, and loses it at the edge',
      r.car.join() === 'true,car,the parked car,false,true,true,lost,false,false',
      r.car
    );
    ok('not with AF-S, and not on the empty street', r.not.join() === 'false,false,', r.not);
    ok(
      'photos from outside: only what exists',
      JSON.stringify(r.clean) ===
        '[{"scene":"bike"},{"scene":"bike","drive":"hi","track":"car","area":"track","locked":[0,0,1,0,0.5]},{"scene":"bike","drive":"single","track":null,"locked":null},{"scene":"bike","track":null,"drive":"single"}]',
      r.clean
    );
  },
  async stars(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const at = c =>
        Sim.look(
          Sim.make(Object.assign({ scene: 'stars', mode: 'M', auto: false, N: 3, T: -12, S: 15, tripod: true, af: 'M', mf: 0, f: 16 }, c))
        );
      const said = (x, k) => x.rev.list.find(l => l.k === k) || {};
      await Sim.load('stars');
      const good = at();
      o.good = [good.r.off, good.rev.stars, said(good, 'Stars').v];
      o.auto = ['P', 'A', 'S'].map(mode => at({ mode, auto: true }).r.off).concat(at({ auto: true }).r.off);
      o.meters = Object.keys(Sim.meters).map(meter => at({ mode: 'A', meter }).r.off);
      o.advice = said(at({ mode: 'A', auto: true }), 'Brightness').fix;
      o.lost = ['S', 'C'].flatMap(af => ['wide', 'zone', 'spot'].map(area => at({ af, area, fx: 0.45, fy: 0.83 }).b.fo.lost));
      o.lostSays = said(at({ af: 'S' }), 'Focus');
      o.near = said(at({ mf: 0.8, subj: 'main' }), 'Focus').v;
      o.hand = said(at({ tripod: false }), 'Steadiness').v;
      // the longest time that keeps the stars as points, compared with 500 ÷ (1.5 × f)
      o.rule = [10, 12, 16, 20, 24, 28, 35].map(f => {
        let T = 0;
        while (T > -15 && at({ f, T: T - 1 }).b.trail * 1080 < 1.2) {
          T--;
        }
        return +(at({ f, T }).r.Tv / Math.min(32, 500 / 1.5 / f)).toFixed(2);
      });
      o.length = [
        at({ T: -15 }).b.trail / at({ T: -12 }).b.trail,
        at({ f: 32 }).b.trail / good.b.trail,
        at({ tripod: false }).b.trail / good.b.trail
      ];
      o.trailSays = said(at({ f: 35, T: -15, S: 12 }), 'Stars');
      const cv = document.createElement('canvas');
      cv.width = 540;
      cv.height = 360;
      const g = cv.getContext('2d', { willReadFrequently: true });
      const shot = (c, options) => {
        Sim.draw(cv, at(c).c, Object.assign({ q: 'full' }, options));
        return g.getImageData(0, 0, 540, 360).data;
      };
      // how much two pictures differ inside a part of the view
      const differ = (a, b, [x0, y0, x1, y1]) => {
        let sum = 0;
        for (let y = Math.round(y0 * 360); y < y1 * 360; y++) {
          for (let x = Math.round(x0 * 540); x < x1 * 540; x++) {
            sum += Math.abs(a[(y * 540 + x) * 4] - b[(y * 540 + x) * 4]);
          }
        }
        return sum / ((x1 - x0) * 540 * (y1 - y0) * 360);
      };
      const s = Sim.scenes.stars;
      const sky = s.sky;
      const without = c => {
        s.sky = null;
        const d = shot(c);
        s.sky = sky;
        return d;
      };
      const long = { T: -15, S: 12, f: 10 };
      o.land = differ(shot(long), without(long), [0.3, 0.88, 0.6, 1]);
      o.sky = differ(shot(long), without(long), [0.1, 0.1, 0.6, 0.6]);
      // with the pole put behind the bright star, that star stands still and the others go around it
      const tele = { T: -15, S: 12, f: 35, cx: s.subj.x, cy: s.subj.y };
      const still = without(tele);
      const d = [(s.subj.x - 0.5) * 2.33, ((0.5 - s.subj.y) * 2.33) / 1.5, 1];
      s.sky = { n: 'bg', pole: d.map(v => v / Math.hypot(...d)) };
      const around = shot(tele);
      s.sky = sky;
      o.pole = [differ(around, still, [0.48, 0.47, 0.52, 0.53]), differ(shot(tele), still, [0.48, 0.47, 0.52, 0.53])];
      const all = [0, 0, 1, 1];
      o.loupe = [
        differ(shot({ loupe: true }), shot({}), all) > 1,
        differ(shot({ loupe: true, af: 'S' }), shot({ af: 'S' }), all) === 0,
        differ(shot({ loupe: true }, { shot: true }), shot({}, { shot: true }), all) === 0
      ];
      o.others = [];
      for (const k in Sim.scenes) {
        if (k === 'stars') {
          continue;
        }
        await Sim.load(k);
        const x = Sim.look(Sim.make({ scene: k, mode: 'M', auto: false, T: -15, S: 0 }));
        if (x.r.blind || x.b.trail || x.b.fo.lost || said(x, 'Stars').k) {
          o.others.push(k);
        }
      }
      return o;
    });
    const is = (l, test) => l.every(test);
    ok('15 s, f/1.4 and ISO 3200 are right under the stars', Math.abs(r.good[0]) <= 1 && r.good[1] === 3 && r.good[2] === 1, r.good);
    ok(
      'the light meter does not reach that far: every automatic mode is much too dark, and the advice is M',
      is(r.auto, v => v < -8) && is(r.meters, v => v < -8) && /M mode with a fixed ISO/.test(r.advice),
      [r.auto, r.meters, r.advice]
    );
    ok(
      'autofocus finds nothing, and the comment says what to do',
      is(r.lost, v => v === true) && r.lostSays.v === 0 && /Focus by hand on a bright star/.test(r.lostSays.fix) && r.near === 0.5,
      [r.lost, r.lostSays, r.near]
    );
    ok('without a tripod it is hopeless', r.hand === 0, r.hand);
    ok(
      'stars become lines about where the rule of thumb says',
      is(r.rule, v => v > 0.75 && v < 1.3),
      r.rule
    );
    ok(
      'twice the time or twice the focal length makes twice the line, and a tripod changes nothing',
      is(r.length.slice(0, 2), v => Math.abs(v - 2) < 0.02) && r.length[2] === 1,
      r.length
    );
    ok('the comment names a time that works', r.trailSays.v === 0 && /At 35 mm use 10" or less/.test(r.trailSays.fix), r.trailSays);
    ok('the sky turns and the land stays', r.sky > 0.2 && r.land === 0, [r.sky, r.land]);
    ok('it turns around its pole', r.pole[0] < r.pole[1] / 4, r.pole);
    ok(
      'the magnifier works with manual focus only, and is never in the photo',
      is(r.loupe, v => v),
      r.loupe
    );
    ok('no other scene has any of this', !r.others.length, r.others);
  },
  /* The lamp that people place, and the hours of a day. */
  async light(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const cv = document.createElement('canvas');
      cv.width = 300;
      cv.height = 200;
      const make = m => Sim.make({ scene: 'breakfast', mode: 'M', auto: false, N: 12, T: 18, S: 6, tripod: true, ...m });
      const mean = c => {
        Sim.draw(cv, c, { w: 300, shot: true });
        const d = cv.getContext('2d').getImageData(0, 0, 300, 200).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) {
          sum += d[i] + d[i + 1] + d[i + 2];
        }
        return sum / (d.length / 4) / 3;
      };
      await Sim.load('breakfast');
      const all = [];
      for (let lamp = 0; lamp < 8; lamp++) {
        for (const soft of [false, true]) {
          for (const card of [false, true]) {
            all.push({ lamp, soft, card });
          }
        }
      }
      const effect = m => Sim.look(make(m)).lamp;
      const best = k => all.reduce((a, b) => (effect(b)[k] > effect(a)[k] ? b : a)).lamp;
      o.best = { relief: best('relief'), glow: best('glow') };
      o.card = all.filter(m => !m.card && effect({ ...m, card: true }).shade > effect(m).shade).length;
      const auto = all.concat({ lamp: -1 }).map(m => mean(make({ ...m, mode: 'A', auto: true })));
      o.auto = [Math.min(...auto), Math.max(...auto)].map(Math.round);
      o.byHand = [mean(make({ lamp: 0 })), mean(make({ lamp: -1 }))].map(Math.round);
      o.off = [Sim.look(make({ lamp: 0 })).r.off, Sim.look(make({ lamp: -1 })).r.off];
      const spot = lamp => Sim.look(make({ lamp, mode: 'A', auto: true, meter: 'spot', area: 'spot', fx: 0.708, fy: 0.515 })).r.off;
      o.spot = [spot(0), spot(4)];
      const lampIn = c => {
        const { lamp, soft, card } = Sim.make(cleanPhoto({ c, d: 1, s: 1 }).c);
        return [lamp, soft, card];
      };
      o.saved = [
        { scene: 'breakfast', lamp: 3, soft: true, card: true },
        { scene: 'breakfast', lamp: 99, soft: 'yes', card: {} },
        { scene: 'cafe', lamp: 3 }
      ].map(lampIn);
      o.elsewhere = Sim.look(Sim.make({ scene: 'cafe' })).lamp;
      o.hours = ['camp', 'campblue', 'cafe'].map(id => hoursOf(id).map(h => h[0]));
      return o;
    });
    ok('side light shows the crust', [1, 2, 3, 5, 6, 7].includes(r.best.relief), r.best);
    ok('light from behind makes the honey glow', [3, 4, 5].includes(r.best.glow), r.best);
    ok('a white card never makes the shadows darker', r.card === 0, r.card);
    ok('the camera follows the lamp', r.auto[1] - r.auto[0] < 45, r.auto);
    ok('with settings by hand the photo goes dark without it', r.byHand[1] < r.byHand[0] / 2 && r.off[1] < r.off[0] - 6, r);
    ok('Spot on the honey reads the light that falls on it', r.spot[0] < r.spot[1] - 2, r.spot);
    ok(
      'photos keep their lamp, and only one that exists',
      JSON.stringify(r.saved) === '[[3,true,true],[0,false,false],[null,false,false]]',
      r.saved
    );
    ok('no lamp in other places', r.elsewhere === null, r.elsewhere);
    ok(
      'the hours of a day are in order, from each of them',
      JSON.stringify(r.hours) === '[["campnoon","camp","campblue"],["campnoon","camp","campblue"],[]]',
      r.hours
    );
  },
  /* The product studio: a main light, a second one and a backdrop, each with its strength and colour. */
  async studio(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const cv = document.createElement('canvas');
      cv.width = 300;
      cv.height = 200;
      const make = m => Sim.make({ mode: 'M', auto: false, N: 18, T: 6, S: 6, tripod: true, lamp: 7, soft: true, ...m });
      /* The mean red, green and blue of a part of the photo: left, top, right, bottom. */
      const colour = (m, [x0, y0, x1, y1] = [0, 0, 1, 1]) => {
        Sim.draw(cv, make(m), { w: 300, shot: true });
        const d = cv.getContext('2d').getImageData(x0 * 300, y0 * 200, (x1 - x0) * 300, (y1 - y0) * 200).data;
        const sum = [0, 0, 0];
        for (let i = 0; i < d.length; i++) {
          if (i % 4 < 3) {
            sum[i % 4] += d[i] / (d.length / 4);
          }
        }
        return sum;
      };
      const STUDIOS = ['blackcam', 'goldwatch', 'perfume'];
      const TOP = [0.05, 0.02, 0.3, 0.2];
      o.first = {};
      o.film = {};
      o.back = {};
      for (const scene of STUDIOS) {
        await Sim.load(scene);
        // pictures come into the chip while others are chosen: the first photo of a light has to look like the second
        const all = { scene, card: true, lamp2: 3, pow2: 0, back: 3 };
        o.first[scene] = Math.max(...[1, 2].map(() => colour(all)).reduce((a, b) => a.map((v, i) => Math.abs(v - b[i]))));
        const [red, , blue] = colour({ scene, back: 3, film: 2 }, TOP);
        o.film[scene] = blue - red;
        o.back[scene] = [0, 1, 2, 3].map(back => colour({ scene, back }, TOP)[1]);
      }
      const lamp = m => Sim.look(make(m)).lamp;
      o.ink = lamp({ scene: 'perfume', lamp: -1, back: 3 }).edge;
      o.glow = lamp({ scene: 'perfume', lamp: 3 }).edge;
      o.dot = [lamp({ scene: 'goldwatch', lamp: 0, soft: false }).glare, lamp({ scene: 'goldwatch', lamp: 0 }).glare];
      const lights = c => {
        const s = Sim.make(cleanPhoto({ c, d: 1, s: 1 }).c);
        return [s.lamp2, s.soft2, s.pow2, s.film2, s.back, s.film];
      };
      o.saved = [
        { scene: 'perfume', lamp: 2, lamp2: 3, soft2: true, pow2: 0, film2: 1, back: 2, film: 3 },
        { scene: 'perfume', lamp: 2, lamp2: 9, soft2: 'yes', pow2: 7, film2: 'length', back: {}, film: -1 },
        { scene: 'breakfast', lamp: 2, lamp2: 3, soft2: true, pow2: 0, film2: 1, back: 2, film: 3 }
      ].map(lights);
      return o;
    });
    const every = (x, f) => Object.values(x).every(f);
    ok(
      'the first photo of a light is like the second',
      every(r.first, v => v < 1),
      r.first
    );
    ok(
      'blue film makes the backdrop blue',
      every(r.film, v => v > 15),
      r.film
    );
    ok(
      'the backdrop gets brighter from step to step',
      every(r.back, l => l.every((v, i) => !i || v > l[i - 1])),
      r.back
    );
    ok('glass has dark edges on a bright background and bright ones on a dark one', r.ink < -3 && r.glow > 1, [r.ink, r.glow]);
    ok('a small lamp is a dot in the glass, a large one is not', r.dot[0] > 3 && r.dot[1] < 0.35, r.dot);
    ok(
      'photos keep their lights, and only those that exist',
      JSON.stringify(r.saved) === '[[3,true,0,1,2,3],[-1,false,-1,0,0,0],[-1,false,-1,0,0,0]]',
      r.saved
    );
  },
  async ui(p) {
    await studio(p, 'cafe');
    const dial = n => p.locator(`.wh[aria-label="${n}"]`);
    const val = async n => dial(n).getAttribute('aria-valuetext');
    const toastText = () => p.$eval('#toast', e => e.textContent);
    // wheel and keys
    const A = dial('Aperture');
    const v0 = await val('Aperture');
    await A.scrollIntoViewIfNeeded();
    const b = await A.boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + 20);
    await p.mouse.wheel(0, 120);
    await w(p);
    ok('wheel over a dial leaves it alone', (await val('Aperture')) === v0, [v0, await val('Aperture')]);
    const b2 = await A.boundingBox();
    await p.mouse.move(b2.x + b2.width / 2, b2.y + 20);
    await p.mouse.down();
    await p.mouse.up();
    await p.mouse.wheel(0, 120);
    await w(p);
    const v1 = await val('Aperture');
    ok('after a click the wheel turns it', v1 !== v0, v1);
    await p.mouse.move(5, 5);
    await p.mouse.move(b2.x + b2.width / 2, b2.y + 20);
    await p.mouse.wheel(0, 60);
    await w(p);
    ok('leaving the dial frees the wheel', (await val('Aperture')) === v1);
    await A.focus();
    const seq = [];
    for (const k of ['Home', 'PageUp', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'PageDown', 'End', 'Home']) {
      await p.keyboard.press(k);
      seq.push(await val('Aperture'));
    }
    ok('dial keys', seq.join() === 'f/1.4,f/2,f/2.2,f/2.5,f/2.2,f/1.6,f/22,f/1.4', seq);
    ok('shutter is read out', /of a second, auto|seconds?, auto/.test(await val('Shutter speed')), await val('Shutter speed'));
    // messages for dials that do nothing
    await dial('Shutter speed').click({ force: true });
    await w(p);
    ok('auto dial says why', /Shutter speed is set by the camera/.test(await toastText()), await toastText());
    await p.click('.md button:nth-child(4)');
    const I = dial('ISO');
    await I.focus();
    await p.keyboard.press('Home');
    await p.keyboard.press('ArrowRight');
    await w(p, 2800);
    await dial('Exposure compensation').focus();
    await p.keyboard.press('ArrowRight');
    await w(p);
    ok(
      'compensation in M with a fixed ISO',
      /not used in M with a fixed ISO/.test(await toastText()) &&
        (await dial('Exposure compensation').getAttribute('aria-disabled')) === 'true',
      await toastText()
    );
    await I.focus();
    await p.keyboard.press('Home');
    await A.focus();
    await p.keyboard.press('End');
    await dial('Shutter speed').focus();
    await p.keyboard.press('End');
    await w(p);
    const bl = await p.$$eval('.osd .b span', l => l.map(e => e.className.includes('w')));
    ok(
      'M with Auto ISO: ISO blinks and the message shows',
      bl.join() === 'false,false,false,true' && /out of range/.test(await p.$eval('.osd .s', e => e.textContent)),
      bl
    );
    await p.emulateMedia({ reducedMotion: 'reduce' });
    ok(
      'reduced motion: colour, no blinking',
      await p.$eval('.osd .b .w', e => {
        const s = getComputedStyle(e);
        return s.animationName === 'none' && s.color === 'rgb(255, 141, 127)';
      })
    );
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    // keyboard place
    const press = async f => {
      const e = p.locator(`.ctl [data-f="${f}"]`);
      await e.focus();
      await p.keyboard.press('Enter');
      await w(p);
      return foc(p);
    };
    const pl = {};
    for (const f of ['mode A', 'tab foc', 'Manual', 'AF-S', 'tab len', 'tab dis', 'Histogram', 'tab exp']) {
      pl[f] = await press(f);
    }
    await press('tab len');
    const sel = p.locator('.ctl select');
    for (const v of ['t1770', 'zoom28', 'p1020', 'prime', 's1850']) {
      if (await sel.locator(`option[value=${v}]`).isEnabled()) {
        await sel.selectOption(v);
      }
    }
    await w(p);
    ok(
      'a real lens in the studio',
      (await sel.inputValue()) === 's1850' && (await p.evaluate(() => progress.set.lens)) === 's1850',
      await sel.inputValue()
    );
    await press('tab exp');
    ok(
      'its aperture ring starts at f/2.8',
      (await p.locator('.ctl [data-f="dial A"] .wh b').first().innerText()) === 'f/2.8',
      await p.locator('.ctl [data-f="dial A"] .wh').innerText()
    );
    await press('tab len');
    await sel.selectOption('prime');
    await press('tab exp');
    ok(
      'controls keep the keyboard focus',
      Object.entries(pl).every(([a, c]) => a === c),
      pl
    );
    await p.locator('.ctl .shut').focus();
    const c0 = await p.evaluate(() => progress.cnt.shot || 0);
    await p.keyboard.press('Enter');
    await w(p, 2200);
    ok(
      'studio: after a photo the shutter keeps the focus, the note speaks',
      (await foc(p)) === 'shut' &&
        (await p.evaluate(() => progress.cnt.shot)) === c0 + 1 &&
        /\w/.test(await p.$eval('.stu [role=status], .stu [aria-live]', e => e.textContent)),
      await foc(p)
    );
    const V = p.locator('.stu .vf canvas.v');
    await p.locator('.ctl [data-f="tab foc"]').click();
    await V.focus();
    for (let i = 0; i < 4; i++) {
      await p.keyboard.press('ArrowRight');
    }
    for (let i = 0; i < 4; i++) {
      await p.keyboard.press('ArrowDown');
    }
    await w(p);
    const a = await p.evaluate(() => [document.activeElement.getAttribute('aria-label'), document.querySelector('.osd .af').style.left]);
    ok('arrow keys move the focus point', /^Viewfinder/.test(a[0]) && parseFloat(a[1]) > 45, a);
    // the camera inside a lesson shows a result panel
    await p.evaluate(() => {
      const h = document.createElement('div');
      h.id = 'LC';
      document.body.append(h);
      window.LC = mountCamera(h, { scene: 'cafe', dials: ['A'], cam: { mode: 'A', N: 9 } });
    });
    await w(p, 900);
    await p.locator('#LC .shut').focus();
    await p.keyboard.press('Enter');
    await w(p, 1500);
    const f1 = await foc(p);
    ok('after a photo the result has the focus', /^Your photo: \d of 3 stars/.test(f1), f1);
    await p.click('#LC .res .btn:has-text("Zoom")');
    ok('zoom keeps focus', (await p.evaluate(() => document.activeElement.textContent)) === 'Zoom out');
    await p.locator('#LC .res .btn:has-text("again")').focus();
    await p.keyboard.press('Enter');
    await w(p);
    ok('shoot again returns to the shutter button', (await foc(p)) === 'shut', await foc(p));
    await p.evaluate(() => {
      window.LC.kill();
      document.getElementById('LC').remove();
    });
    // zoom in goes to the subject; primes
    const K = await p.evaluate(async () => {
      const h = document.createElement('div');
      document.body.append(h);
      window.K = mountCamera(h, { scene: 'cafe', groups: true, dials: ['A'], cam: { mode: 'A', N: 3 } });
      await new Promise(r => setTimeout(r, 500));
      K.set({ area: 'spot', fx: 0.781, fy: 0.212 });
      await K.shoot();
      await new Promise(r => setTimeout(r, 300));
      [...h.querySelectorAll('.res button')].find(b => /Zoom/.test(b.textContent)).click();
      const o = h.querySelector('canvas.v').style.transformOrigin;
      K.set({ f: 60, lens: 'zoom28' });
      h.querySelector('[data-f="tab len"]').click();
      h.querySelector('[data-f="Primes, f/1.4"]').click();
      const f = K.cam.f;
      const n = h.querySelector('.dial span').textContent;
      K.goal({ text: 'x', checks: [] });
      K.set({ subj: 'cup' });
      K.goal(null);
      const s = K.cam.subj;
      K.kill();
      h.remove();
      return [o, f, n, s];
    });
    ok(
      'zoom follows the subject, primes snap, leaving a goal frees the subject',
      /^78\.\d+% 21\.\d+%/.test(K[0]) && K[1] === 50 && /Swap prime/.test(K[2]) && K[3] === null,
      K
    );
  },
  /* How much room the scenes take in the graphics chip, in megabytes, while one after the other is opened. */
  async memory(p) {
    const r = await p.evaluate(async () => {
      const G = WebGL2RenderingContext.prototype;
      const { bindTexture, texImage2D, deleteTexture } = G;
      const sizes = new Map();
      let bound = null;
      let most = 0;
      let open = 0;
      const now = () => [...sizes.values()].reduce((a, b) => a + b, 0) / 2 ** 20;
      G.bindTexture = function (k, t) {
        bound = t;
        return bindTexture.call(this, k, t);
      };
      G.texImage2D = function (...a) {
        const im = a[5];
        if (a.length === 6) {
          sizes.set(bound, im.width * im.height * 4);
          most = Math.max(most, now());
        }
        return texImage2D.apply(this, a);
      };
      G.deleteTexture = function (t) {
        sizes.delete(t);
        return deleteTexture.call(this, t);
      };
      let two = 0; // the most that two neighbours need together
      for (const id of Object.keys(Sim.scenes)) {
        await Sim.load(id);
        two = Math.max(two, now());
        open = Object.keys(Sim.scenes).filter(k => Sim.isLoaded(k)).length;
      }
      Object.assign(G, { bindTexture, texImage2D, deleteTexture });
      return [Math.round(most), Math.round(two), open];
    });
    ok('never more than two scenes in the graphics chip, not even while a third one comes', r[0] <= r[1] && r[1] > 50 && r[2] === 2, r);
  },
  async reset(p) {
    const r = await p.evaluate(async () => {
      const o = [];
      const real = HTMLCanvasElement.prototype.getContext;
      let L = null;
      HTMLCanvasElement.prototype.getContext = function (k, a) {
        const g = real.call(this, k, a);
        if (k === 'webgl2') {
          L = g;
        }
        return g;
      };
      const h = document.createElement('div');
      document.body.append(h);
      const wait = t => new Promise(r => setTimeout(r, t));
      const K = mountCamera(h, { scene: 'cafe', groups: true, dials: ['A'], cam: { mode: 'A', N: 9 } });
      const cv = h.querySelector('canvas.v');
      const mean = () => Math.round(Sim.histogram(cv).mean);
      await wait(900);
      const m0 = mean();
      const lose = () => L.getExtension('WEBGL_lose_context').loseContext();
      o.push(m0 > 20);
      lose();
      K.set({ N: 12 });
      await wait(1200);
      o.push(Math.abs(mean() - m0) < 25);
      lose();
      const n = progress.cnt.shot || 0;
      await K.shoot();
      o.push(Math.abs(mean() - m0) < 25, (progress.cnt.shot || 0) === n + 1, !!h.querySelector('.res'));
      K.resume();
      await wait(500);
      const sh = K.shoot();
      lose();
      await sh;
      o.push(Math.abs(mean() - m0) < 25);
      K.resume();
      const pr = Sim.load('sea');
      lose();
      await pr;
      K.set({ scene: 'sea' });
      await wait(900);
      o.push(mean() > 20);
      lose();
      HTMLCanvasElement.prototype.getContext = function (k, a) {
        return k === 'webgl2' ? null : real.call(this, k, a);
      };
      const m = progress.cnt.shot;
      const keep = Sim.load;
      Sim.load = () => Promise.reject(Error('test'));
      await K.shoot();
      o.push(progress.cnt.shot === m, !h.querySelector('.res'));
      Sim.load = keep;
      HTMLCanvasElement.prototype.getContext = real;
      K.set({ N: 9 });
      await wait(1500);
      o.push(mean() > 20);
      await K.shoot();
      o.push(!!h.querySelector('.res') && mean() > 20);
      K.kill();
      return o;
    });
    ok('graphics reset: live view, photo, photo in progress, loading, no context for a while', r.every(Boolean), r);
  },
  async cloud(p) {
    const r = await p.evaluate(async () => {
      const o = {};
      const wait = t => new Promise(r => setTimeout(r, t));
      let cb;
      let store = null;
      let n = 0;
      const fire = () => cb({ exists: !!store, metadata: { fromCache: false }, data: () => ({ data: store }) });
      window.claude = {
        use: async k =>
          k === 'db'
            ? {
                doc: () => ({
                  onSnapshot(f) {
                    cb = f;
                    return () => {};
                  },
                  set: async d => {
                    store = d.data;
                    n++;
                    await wait(5);
                    fire();
                    if (o.peer) {
                      setTimeout(() => {
                        store = o.peer;
                        fire();
                      }, 100);
                    }
                  }
                })
              }
            : k === 'user'
              ? { id: async () => 'u' }
              : null
      };
      await startSync();
      progress.set.snd = 0;
      progress.chk.set0 = { v: 1, t: 1 };
      fire();
      await wait(2700);
      o.first = n === 1 && JSON.parse(store).chk.set0.v === 1;
      progress.chk.set0 = { v: 0, t: 2 };
      saveProgress();
      await wait(2700);
      fire();
      o.untick = progress.chk.set0.v === 0 && JSON.parse(store).chk.set0.v === 0;
      let news = 0;
      whenProgressChanges(() => news++);
      const T = dayKey();
      const far = blankProgress();
      progress.chk.day = { d: T, v: 1, t: 5, m: 'm1', b: 'b1', a: 1 };
      saveProgress();
      await wait(2700);
      far.chk.day = { d: addDays(T, 1), v: 1, t: 9, m: 'm2', b: 'b2' };
      far.xp = { 'z:1': 7 };
      store = packProgress(mergeProgress(far, progress));
      const n0 = n;
      fire();
      await wait(2700);
      o.tomorrow = progress.chk.day.d === T && progress.chk.day.a === 1 && n === n0;
      o.news = news === 1 && progress.xp['z:1'] === 7;
      localStorage.setItem(STORE_KEY + '.at', '{}');
      const w = blankProgress();
      w.ep = progress.ep + 1;
      store = packProgress(w);
      fire();
      await wait(100);
      o.wipe = !xpTotal() && localStorage.getItem(STORE_KEY + '.at') === null;
      const old = blankProgress();
      old.ep = progress.ep;
      progress.les.tri = 3;
      const n1 = n;
      o.peer = packProgress(old);
      saveProgress();
      await wait(16000);
      o.pushes = n - n1;
      return o;
    });
    ok(
      'cloud: first write, removed tick, another date, news, start over elsewhere',
      r.first && r.untick && r.tomorrow && r.news && r.wipe,
      r
    );
    ok('a device with an old version cannot cause endless writing: ' + r.pushes + ' in 16 s', r.pushes > 0 && r.pushes <= 3, r);
  }
};
(async () => {
  for (const k in P) {
    if (!part || part === k) {
      await go({ n: k, w: 1200, h: 900, hash: '#progress', expected: /scenes\/nope/ }, async (p, errs) => {
        await w(p, 300);
        await P[k](p);
        ok(k + ': no page errors', !errs.length, errs);
      }).catch(e => {
        bad++;
        console.log('FAIL', k, e.message.slice(0, 400));
      });
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all passed');
  process.exit(bad ? 1 : 0);
})();
