import { DIST, launch } from './lib.js';

(async () => {
  const b = await launch();
  const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, offline: true });
  const p = await c.newPage();
  const e = [];
  p.on('pageerror', x => e.push(x.message));
  p.on('console', m => m.type() == 'error' && e.push(m.text()));
  p.on('request', r => {
    if (!/^(file|data|blob):/.test(r.url())) {
      e.push('NET ' + r.url());
    }
  });
  await p.addInitScript(() => {
    window.SIMQ = 1;
  });
  await p.goto('file://' + DIST + '/a6700-trainer-offline.html');
  for (const r of ['today', 'brief-b4', 'brief-b5', 'lesson-persp', 'game-frame', 'game-fox', 'lesson-afsc', 'lesson-thirds']) {
    await p.evaluate(r => (location.hash = r), r);
    await p.waitForTimeout(1200);
    const m = await p.evaluate(() => document.body.innerText.match(/did not load|Something went wrong/)?.[0] || 'ok');
    console.log('offline', r, m);
  }
  await p.evaluate(() => {
    progress.les.why = 1;
    saveProgress();
  });
  await p.reload();
  console.log('offline saved after reload', await p.evaluate(() => progress.les.why));
  console.log('offline errors', e.length ? e : 0);
  await b.close();
})().catch(e => console.log('FAIL', e.message));
