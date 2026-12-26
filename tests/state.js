// Saved progress: cleaning, joining, two tabs, storage failure, messages, badges. node state.js
import { launch, serve } from './lib.js';

const K = 'a6700trainer.v1';
let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x));
};
(async () => {
  const site = await serve();
  const U = site.url;
  const b = await launch();
  const errs = [];
  const ctx = async (init, arg) => {
    const c = await b.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' });
    await c.addInitScript(() => {
      window.SIMQ = 1;
    });
    if (init) {
      await c.addInitScript(init, arg);
    }
    return c;
  };
  const open = async (c, h) => {
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(U + (h || '#progress'));
    await p.waitForTimeout(250);
    return p;
  };
  const w = (p, t) => p.waitForTimeout(t || 250);
  let c = await ctx();
  let p = await open(c);
  // joining
  const m = await p.evaluate(() => {
    const T = dayKey();
    const Y = addDays(T, -1);
    const J = (a, b) => {
      const x = mergeProgress(Object.assign(blankProgress(), a), Object.assign(blankProgress(), b));
      const y = mergeProgress(Object.assign(blankProgress(), b), Object.assign(blankProgress(), a));
      return {
        x,
        same:
          packProgress(x) === packProgress(y) &&
          packProgress(mergeProgress(x, y)) === packProgress(x) &&
          packProgress(mergeProgress(x, Object.assign(blankProgress(), a))) === packProgress(x) &&
          packProgress(mergeProgress(Object.assign(blankProgress(), b), x)) === packProgress(x)
      };
    };
    const o = {};
    o.mis = J({ mis: { m1: { d: T, n: 'old long note', c: [0, 1, 2], t: 5 } } }, { mis: { m1: { d: 0, n: '', c: [1], t: 9 } } });
    o.note = J(
      { mis: { m1: { d: 0, n: 'long first note', c: [0], t: 5 } }, real: { r1: { d: '', n: 'a', c: [0], t: 3 } } },
      { mis: { m1: { d: 0, n: 'newer', c: [2], t: 9 } }, real: { r1: { d: Y, n: '', c: [], t: 1 } } }
    );
    o.chk = J({ chk: { set1: { v: 1, t: 1 }, q2: { v: 0, t: 9 } } }, { chk: { set1: { v: 0, t: 5 }, q2: { v: 1, t: 2 } } });
    o.day = J(
      { chk: { day: { d: T, v: 1, t: 1, m: PHONE_MISSIONS[4][0], b: 'b2', a: 1, bd: 1 } } },
      { chk: { day: { d: T, v: 1, t: 9, m: PHONE_MISSIONS[1][0], b: 'b1', md: 1 } } }
    );
    o.x = J(
      { chk: { day: { d: T, v: 1, t: 1, m: 'm3', b: 'b2', a: 1, bd: 1, md: 1, x: 1 } } },
      { chk: { day: { d: T, v: 1, t: 9, m: 'm1', b: 'b1' } } }
    );
    o.newer = J(
      { chk: { day: { d: Y, v: 1, t: 99, m: 'm1', b: 'b1', a: 1, x: 1 } } },
      { chk: { day: { d: T, v: 1, t: 1, m: 'm2', b: 'b2' } } }
    );
    o.box = J({ box: { 'a:1': { b: 3, d: T, t: 5 } } }, { box: { 'a:1': { b: 0, d: Y, t: 5 } } });
    o.ep = J({ ep: 1, xp: { 'a:1': 5 } }, { ep: 0, xp: { 'a:1': 99 } });
    let loops = 0;
    const R = n => (Math.random() * n) | 0;
    const rnd = () => {
      const s = blankProgress();
      for (const i of ['m1', 'm2']) {
        if (R(2)) {
          s.mis[i] = { d: R(3) ? 0 : addDays(T, -R(3)), n: pick(['', 'a', 'bb', 'cc']), c: [0, 1, 2].filter(() => R(2)), t: R(4) };
        }
      }
      for (const i of ['set0', 'set1']) {
        if (R(2)) {
          s.chk[i] = { v: R(2), t: R(4) };
        }
      }
      if (R(3)) {
        s.chk.day = Object.assign(
          { d: addDays(T, -R(2)), v: 1, t: R(4), m: pick(['m1', 'm2', 'm3']), b: pick(['b1', 'b2']) },
          R(2) ? { a: 1 } : {},
          R(2) ? { bd: 1 } : {},
          R(2) ? { md: 1 } : {}
        );
      }
      s.box.q = { b: R(3), d: T, t: R(3) };
      s.rep.focus = { b: R(5), p: pick(['f1', 'f2']), d: addDays(T, -R(2)), t: R(3) };
      s.xp = { ['d' + R(2)]: 1 + R(9) };
      return s;
    };
    for (let i = 0; i < 4000; i++) {
      const A = rnd();
      const B = rnd();
      const x = mergeProgress(A, B);
      if (
        packProgress(x) !== packProgress(mergeProgress(B, A)) ||
        packProgress(mergeProgress(x, A)) !== packProgress(x) ||
        packProgress(mergeProgress(B, x)) !== packProgress(x)
      ) {
        loops++;
      }
    }
    o.loops = loops;
    return o;
  });
  ok(
    'done mission stays done, ticks and note stay',
    m.mis.same && m.mis.x.mis.m1.d && m.mis.x.mis.m1.c.length === 3 && m.mis.x.mis.m1.n === 'old long note',
    m.mis
  );
  ok(
    'newer note wins, ticks joined, assignment done',
    m.note.same && m.note.x.mis.m1.n === 'newer' && m.note.x.mis.m1.c.join() === '0,2' && m.note.x.real.r1.d && m.note.x.real.r1.n === 'a',
    m.note
  );
  ok('the newest change of a checklist wins', m.chk.same && m.chk.x.chk.set1.v === 0 && m.chk.x.chk.q2.v === 0, m.chk);
  const d = m.day.x.chk.day;
  ok('same day keeps every tick', m.day.same && d.a && d.bd && d.md && d.b === 'b2' && d.m === 'm2', m.day);
  ok('bonus mark survives', m.x.same && m.x.x.chk.day.x === 1, m.x);
  ok('newer day wins', m.newer.same && !m.newer.x.chk.day.a, m.newer);
  ok('review card', m.box.same, m.box);
  ok('start over beats older progress', m.ep.same && m.ep.x.xp['a:1'] === 5, m.ep);
  ok('4000 random joins agree and come to rest', m.loops === 0, m.loops);
  // damaged data
  const f = await p.evaluate(() => {
    const T = dayKey();
    const x = cleanProgress({
      v: 1,
      ep: '2',
      les: { tri: 3, bad: 'x', o: {} },
      xp: [1, 2],
      act: { a: null },
      mis: { m1: 'yes', m2: { d: 5, n: 7, c: '0', t: 'z' }, m3: null },
      real: { r1: { d: 'soon' } },
      box: { 'tri:0': { b: 99, d: 0 }, 'tri:1': 4 },
      rep: { focus: { b: 99, p: 7, d: 'soon', t: 'z' }, move: 3 },
      chk: { day: { d: T, v: 1, m: 'gone', b: 'gone', bd: 1 }, set1: 3, set2: { v: '1', t: {} } },
      set: { snd: 0 },
      bdg: 7,
      cnt: { shot: -4, three: 1e99 }
    });
    const y = cleanProgress({ chk: { day: { d: '2199-01-01', m: 'm1', b: 'b1' } } });
    return {
      x,
      y,
      z: [null, 3, 'a', []].map(q => packProgress(cleanProgress(q)) === packProgress(blankProgress())),
      okDay: PHONE_MISSIONS.some(m => m[0] === x.chk.day.m) && BRIEFS.some(m => m.id === x.chk.day.b)
    };
  });
  ok(
    'damaged data is cleaned',
    f.x.ep === 2 &&
      f.x.les.tri === 3 &&
      !('bad' in f.x.les) &&
      !Object.keys(f.x.xp).length &&
      f.x.mis.m2.c.length === 0 &&
      f.x.mis.m2.d === 0 &&
      !f.x.mis.m1 &&
      f.x.real.r1.d === '' &&
      f.x.box['tri:0'].b === 4 &&
      f.x.chk.set2.v === 1 &&
      f.x.set.snd === 0 &&
      !Object.keys(f.x.cnt).length &&
      f.z.every(Boolean),
    f
  );
  ok('unknown brief of the day is replaced, tick stays', f.okDay && f.x.chk.day.bd === 1, f.x.chk);
  ok('a day far in the future is dropped', !f.y.chk.day, f.y.chk);
  await p.evaluate(
    k =>
      localStorage.setItem(
        k,
        JSON.stringify({
          v: 1,
          les: { tri: 2 },
          chk: { day: { d: dayKey(), v: 1, m: 'zz', b: 'zz' } },
          mis: { m1: 5 },
          box: { x: 1 },
          set: { snd: 0 }
        })
      ),
    K
  );
  for (const h of ['today', 'learn', 'studio', 'field', 'progress', 'review', 'games', 'a6700']) {
    await p.goto('about:blank');
    await p.goto(U + '#' + h);
    await w(p, 200);
    if (await p.evaluate(() => /Something went wrong/.test(document.body.innerText))) {
      ok('page ' + h + ' with damaged data', 0);
    }
  }
  ok('sound setting is read back', await p.evaluate(() => progress.set.snd === 0 && progress.les.tri === 2));
  await c.close();
  // two tabs
  c = await ctx();
  const A = await open(c);
  const B = await open(c);
  await A.evaluate(() => {
    progress.set.snd = 0;
    progress.les.why = 3;
    gainXp(24, 'x');
  });
  await w(A);
  await B.evaluate(() => {
    window.__n = 0;
    whenProgressChanges(() => window.__n++);
  });
  await B.evaluate(() => {
    progress.les.tri = 2;
    gainXp(10, 'y');
  });
  await w(B);
  const xp = p => p.evaluate(() => [xpTotal(), Object.keys(progress.les).sort().join()].join());
  ok('two tabs add up', (await xp(A)) === '34,tri,why' && (await xp(B)) === '34,tri,why', [await xp(A), await xp(B)]);
  await A.evaluate(() => {
    progress.chk.set0 = { v: 1, t: 1 };
    saveProgress();
  });
  await w(A);
  ok('the other tab hears about it', (await B.evaluate(() => window.__n)) === 1, await B.evaluate(() => window.__n));
  await A.evaluate(() => {
    progress.chk.set0 = { v: 0, t: 2 };
    saveProgress();
  });
  await w(A);
  await B.evaluate(() => {
    gainXp(1, '');
  });
  await w(B);
  ok(
    'a removed tick stays removed',
    (await A.evaluate(() => progress.chk.set0.v)) === 0 && (await B.evaluate(() => progress.chk.set0.v)) === 0
  );
  await A.evaluate(() => {
    window.__w = 0;
    const s = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k) {
      if (k === 'a6700trainer.v1') {
        window.__w++;
      }
      return s.apply(this, arguments);
    };
  });
  await B.evaluate(() => {
    window.__w = 0;
    const s = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k) {
      if (k === 'a6700trainer.v1') {
        window.__w++;
      }
      return s.apply(this, arguments);
    };
  });
  await Promise.all([
    A.evaluate(() => {
      for (let i = 0; i < 20; i++) {
        gainXp(1, '');
      }
      progress.les.a1 = 1;
      saveProgress();
    }),
    B.evaluate(() => {
      for (let i = 0; i < 20; i++) {
        gainXp(1, '');
      }
      progress.les.b1 = 1;
      saveProgress();
    })
  ]);
  await w(A, 900);
  const n1 = (await A.evaluate(() => window.__w)) + (await B.evaluate(() => window.__w));
  await w(A, 700);
  const n2 = (await A.evaluate(() => window.__w)) + (await B.evaluate(() => window.__w));
  ok('no endless writing', n1 === n2 && n1 < 60, [n1, n2]);
  ok(
    'both tabs agree after writing at once',
    (await A.evaluate(() => packProgress(progress))) === (await B.evaluate(() => packProgress(progress))) &&
      (await A.evaluate(() => !!(progress.les.a1 && progress.les.b1))),
    [await xp(A), await xp(B)]
  );
  await B.evaluate(k => {
    localStorage.setItem(k + '.at', '{"id":"tri","i":3}');
    localStorage.setItem(k + '.roll', '[{"c":{},"i":"","e":"","s":1}]');
  }, K);
  await A.evaluate(() => startOver());
  await w(A, 400);
  ok(
    'start over reaches the other tab',
    (await B.evaluate(() => progress.ep === 1 && !xpTotal() && !photoRoll.length)) &&
      (await A.evaluate(k => localStorage.getItem(k + '.at') === null && localStorage.getItem(k + '.roll') === null, K))
  );
  await B.evaluate(() => gainXp(5, ''));
  await w(B);
  await A.reload();
  ok('and stays', (await A.evaluate(() => xpTotal())) === 5);
  await c.close();
  // storage that fails
  c = await ctx(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('no', 'SecurityError');
      }
    });
  });
  p = await open(c, '#today');
  ok('no storage at all: canSave is false, app runs', await p.evaluate(() => canSave === false && (gainXp(3, ''), xpTotal() === 3)));
  await c.close();
  c = await ctx(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('q', 'QuotaExceededError');
    };
  });
  p = await open(c);
  ok('writing never works: canSave is false', (await p.evaluate(() => (saveProgress(), canSave))) === false);
  await c.close();
  c = await ctx();
  p = await open(c);
  const q = await p.evaluate(k => {
    const set = Storage.prototype.setItem;
    const size = () => Object.keys(localStorage).reduce((a, x) => a + localStorage[x].length, 0);
    window.__max = 4000;
    Storage.prototype.setItem = function (x, v) {
      const n = size() - (localStorage[x] || '').length + String(v).length;
      if (n > window.__max) {
        throw new DOMException('q', 'QuotaExceededError');
      }
      return set.call(this, x, v);
    };
    localStorage.setItem(k + '.roll', 'r'.repeat(3300));
    progress.les.x1 = 1;
    for (let i = 0; i < 60; i++) {
      progress.xp['d' + i + ':2026-01-01'] = 5;
    }
    saveProgress();
    const freed = [canSave, localStorage.getItem(k + '.roll') === null, /x1/.test(localStorage.getItem(k))];
    window.__max = 1e9;
    localStorage.setItem(k + '.roll', 'r'.repeat(3300));
    for (let i = 0; i < 400; i++) {
      progress.xp['e' + i + ':2026-01-01'] = 5;
    }
    window.__max = size() + 50;
    progress.les.x2 = 1;
    saveProgress();
    const kept = [canSave, (localStorage.getItem(k + '.roll') || '').length];
    window.__max = 1e9;
    saveProgress();
    return { freed, kept, back: [canSave, /x2/.test(localStorage.getItem(k))] };
  }, K);
  await w(p, 300);
  ok(
    'full storage: the photo roll goes only when that helps',
    q.freed.join() === 'true,true,true' && q.kept.join() === 'false,3300' && q.back.join() === 'true,true',
    q
  );
  ok('the failure is said once', /not keeping/.test(await p.$eval('#toast', e => e.textContent)));
  await c.close();
  // messages and badges
  c = await ctx();
  p = await open(c);
  await p.evaluate(() => {
    window.__t = [];
    const e = document.querySelector('#toast');
    new MutationObserver(() => {
      if (e.classList.contains('on') && window.__t[window.__t.length - 1] !== e.textContent) {
        window.__t.push(e.textContent);
      }
    }).observe(e, { attributes: true, childList: true });
    for (let i = 0; i < 5; i++) {
      progress.les['l' + i] = 1;
    }
    progress.cnt.shot = progress.cnt.three = 1;
    gainXp(5, 'test');
  });
  await w(p, 8500);
  const t = await p.evaluate(() => window.__t);
  ok(
    'every message is seen',
    ['+5 XP, test', 'Badge earned: First frame', 'Badge earned: Warming up', 'Badge earned: Clean shot'].every(x => t.includes(x)),
    t
  );
  ok('the message goes away', await p.evaluate(() => !document.querySelector('#toast').classList.contains('on')));
  const bd = await p.evaluate(() => {
    const f = id => !!progress.bdg[id];
    REAL_MISSIONS.length = 0;
    FIRST_HOUR.length = 0;
    checkBadges();
    const none = [f('hour1'), f('real5'), f('realall')];
    for (let i = 0; i < 6; i++) {
      REAL_MISSIONS.push({ id: 'r' + i });
    }
    FIRST_HOUR.push({}, {});
    for (let i = 0; i < 5; i++) {
      progress.real['r' + i] = { d: dayKey(), n: '', c: [], t: 1 };
    }
    progress.chk.first0 = { v: 1, t: 1 };
    checkBadges();
    const some = [f('hour1'), f('real5'), f('realall')];
    progress.chk.first1 = { v: 1, t: 1 };
    progress.real.r5 = { d: dayKey(), n: '', c: [], t: 1 };
    checkBadges();
    return [none, some, [f('hour1'), f('real5'), f('realall')]].join('|');
  });
  ok('badges for the real camera', bd === 'false,false,false|false,true,false|true,true,true', bd);
  await c.close();
  ok('no page errors', !errs.length, errs);
  console.log(bad ? bad + ' FAILED' : 'all passed');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.log('FAIL', e.message.slice(0, 400));
  process.exit(1);
});
