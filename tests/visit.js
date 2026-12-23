// What a visitor does over time: today's set, a new day, leaving a brief, extra practice, going back in a quiz, odd photos, a broken page, headings and titles.
import { go } from './lib.js';

let bad = 0;
const ok = (n, c, x) => {
  if (!c) {
    bad++;
  }
  if (!c || process.env.V) {
    console.log(c ? 'ok  ' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x));
  }
};
go({ n: 'visit', w: 1000, h: 800 }, async (p, errs, c) => {
  const wait = ms => p.waitForTimeout(ms);
  const go = async h => {
    await p.evaluate(h => {
      location.hash = h;
    }, h);
    await wait(120);
  };
  const E = (f, a) => p.evaluate(f, a);
  const DAY = 864e5;
  await p.addInitScript(() => {
    const D = Date;
    window.__o = +(sessionStorage.__o || 0);
    window.Date = class extends D {
      constructor(...a) {
        a.length ? super(...a) : super(D.now() + window.__o);
      }
      static now() {
        return D.now() + window.__o;
      }
    };
  });
  await p.reload();
  await wait(300);
  // today's set: opening writes nothing, picks stay, bonus comes at once
  ok(
    'opening Today writes no day record',
    await E(() => !progress.chk.day && !JSON.parse(localStorage.getItem(STORE_KEY) || '{"chk":{}}').chk.day)
  );
  const p1 = await E(() => [dailyPlan().m, dailyPlan().b]);
  await E(() => {
    progress.les.tri = 1;
    progress.brief[BRIEFS.find(b => b.id !== dailyPlan().b).id] = 1;
    saveProgress();
  });
  await p.reload();
  await wait(200);
  ok('picks stay after a reload', JSON.stringify(p1) === JSON.stringify(await E(() => [dailyPlan().m, dailyPlan().b])));
  ok(
    'fresh device keeps the ticks of the other',
    await E(() => {
      const phone = blankProgress();
      phone.chk.day = { d: dayKey(), v: 1, t: Date.now(), m: 'm1', b: 'b1', a: 1, bd: 1 };
      const o = mergeProgress(progress, phone);
      return o.chk.day.a === 1 && o.chk.day.bd === 1;
    })
  );
  const x = await E(() => {
    const a = xpTotal();
    markDone('a');
    markDone('bd');
    const b = xpTotal();
    markDone('md');
    return [b - a, xpTotal() - b, JSON.parse(localStorage.getItem(STORE_KEY)).chk.day.x];
  });
  ok('bonus is saved at once', x[0] === 0 && x[1] === 15 && x[2] === 1, x);
  ok(
    'bonus only once',
    await E(() => {
      const a = xpTotal();
      markDone('md');
      route();
      return xpTotal() === a;
    })
  );
  await go('today');
  ok(
    'three done',
    (await p.locator('.day.dn').count()) === 2 && /Photo, review and mission done today/.test(await p.$eval('main', e => e.innerText))
  );
  await E(d => {
    window.__o += d;
    document.dispatchEvent(new Event('visibilitychange'));
  }, DAY);
  await wait(200);
  ok('a page left open shows the new day', (await p.locator('.day.dn').count()) === 0);
  await E(() => {
    progress.chk.day = { d: dayKey(), v: 1, t: Date.now(), m: 'gone', b: 'gone', a: 1 };
    route();
  });
  ok(
    'missing brief and mission are replaced, tick stays',
    (await p.locator('.day').count()) === 3 && (await p.locator('.day.dn').count()) === 1
  );
  // studio: the same brief opens again, without extra history
  await go('learn');
  await go('studio');
  await wait(500);
  await go('brief-b1');
  await wait(500);
  const h0 = await E(() => history.length);
  await p.click('.fr');
  await wait(150);
  ok('address follows', await E(() => location.hash === '#studio' && document.title.startsWith('Studio')));
  await E(() => document.querySelector('.briefs a[href="#brief-b1"]').click());
  await wait(300);
  ok('same brief opens again', (await p.locator('.goal').count()) === 1);
  await p.click('.sc[data-s=cafe]');
  await wait(200);
  ok(
    'changing the scene leaves the brief',
    await E(
      () =>
        location.hash === '#studio' &&
        !document.querySelector('.goal') &&
        document.querySelector('.sc[data-s=cafe]').getAttribute('aria-pressed') === 'true'
    )
  );
  ok('history grew only by the reopened brief', (await E(h => history.length - h, h0)) <= 1);
  await E(() => history.back());
  await wait(300);
  ok('Back works', await E(() => location.hash !== '#brief-b1' || document.querySelector('.goal') != null), await E(() => location.hash));
  // review timing
  const r = await E(() => {
    const k = 'tri:0';
    const o = [];
    delete progress.box[k];
    for (let i = 0; i < 5; i++) {
      answerQuestion(k, true);
      o.push(progress.box[k].b);
    }
    answerQuestion(k, false);
    o.push(progress.box[k].d === addDays(dayKey(), 1) && progress.box[k].b === 0);
    progress.box[k] = { b: 2, d: dayKey(), t: 1 };
    answerQuestion(k, true);
    o.push(progress.box[k].b, progress.box[k].d === addDays(dayKey(), 21));
    return o;
  });
  ok('extra practice does not push questions away', JSON.stringify(r) === '[0,0,0,0,0,true,3,true]', r);
  // quiz: back and reload do not count twice
  await E(() => {
    delete progress.les.tri;
    for (const k in progress.box) {
      if (k.startsWith('tri')) {
        delete progress.box[k];
      }
    }
    saveProgress();
  });
  await go('lesson-tri');
  const C = await E(() => lessonById('tri').cards.length);
  const Q = await E(() => lessonById('tri').q.length);
  const next = () => E(() => [...document.querySelectorAll('.foot .btn')].pop().click());
  const right = () =>
    E(() => {
      const q = lessonById('tri').q.find(q => q[0] === document.querySelector('.lb h2').textContent);
      const b = [...document.querySelectorAll('.lb .opt')].find(b => b.textContent === q[1][q[2]]);
      if (!b.disabled) {
        b.click();
      }
    });
  for (let i = 0; i < C; i++) {
    await next();
    await wait(40);
  }
  await right();
  await next();
  await wait(40);
  await E(() => document.querySelector('.foot .btn').click());
  await wait(60);
  ok(
    'answered question comes back solved',
    await E(() => document.querySelectorAll('.lb .opt:disabled').length > 1 && !!document.querySelector('.lb .why'))
  );
  await p.reload();
  await wait(200);
  await right();
  await next();
  await wait(40);
  const x0 = await E(() => xpTotal());
  for (let i = 1; i < Q; i++) {
    await right();
    await next();
    await wait(40);
  }
  const t = await p.$eval('.lb', e => e.innerText);
  ok('first try count is right', t.includes(`${Q} of ${Q} right`), t.slice(0, 80));
  ok('XP counted once', (await E(x => xpTotal() - x, x0)) === 15 + 3 * Q);
  ok(
    'level and next lesson shown',
    (await p.locator('.les .lv .bar').count()) === 1 && /^Next: /.test(await p.$eval('.foot .btn:last-child', e => e.textContent))
  );
  // sync does not disturb
  await go('progress');
  await p.click('.pst summary');
  await p.fill('.ta', 'half a co');
  await E(() => {
    progress.les.iso = 1;
    progress.xp.z = 50;
    onChange();
  });
  ok('typing survives a sync', (await p.inputValue('.ta')) === 'half a co' && (await E(() => document.activeElement.className === 'ta')));
  await E(() => document.activeElement.blur());
  await E(() => onChange());
  ok(
    'then the page is up to date',
    (await E(() => document.querySelector('.big').textContent.startsWith(lessonsDone() + ' of'))) &&
      (await p.inputValue('.ta')) === 'half a co'
  );
  // odd photos
  const z = await E(() => {
    const mk = ents => {
      const n = ents.length;
      const b = new Uint8Array(400);
      const v = new DataView(b.buffer);
      b.set([69, 120, 105, 102, 0, 0, 73, 73, 42, 0], 20);
      const o = 26;
      v.setUint32(o + 4, 8, true);
      v.setUint16(o + 8, n, true);
      let d = 200;
      ents.forEach((e, i) => {
        const q = o + 10 + i * 12;
        v.setUint16(q, e[0], true);
        v.setUint16(q + 2, e[1], true);
        v.setUint32(q + 4, 1, true);
        if (e[1] === 5) {
          v.setUint32(q + 8, d, true);
          v.setUint32(o + d, e[2], true);
          v.setUint32(o + d + 4, e[3], true);
          d += 8;
        } else {
          v.setUint32(q + 8, e[2], true);
        }
      });
      return b.buffer;
    };
    return [
      readExif(
        mk([
          [0x829a, 5, 0, 0],
          [0x829d, 5, 1, 0],
          [0x8827, 3, 0]
        ])
      ),
      readExif(
        mk([
          [0x829a, 2, 65],
          [0x829d, 5, 28, 10],
          [0x8769, 4, 8]
        ])
      ),
      readExif(
        mk([
          [0x829a, 5, 1, 250],
          [0x920a, 5, 24, 1],
          [0xa405, 3, 36]
        ])
      )
    ].map(o => JSON.stringify(o));
  });
  ok('odd EXIF gives nothing, good EXIF gives values', z[0] === '{}' && z[1] === '{"n":2.8}' && z[2] === '{"t":0.004,"f":24,"f35":36}', z);
  // a page that breaks
  for (const h of ['learn', 'today']) {
    await go('games');
    await E(() => {
      window.__U = UNITS.slice();
      UNITS.length = 0;
      UNITS.push(null);
      window.__b = BRIEFS.splice(0);
      window.__m = PHONE_MISSIONS.splice(0);
    });
    await go(h);
    const m = await p.$eval('main', e => e.innerText);
    ok('broken ' + h + ' offers a way out', /went wrong/.test(m) && /Reload/.test(m) && /Go to Today/.test(m), m.slice(0, 60));
    await E(() => {
      UNITS.length = 0;
      UNITS.push(...window.__U);
      BRIEFS.push(...window.__b);
      PHONE_MISSIONS.push(...window.__m);
    });
    await p.click('main a[href="#today"]');
    await wait(200);
    ok('and Go to Today works', (await p.locator('.day').count()) === 3);
  }
  errs.length = 0;
  // headings, titles, focus
  const T = [];
  for (const h of [
    'learn',
    'review',
    'games',
    'game-recipe',
    'a6700-menu',
    'a6700-lenses',
    'compare',
    'lab-bag',
    'lab-first',
    'lab-jobs-2',
    'a6700-first',
    'field',
    'real',
    'reader',
    'pocket',
    'progress',
    'brief-b2',
    'lesson-ap'
  ]) {
    await go(h);
    const o = await E(() => [document.title, document.querySelectorAll('main h1').length, document.activeElement.tagName]);
    T.push(o[0].replace(' · a6700 photo trainer', ''));
    if (o[1] !== 1 || o[2] !== 'H1') {
      ok('heading and focus ' + h, false, o);
    }
  }
  ok('every page has its own title', new Set(T).size === T.length, T);
  // the real camera
  await go('real');
  await p.click('.sw');
  await go('today');
  ok(
    'Today suggests a real assignment',
    /Real camera/.test(await p.$eval('main', e => e.innerText)) && /First hour/.test(await p.$eval('main', e => e.innerText))
  );
  await p.click('.day[href^="#real-"]');
  await wait(200);
  const m = p.locator('.mis[open]');
  for (const q of await m.locator('input[type=checkbox]').all()) {
    await q.check();
  }
  await m.locator('input[type=text]').fill('note <b>');
  await m.locator('button').click();
  await wait(150);
  ok(
    'assignment done, saved and ticked for today',
    (await E(() => {
      const r = Object.values(progress.real)[0];
      return r.d === dayKey() && r.n === 'note <b>' && r.c.length === 3 && !!dailyPlan().md;
    })) && (await p.locator('.mis[open] .nx .btn').count()) === 1
  );
  console.log(bad ? bad + ' FAILED' : 'all fine');
}).catch(e => console.log('FAIL', e.message.slice(0, 300)));
