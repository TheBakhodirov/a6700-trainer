/* The Lens Lab: every lens keeps to its limits, the blur follows the formula, every mission can be solved with a lens on offer and not without the right one, every page opens. */
import { go } from './lib.js';

const part = process.argv[2] || 'all';
if (part === 'all' || part === 'num') {
  go({ n: 'lab num' }, async p => {
    p.setDefaultTimeout(110000);
    const r = await p.evaluate(async () => {
      window.SIMQ = 1;
      const bad = [];
      const T = x => bad.push(x);
      if (LENS_LIST.length !== 25) {
        T('lenses ' + LENS_LIST.length);
      }
      for (const s of ['lookout', 'lounge', 'close', 'walk0', 'walk7']) {
        await Sim.load(s);
        if (!Sim.isLoaded(s)) {
          T('load ' + s);
        }
      }
      /* limits: the widest aperture at both ends as printed in the name, the smallest one, the focal range, the closest focus */
      const name = {
        p1650: [3.5, 5.6],
        p18135: [3.5, 5.6],
        t18300: [3.5, 6.3],
        t70300: [4.5, 6.3],
        p70350: [4.5, 6.3],
        s100400: [5, 6.3],
        t150500: [5, 6.7],
        p200600: [5.6, 6.3]
      };
      let n = 0;
      for (const l of LENS_LIST) {
        for (const f of ringMarksOf(l)) {
          for (const N of [2, l.min(f), 15, 32]) {
            const c = Sim.make({ scene: 'lookout', lens: l.id, f, N, mode: 'A' });
            const r = Sim.resolve(c);
            const want = name[l.id] || Array(2).fill(+/f\/([\d.]+)/.exec(l.n)[1]);
            n++;
            if (c.f !== f) {
              T(`${l.id} ${f} became ${c.f}`);
            }
            if (r.N < l.min(f) || r.N > l.max(f)) {
              T(`${l.id} ${f} N ${r.N}`);
            }
            if (N === 2) {
              const v = parseFloat(r.fN.slice(2));
              const e = f === l.f[0] ? want[0] : f === l.f[1] ? want[1] : 0;
              if (e && Math.abs(v - e) > 0.11) {
                T(`${l.id} at ${f} mm opens to ${v}, not ${e}`);
              }
              if (v < want[0] - 0.11 || v > want[1] + 0.11) {
                T(`${l.id} ${f} ${v}`);
              }
            }
            const q = Sim.make({ scene: 'lookout', lens: l.id, f: f + 1000, N });
            if (q.f !== l.f[1]) {
              T(l.id + ' too long: ' + q.f);
            }
            const near = Sim.focus(Sim.make({ scene: 'lookout', lens: l.id, f, N, area: 'spot', fx: 0.27, fy: 0.6 }));
            const m = Sim.toMetres('lookout', near.q);
            const lim = l.near(f) - (l.l / 1000) * 0.7;
            if (m < lim - 0.01) {
              T(`${l.id} focused at ${m}`);
            }
            if (!!near.close !== (lim > 1.7 && m < lim + 0.02 && near.close)) {
              T(l.id + ' close flag');
            }
          }
        }
      }
      /* blur against the thin lens formula: diameter on the sensor = f²/N · (d − s)/(d · (s − f)) for a far point */
      for (const [id, sc] of [
        ['s1850', 'lounge'],
        ['s56', 'lounge'],
        ['s50120', 'lounge'],
        ['p200600', 'lookout'],
        ['p70350', 'lookout']
      ]) {
        for (const f of [lensById(id).f[0], Math.min(lensById(id).f[1], sc === 'lounge' ? 135 : 600)]) {
          const c = Sim.make({ scene: sc, lens: id, f, N: 2, mode: 'A' });
          const x = Sim.look(c);
          const s = Sim.toMetres(sc, x.b.fo.q) * 1000;
          const N = x.r.Nv;
          const mmv = (f * f) / N / (s - f);
          const got = x.b.k * x.b.fo.q * 23.3;
          if (Math.abs(got / mmv - 1) > 0.05) {
            T(`blur ${id} ${f}: ${got.toFixed(3)} mm, formula ${mmv.toFixed(3)}`);
          }
        }
      }
      for (const [id, f] of [
        ['s56', 56],
        ['t1770', 70],
        ['p70350', 300],
        ['s1850', 24]
      ]) {
        const c = Sim.make({ scene: 'walk' + walkStep(f), lens: id, f, N: 2, mode: 'A' });
        const x = Sim.look(c);
        const s = walkDistance(f) * 1000;
        const mmv = (f * f) / x.r.Nv / (s - f);
        const got = x.b.k * x.b.fo.q * 23.3;
        if (Math.abs(got / mmv - 1) > 0.12) {
          T(`walk blur ${id} ${f}: ${got.toFixed(3)} mm, formula ${mmv.toFixed(3)}`);
        }
      }
      /* missions */
      LENS_MISSIONS.forEach((j, i) => {
        const who = [];
        for (const id of j.L) {
          const l = lensById(id);
          if (!fitsPlace(l, j.p)) {
            continue;
          }
          const got = {};
          const all = j.t === 'One lens for the trip';
          let ok = false;
          for (const f of PLACES[j.p].ring(l)) {
            for (const s of stopsOf(l)) {
              for (const raven of j.t.startsWith('Two birds') ? [0, 1] : [0]) {
                const c = { scene: PLACES[j.p].scene(f), lens: id, f, N: s.i, mode: 'A' };
                if (raven) {
                  Object.assign(c, { area: 'spot', fx: 0.5015, fy: 0.652 });
                }
                if (j.p === 'close') {
                  c.mag = Math.max(0.1, l.mag(f));
                }
                const x = Sim.look(Sim.make(c));
                if (all) {
                  if (f <= 20) {
                    got.wide = 1;
                  }
                  if (owlPercent(f) >= 25) {
                    got.far = 1;
                  }
                }
                x.got = got;
                if (j.k.every(k => k[1](x))) {
                  ok = true;
                }
              }
            }
          }
          if (ok) {
            who.push(id);
          }
        }
        if (!who.length) {
          T(`mission ${i + 1} cannot be solved`);
        }
        if (who.length === j.L.length) {
          T(`mission ${i + 1} works with every lens`);
        }
        const x0 = j.L.filter(q => fitsPlace(lensById(q), j.p))[0];
        bad.info = (bad.info || '') + `${i + 1}: ${who.join(' ')} (starts with ${x0}); `;
      });
      /* advice: every combination of answers gives two different lenses with reasons */
      const all = FIRST_LENS_QUESTIONS.reduce((a, [k, , L]) => a.flatMap(o => L.map(([v]) => Object.assign({}, o, { [k]: v }))), [{}]);
      const tally = {};
      for (const A of all) {
        const { a, more } = adviseLens(A);
        tally[a.l.id] = (tally[a.l.id] || 0) + 1;
        if (!more || more.l === a.l) {
          T('advice: same lens twice');
        }
        if (a.why.length < 2) {
          T('advice without reasons ' + JSON.stringify(A) + a.l.id);
        }
        if (A.sub === 'animals' && a.l.f[1] < 120) {
          T('animals: ' + a.l.id + JSON.stringify(A));
        }
      }
      /* guessing: always four different lenses, the right one among them */
      for (let i = 0; i < 200; i++) {
        const g = guessRound(i);
        if (!g || g.o.length !== 4 || !g.o.includes(g.l) || new Set(g.o).size !== 4) {
          T('guess ' + i);
        }
      }
      for (const a of LENS_LIST) {
        for (const b of LENS_LIST) {
          if (a !== b) {
            const d = lensDifferences(a, b);
            if (d.length < 3 || /NaN|undefined|Infinity/.test(d.join())) {
              T(`diffs ${a.id} ${b.id}: ${d.join()}`);
            }
          }
        }
      }
      return {
        bad: [...new Set(bad)].slice(0, 30),
        n,
        info: bad.info,
        tally: Object.entries(tally)
          .sort((a, b) => b[1] - a[1])
          .map(x => x.join(' '))
          .join(', '),
        of: all.length
      };
    });
    console.log(r.n, 'settings;', r.info, '\nfirst lens:', r.tally, 'of', r.of);
    r.bad.forEach(x => console.log('  !!', x));
    if (r.bad.length) {
      process.exitCode = 1;
    }
  });
}
if (part === 'all' || part === 'ui') {
  go({ n: 'lab ui' }, async p => {
    p.setDefaultTimeout(60000);
    const E = x => {
      console.log('  !!', x);
      process.exitCode = 1;
    };
    const open = async r => {
      await p.evaluate(r => {
        window.SIMQ = 1;
        location.hash = r;
      }, r);
      await p.waitForTimeout(350);
      if (await p.locator('h1:has-text("Something went wrong")').count()) {
        E('page failed: ' + r);
      }
    };
    const ready = () =>
      p.waitForFunction(() => [...document.querySelectorAll('.fnd2 .msg')].every(m => !m.textContent), null, { timeout: 50000 });
    await open('a6700-lenses');
    await ready();
    await p.locator('.lr[data-l=p200600]').click();
    await p.waitForTimeout(300);
    if (!/lens-p200600/.test(p.url())) {
      E('address ' + p.url());
    }
    if (!/200 mm/.test(await p.locator('.fnd2 .osd .b').innerText())) {
      E('200-600 starts elsewhere: ' + (await p.locator('.fnd2 .osd .b').innerText()));
    }
    await p.locator('.fnd2 .wh').first().focus();
    await p.keyboard.press('End');
    if (!/600 mm/.test(await p.locator('.fnd2 .osd .b').innerText())) {
      E('zoom ring');
    }
    await p.locator('.fnd2 .wh').nth(1).focus();
    await p.keyboard.press('ArrowRight');
    if (!/f\/7.1/.test(await p.locator('.fnd2 .osd .b').innerText())) {
      E('aperture ' + (await p.locator('.fnd2 .osd .b').innerText()));
    }
    await p.waitForTimeout(500);
    await p.locator('.fnd2 .ph').click();
    await p.waitForSelector('.fnd2.shown', { timeout: 50000 });
    if (!(await p.locator('.fnd2 .ex').innerText())) {
      E('no words about the photo');
    }
    if (!(await p.locator('.pls [data-p=lounge]').getAttribute('aria-disabled')).includes('true')) {
      E('a 200 mm lens in the room');
    }
    await p.locator('.pls [data-p=close]').click();
    await ready();
    await p.locator('.lr[data-l=s105]').click();
    await p.waitForTimeout(300);
    if (!/2.3 cm/.test(await p.locator('.fnd2 .says').innerText())) {
      E('macro says ' + (await p.locator('.fnd2 .says').innerText()));
    }
    for (const [r, w] of [
      ['compare', 'Compare'],
      ['compare-s50120-s56', '56'],
      ['compare-s1850-t1770', 'Tamron'],
      ['compare-nonsense', 'Compare'],
      ['lens-nonsense', 'Try'],
      ['lab-bag', 'bag'],
      ['lab-first', 'first'],
      ['lab-jobs', 'job'],
      ['lab-guess', 'Guess'],
      ['lab-jobs-99', 'Two'],
      ['lab-x', 'Try']
    ]) {
      await open(r);
      if (!(await p.locator('main').innerText()).includes(w)) {
        E('page ' + r);
      }
      if (await p.locator('.fnd2').count()) {
        await ready();
      }
    }
    await open('lab-bag');
    const B = p.locator('.shf .lr[data-l=p70350]');
    await B.click();
    if ((await p.locator('.bag .lr.in').count()) !== 3) {
      E('bag');
    }
    await p.locator('.shf .lr[data-l=s23]').click();
    if ((await p.locator('.bag .lr.in').count()) !== 3) {
      E('bag takes four');
    }
    await p.reload();
    await p.waitForTimeout(500);
    if ((await p.locator('.bag .lr.in').count()) !== 3) {
      E('bag not kept');
    }
    await p.locator('.bag [data-x]').first().click();
    if ((await p.locator('.bag .lr.in').count()) !== 2) {
      E('take out');
    }
    await open('lab-first');
    for (const [k, v] of [
      ['sub', 'people'],
      ['lit', 'dim'],
      ['pho', 'blur'],
      ['kg', 'some'],
      ['vid', 'no'],
      ['one', 'one']
    ]) {
      await p.locator(`input[name=q-${k}][value=${v}]`).check();
    }
    console.log('people, dim, blur, one lens →', await p.locator('.ans h3').allInnerTexts());
    await open('lab-jobs-5');
    await ready();
    await p.locator('.lc[data-l=s1850]').click();
    await p.locator('.fnd2 .wh').first().focus();
    await p.keyboard.press('Home');
    await p.waitForTimeout(400);
    await p.locator('.fnd2 .ph').click();
    await p.waitForSelector('.st.good', { timeout: 50000 });
    if (!(await p.evaluate(() => progress.chk.lj4))) {
      E('mission not saved');
    }
    await open('lab-jobs');
    if (!/Done/.test(await p.locator('.rows').innerText())) {
      E('mission list');
    }
    await open('lab-guess');
    for (let i = 0; i < 8; i++) {
      await p.locator('.lc').first().click();
      await p.locator('.nx button').click();
      await p.waitForTimeout(120);
    }
    if (!/of 8/.test(await p.locator('.big').innerText())) {
      E('guess end');
    }
    if ((await p.evaluate(() => progress.best.lens)) == null) {
      E('guess not saved');
    }
  });
}
