/* node camera.js hunt <width> [height] | quests | first | recipes : checks for the a6700 section and the games */
import { go } from './lib.js';

const [, , part, W = '390', H] = process.argv;
const w = +W;
const h = +H || (w < 700 ? 800 : 900);
const touch = w < 900;
let bad = 0;
const ok = (c, t) => {
  if (!c) {
    bad++;
    console.log('FAIL', t);
  }
};
const run = (f, o) =>
  go(
    Object.assign(
      {
        n: part + ' ' + (part === 'hunt' ? w + 'x' + h : ''),
        w: part === 'hunt' ? w : 390,
        h: part === 'hunt' ? h : 800,
        touch: part === 'hunt' ? touch : true
      },
      o
    ),
    async (p, errs, c) => {
      await f(p, c);
      ok(!errs.length, 'page errors ' + errs[0]);
      console.log(part, bad ? bad + ' failed' : 'all passed');
    }
  )
    .catch(e => {
      bad++;
      console.log('FAIL', e.message.slice(0, 300));
    })
    .finally(() => process.exit(bad ? 1 : 0));

/* Every Button hunt prompt must be answerable with one tap, at a point on the screen that is not covered. */
if (part === 'hunt') {
  run(async p => {
    await p.evaluate(() => {
      const o = performance.now.bind(performance);
      window.__k = 0.02;
      window.__s = 0;
      performance.now = () => o() * window.__k + window.__s;
      location.hash = 'game-buttons';
    });
    await p.waitForTimeout(200);
    await p.locator('.gm .btn').click();
    await p.waitForTimeout(150);
    const all = await p.evaluate(() => BUTTON_HUNT.map(x => x[0]));
    const seen = {};
    const small = [];
    for (let i = 0; i < 160 && Object.keys(seen).length < all.length; i++) {
      const s = await p.evaluate(() => {
        // the point on the right part that is furthest from everything else
        const t = document.querySelector('.hunt h2').textContent;
        const k = BUTTON_HUNT.find(x => x[0] === t)[1];
        let best = null;
        for (const g of document.querySelectorAll(`.hunt .hot[data-k=${k}]`)) {
          const R = g.ownerSVGElement.getBoundingClientRect();
          const r = g.getBoundingClientRect();
          const x0 = Math.max(R.left, r.left) - 4;
          const x1 = Math.min(R.right, r.right) + 4;
          const y0 = Math.max(R.top, r.top) - 4;
          const y1 = Math.min(R.bottom, r.bottom) + 4;
          const yes = [];
          const no = [];
          if (x1 < x0 || y1 < y0) {
            continue;
          }
          for (let x = x0; x <= x1; x += 3) {
            for (let y = y0; y <= y1; y += 3) {
              const e = document.elementFromPoint(x, y);
              const q = e && e.closest('.hunt .hot');
              (q && q.dataset.k === k ? yes : no).push([x, y]);
            }
          }
          for (const a of yes) {
            let d = 99;
            for (const b of no) {
              d = Math.min(d, Math.hypot(a[0] - b[0], a[1] - b[1]));
            }
            if (!best || d > best.d) {
              best = { x: a[0], y: a[1], d };
            }
          }
        }
        return { t, k, best, n: parseInt(document.querySelectorAll('.hud > span')[1].textContent) };
      });
      ok(s.best, `"${s.t}" cannot be tapped`);
      if (!s.best) {
        await p.locator('.hunt .ask .btn').click();
        await p.waitForTimeout(1000);
        continue;
      }
      touch ? await p.touchscreen.tap(s.best.x, s.best.y) : await p.mouse.click(s.best.x, s.best.y);
      const m = await p.evaluate(() => parseInt(document.querySelectorAll('.hud > span')[1].textContent));
      ok(m === s.n + 1, `"${s.t}" (${s.k}) tapped, still ${m} found`);
      if (!seen[s.t]) {
        small.push([Math.round(s.best.d * 2), s.k]);
      }
      seen[s.t] = 1;
    }
    ok(Object.keys(seen).length === all.length, 'never asked: ' + all.filter(x => !seen[x]));
    small.sort((a, b) => a[0] - b[0]);
    console.log(
      Object.keys(seen).length,
      'of',
      all.length,
      'prompts answered; smallest free width in px:',
      small
        .slice(0, 6)
        .map(x => x.join(' '))
        .join(', ')
    );
    await p.locator('.hunt .ask .btn').click();
    ok(/green one/.test(await p.locator('.hunt .ms').innerText()), 'skip says where it was');
    await p.locator('.pz').click();
    ok(await p.locator('.gm .h3:has-text("Paused")').isVisible(), 'pause');
    await p.locator('.gm .btn:has-text("Go on")').click();
    ok(await p.locator('.hunt').isVisible(), 'resume');
    await p.evaluate(() => {
      window.__s = 61000;
    });
    await p.waitForTimeout(500);
    const e = await p.locator('.gm').innerText();
    ok(/found/.test(e) && (await p.evaluate(() => progress.best.buttons >= 15 && !!progress.bdg.btn)), 'badge for 15');
    console.log(e.replace(/\s+/g, ' ').slice(0, 170));
  });
}

/* Every quest can be found by its main route and by every other listed route; wrong taps always answer. */
if (part === 'quests') {
  run(async p => {
    await p.evaluate(() => {
      if (!MENU_QUESTS.some(q => q.some(x => x && x.also))) {
        MENU_QUESTS[1].push({ also: [['Main', 'File Format']] });
      }
      location.hash = 'a6700-menu';
    });
    await p.waitForTimeout(300);
    const Q = await p.evaluate(() => MENU_QUESTS.map(q => questWays(q)));
    let routes = 0;
    const tap = (tab, item) =>
      p.evaluate(
        ([tab, item]) => {
          const c = s => [...document.querySelectorAll(`.mq .lcd ${s} button`)];
          const by = (l, t) => l.find(b => b.textContent === t);
          document.querySelector(`.mq .lcd [aria-label^="${tab} tab"]`).click();
          const g = menuGroup(tab, item);
          if (!g) {
            return 'missing';
          }
          by(c('.g'), g).click();
          by(c('.i'), item).click();
          return document.querySelector('.mq .ms').textContent;
        },
        [tab, item]
      );
    for (let i = 0; i < Q.length; i++) {
      for (const r of Q[i]) {
        await p.evaluate(i => {
          progress.chk = {};
          for (let k = 0; k < MENU_QUESTS.length; k++) {
            if (k !== i) {
              progress.chk['q' + k] = { v: 1, t: 1 };
            }
          }
          document.querySelector('.mq').remove();
          menuQuests(document.querySelector('main .band:nth-of-type(2) .x') || document.querySelector('main .x'));
        }, i);
        const first = await tap('Playback', 'Protect');
        ok(/Not this one/.test(first), 'first wrong tap is silent: ' + first);
        const t = await tap(...r);
        routes++;
        ok(/^Found it/.test(t), `quest ${i} by ${r.join(' > ')}: ${t}`);
        if (Q[i].length > 1) {
          ok(/Both ways work/.test(t), 'names the other route');
        }
        ok(await p.evaluate(i => !!progress.chk['q' + i], i), 'tick saved');
      }
    }
    console.log(Q.length, 'quests,', routes, 'routes');
    const b = await p.evaluate(() => {
      document.querySelector('.mq').scrollIntoView();
      const a = document.querySelector('.mq .qb').getBoundingClientRect();
      const m = document.querySelector('.mq .lcd').getBoundingClientRect();
      return [a.top, m.bottom, innerHeight];
    });
    ok(b[0] >= 55 && b[1] < b[2] - 60, 'question and whole menu fit on a phone: ' + b.map(Math.round));
  });
}

if (part === 'first') {
  run(async p => {
    await p.evaluate(() => {
      if (!FIRST_HOUR.length) {
        FIRST_HOUR.push(
          { id: 'x1', t: 'One', d: 'First', v: 'left', k: 'card' },
          { id: 'x2', t: 'Two', d: 'Second', v: 'bottom', k: 'batt' },
          { id: 'x3', t: 'Three', d: 'Third', v: 'top', k: 'power' }
        );
      }
    });
    const N = await p.evaluate(() => FIRST_HOUR.length);
    const open = () =>
      p.evaluate(() => {
        main.textContent = '';
        firstHour(section('', '<div class="x"></div>').querySelector('.x'));
      });
    await open();
    for (let i = 0; i < N; i++) {
      const s = await p.evaluate(() => [document.querySelector('.fh .h3').textContent, !!document.querySelector('.fh .hot.on')]);
      const f = await p.evaluate(i => FIRST_HOUR[i], i);
      ok(s[0] === f.t, `step ${i + 1} shows "${s[0]}"`);
      ok(s[1] || !f.k, `step ${i + 1}: "${f.k}" is not on the view "${f.v}"`);
      await p.locator('.fh .nx').click();
      ok(await p.evaluate(i => progress.chk['first' + i].v === 1, i), 'tick ' + i);
      if (i === 0 && N > 1) {
        await open();
        ok((await p.locator('.fh .h3').innerText()) === (await p.evaluate(() => FIRST_HOUR[1].t)), 'opens where you stopped');
      }
    }
    ok(/You know the first hour/.test(await p.locator('.fh').innerText()), 'end');
    const xp = await p.evaluate(() => xpTotal());
    await p.locator('.fh .ag').click();
    ok(await p.evaluate(() => progress.chk.first0.v === 0), 'start again clears the ticks');
    for (let i = 0; i < N; i++) {
      await p.locator('.fh .nx').click();
    }
    ok((await p.evaluate(() => xpTotal())) === xp, 'XP only once');
    console.log(N, 'steps');
    await p.evaluate(() => {
      location.hash = 'a6700-setup';
    });
    await p.waitForTimeout(300);
    const wd = await p.evaluate(() => Math.min(...[...document.querySelectorAll('main .ck')].map(e => e.getBoundingClientRect().width)));
    ok(wd > 280, `setup list is only ${wd} px wide`);
  });
}

/* The right answer must not stand out by its length. */
if (part === 'recipes') {
  run(async p => {
    const r = await p.evaluate(() =>
      RECIPES.map(r => {
        const L = [r[1]].concat(r[2]).map(x => x.length);
        return [L[0] > Math.max(L[1], L[2]), L[0] < Math.min(L[1], L[2]), Math.max(...L) - Math.min(...L), r[1]];
      })
    );
    const lo = r.filter(x => x[0]).length;
    const sh = r.filter(x => x[1]).length;
    console.log('right answer longest in', lo, 'shortest in', sh, 'of', r.length, '; largest gap', Math.max(...r.map(x => x[2])));
    ok(lo <= r.length * 0.4 && sh <= r.length * 0.4, 'balance');
  });
}
