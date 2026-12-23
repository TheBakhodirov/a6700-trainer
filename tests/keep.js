// Backup files, the offline copy the page builds itself, Start over, and the "not saving" notice.
import fs from 'node:fs';
import { DIST, OUT, launch, serve } from './lib.js';

const D = DIST + '/';
const O = OUT;
let bad = 0;
const ok = (n, c, x) => {
  if (!c) {
    bad++;
  }
  console.log(c ? 'ok  ' : 'FAIL', n, x === undefined ? '' : x);
};
(async () => {
  const blocked = new Set();
  const site = await serve('artifact', blocked);
  const U = site.url;
  const b = await launch();
  const errs = [];
  const page = async (url, o) => {
    o = o || {};
    const c = await b.newContext({ viewport: { width: o.w || 1000, height: o.h || 800 }, offline: !!o.off, acceptDownloads: true });
    await c.addInitScript(
      o => {
        window.SIMQ = 1;
        if (o.noStore) {
          Storage.prototype.setItem = () => {
            throw Error('full');
          };
        }
        if (o.noStore) {
          window.canSave = false;
        }
        if (o.live) {
          window.claude = {
            use: async n =>
              n === 'downloads' && o.live !== 'none'
                ? {
                    save: async x => {
                      if (o.live === 'declined') {
                        throw Object.assign(Error('no'), { code: 'declined' });
                      }
                      window.__f = { n: x.filename, d: typeof x.data === 'string' ? x.data : await x.data.text() };
                      return { status: 'saved' };
                    }
                  }
                : null
          };
        }
      },
      { live: o.live, noStore: o.noStore }
    );
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('request', r => {
      if (o.off && !/^(file|data|blob):/.test(r.url())) {
        errs.push('NET ' + r.url());
      }
    });
    await p.goto(url);
    return p;
  };
  const go = (p, h) =>
    p
      .evaluate(h => {
        location.hash = h;
      }, h)
      .then(() => p.waitForTimeout(250));
  // 1. the live page builds the offline copy
  const L = await page(U, { live: 'yes' });
  await go(L, 'studio');
  await L.waitForTimeout(1500);
  await L.click('.shut');
  await L.waitForTimeout(1200);
  await L.evaluate(() => {
    progress.les.tri = 4;
    progress.brief.b1 = 2;
    progress.mis.m1 = { d: dayKey(), n: 'Læring ✓ <b>', c: [0], t: 1 };
    progress.real.r1 = { d: '', n: 'x', c: [1], t: 5 };
    progress.set.own = 1;
    saveProgress();
  });
  await go(L, 'progress');
  await L.click('.of');
  await L.waitForFunction(() => /Saved|chat/.test(document.querySelector('.os').textContent));
  const built = await L.evaluate(() => window.__f);
  ok(
    'offline copy built by the page',
    built.n === 'a6700-trainer-offline.html' && built.d.length > 2e6,
    (built.d.length / 1048576).toFixed(2) + ' MB | ' + (await L.$eval('.os', e => e.textContent))
  );
  ok('same bytes as the build script', built.d === fs.readFileSync(D + 'a6700-trainer-offline.html', 'utf8'));
  fs.writeFileSync(O + 'built.html', built.d);
  await L.click('.bk .sv');
  await L.waitForTimeout(300);
  const bk = await L.evaluate(() => window.__f);
  ok(
    'backup file saved',
    /^a6700-trainer-backup-\d{4}-\d\d-\d\d\.txt$/.test(bk.n),
    bk.n + ' ' + bk.d.length + ' | ' + (await L.$eval('.bk .st', e => e.textContent))
  );
  fs.writeFileSync(O + bk.n, bk.d);
  await L.screenshot({ path: O + 'k_live.png', fullPage: true });
  // 2. open it with the network off and restore there
  const F = await page('file://' + O + 'built.html', { off: 1 });
  for (const r of ['today', 'brief-b4', 'lesson-persp', 'game-frame', 'reader', 'pocket', 'real']) {
    await go(F, r);
    await F.waitForTimeout(800);
    const m = await F.evaluate(() =>
      document.body.innerText.match(/did not load|did not start|Something went wrong|Ask Claude|claude\.ai/)
    );
    ok('offline ' + r, !m, m && m[0]);
  }
  await go(F, 'progress');
  ok(
    'offline page says so',
    /offline copy/.test(await F.$eval('.keep h2', e => e.textContent)) &&
      !(await F.locator('.of').count()) &&
      !/sync/i.test(await F.$eval('main', e => e.innerText))
  );
  await F.setInputFiles('.bf', O + bk.n);
  await F.waitForTimeout(500);
  ok(
    'backup restored offline',
    await F.evaluate(
      () =>
        progress.les.tri === 4 &&
        progress.brief.b1 === 2 &&
        progress.mis.m1.n === 'Læring ✓ <b>' &&
        progress.set.own === 1 &&
        photoRoll.length === 1
    ),
    await F.$eval('.bk .st', e => e.textContent)
  );
  ok(
    'real camera progress restored',
    await F.evaluate(() => !!(progress.real.r1 && progress.real.r1.n === 'x')),
    'needs merge() from the engine branch'
  );
  await F.reload();
  ok('still there after reload', await F.evaluate(() => progress.les.tri === 4 && photoRoll.length === 1));
  await go(F, 'studio');
  ok('roll shown', (await F.locator('.roll img').count()) === 1);
  await go(F, 'progress');
  await F.screenshot({ path: O + 'k_off.png', fullPage: true });
  // 3. backup made offline, opened on a fresh live page; without the roll
  await F.evaluate(() => {
    progress.les.why = 2;
    saveProgress();
  });
  await F.uncheck('.wr');
  const [dl] = await Promise.all([F.waitForEvent('download'), F.click('.bk .sv')]);
  await dl.saveAs(O + 'off-backup.txt');
  ok('offline copy saves a file', /^a6700-trainer-backup/.test(dl.suggestedFilename()), await F.$eval('.bk .st', e => e.textContent));
  const M = await page(U, { live: 'yes' });
  await go(M, 'progress');
  await M.setInputFiles('.bf', O + 'off-backup.txt');
  await M.waitForTimeout(400);
  ok(
    'opened on the live page, roll left out',
    await M.evaluate(() => progress.les.why === 2 && progress.les.tri === 4 && !photoRoll.length)
  );
  // 4. codes, old and broken
  const old = Buffer.from(
    JSON.stringify({
      v: 1,
      ep: 3,
      les: { press: 3 },
      box: {},
      xp: { 'a:2026-01-01': 50 },
      act: {},
      mis: {},
      best: { stops: 9 },
      brief: {},
      chk: {},
      bdg: {},
      cnt: {},
      set: { snd: 0 }
    })
  ).toString('base64');
  await M.click('.pst summary');
  await M.fill('.ta', 'abc123');
  await M.click('.rs');
  ok(
    'broken code refused, text kept',
    /not complete/.test(await M.$eval('.bk .st', e => e.textContent)) && (await M.inputValue('.ta')) === 'abc123'
  );
  await M.fill('.ta', old.slice(0, 60) + '\n' + old.slice(60));
  await M.click('.rs');
  await M.waitForTimeout(200);
  ok(
    'old code restores',
    await M.evaluate(() => progress.les.press === 3 && progress.les.tri === 4 && progress.best.stops === 9 && progress.set.snd === 1)
  );
  fs.writeFileSync(O + 'junk.txt', 'hello');
  await M.setInputFiles('.bf', O + 'junk.txt');
  await M.waitForTimeout(200);
  ok(
    'wrong file refused',
    /not a trainer backup/.test(await M.$eval('.bk .st', e => e.textContent)),
    await M.$eval('.bk .st', e => e.textContent)
  );
  fs.writeFileSync(O + 'plain.json', JSON.stringify({ v: 1, les: { iso: 1 } }));
  await M.setInputFiles('.bf', O + 'plain.json');
  await M.waitForTimeout(200);
  ok('plain JSON accepted', await M.evaluate(() => progress.les.iso === 1));
  await M.evaluate(
    () =>
      (navigator.clipboard.writeText = async () => {
        throw Error('no');
      })
  );
  await M.click('.bk .cp');
  ok('copy refused: code is shown', (await M.$eval('.cd textarea', e => JSON.parse(atob(e.value)).v)) === 1);
  // 5. where saving cannot work
  for (const [k, miss] of [
    ['none', ''],
    ['declined', ''],
    ['yes', 'offline.json'],
    ['yes', 'scenes/sea.js']
  ]) {
    const N = await page(U, { live: k });
    await go(N, 'progress');
    blocked.add(miss);
    await N.click('.of');
    await N.waitForFunction(() => !document.querySelector('.of').disabled, null, { timeout: 9000 });
    blocked.clear();
    ok('offline copy, ' + k + ' ' + miss, await N.$eval('.os', e => e.classList.contains('bad')), await N.$eval('.os', e => e.textContent));
    if (!miss) {
      await N.click('.bk .sv');
      await N.waitForTimeout(200);
      console.log('     backup:', await N.$eval('.bk .st', e => e.textContent));
    }
    await N.context().close();
  }
  // 6. start over
  await M.evaluate(() => {
    localStorage.setItem(STORE_KEY + '.at', '{"id":"tri","i":2,"r":0}');
    photoRoll = [{ c: { scene: 'cafe' }, i: 'data:image/png;base64,', e: '', s: 1 }];
    saveRoll();
    route();
  });
  await M.click('.wipe');
  ok(
    'asks first',
    (await M.isVisible('.wp')) &&
      /other device/.test(await M.$eval('.wp', e => e.textContent)) &&
      (await M.evaluate(() => progress.les.tri === 4))
  );
  await M.click('.no');
  ok('keep my progress', !(await M.isVisible('.wp')) && (await M.evaluate(() => progress.les.tri === 4)));
  await M.click('.wipe');
  await M.locator('.wp').screenshot({ path: O + 'k_wipe.png' });
  const e0 = await M.evaluate(() => progress.ep);
  await M.click('.wp .sv');
  await M.waitForTimeout(150);
  await M.click('.er');
  await M.waitForTimeout(300);
  ok(
    'erased, lesson place too',
    await M.evaluate(
      e0 =>
        !Object.keys(progress.les).length &&
        !photoRoll.length &&
        !localStorage.getItem(STORE_KEY + '.at') &&
        progress.ep === e0 + 1 &&
        location.hash === '#today',
      e0
    )
  );
  // 7. a browser that stores nothing
  const Q = await page(U, { noStore: 1, w: 390 });
  ok('notice on Today', /not keeping/.test(await Q.$eval('main', e => e.innerText)));
  await Q.screenshot({ path: O + 'k_nosave.png' });
  await go(Q, 'progress');
  ok(
    'notice on Progress',
    /not keeping/.test(await Q.$eval('main', e => e.innerText)) && !/is saved in this browser/.test(await Q.$eval('main', e => e.innerText))
  );
  console.log(bad ? bad + ' FAILED' : 'all fine', 'errors:', errs.length ? [...new Set(errs)] : 0);
  await b.close();
  site.close();
})().catch(e => {
  console.log('FAIL', e.message.slice(0, 400));
  process.exit(1);
});
