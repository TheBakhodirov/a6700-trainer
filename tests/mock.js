import { EXIF_PHOTO, launch, serve } from './lib.js';

/* On a busy computer the first sync takes longer, so wait for what should happen and not for a fixed time. */
async function until(done, most = 30000) {
  const end = Date.now() + most;
  while (!(await done()) && Date.now() < end) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

(async () => {
  const site = await serve();
  const b = await launch();
  let store = null;
  let writes = 0;
  const subs = [];
  const mk = async (n, pre) => {
    const c = await b.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' });
    await c.exposeFunction('__set', d => {
      store = d;
      writes++;
      subs.forEach(p => p.evaluate(d => window.__cb && window.__cb(d), d).catch(() => {}));
    });
    await c.exposeFunction('__get', () => store);
    await c.addInitScript(pre => {
      window.SIMQ = 1;
      if (pre) {
        localStorage.setItem('a6700trainer.v1', JSON.stringify(pre));
      }
      const snap = d => ({ exists: !!d, metadata: { fromCache: false }, data: () => Object.freeze({ ...d }) });
      const doc = p => ({
        onSnapshot(cb) {
          window.__cb = d => cb(snap(d));
          cb({ exists: false, metadata: { fromCache: true }, data: () => undefined });
          setTimeout(async () => cb(snap(await window.__get())), 300);
          return () => {};
        },
        set: async d => {
          window.__path = p;
          await window.__set(d);
        }
      });
      const sample = Object.assign(
        async (q, o) => {
          window.__q = [q.slice(0, 60), o.images && o.images[0].size];
          o.onText && o.onText({ text: 'Nice' });
          return { text: 'Nice light. <b>x</b>', truncated: false };
        },
        { limits: async () => ({ images: true }) }
      );
      const N = {
        db: { doc },
        user: { id: async () => 'u1' },
        sample,
        downloads: {
          save: async o => {
            window.__dl = o.filename;
          }
        }
      };
      window.claude = { use: async n => N[n] || null };
    }, pre);
    const p = await c.newPage();
    p.on('pageerror', e => console.log(n, 'ERR', e.message));
    await p.goto(site.url);
    subs.push(p);
    return p;
  };
  const base = { v: 1, ep: 0, set: { snd: 0 } };
  const A = await mk('A', { ...base, les: { why: 3 }, xp: { 'a:2026-12-22': 30 } });
  await until(() => writes);
  console.log('A wrote', writes, JSON.parse(store.data).les, await A.evaluate(() => [window.__path, cloudState]));
  const B = await mk('B', { ...base, les: { press: 2 }, xp: { 'b:2026-12-22': 10 }, set: { snd: 1 } });
  const lessonsSeen = page => page.evaluate(() => Object.keys(progress.les).length);
  await until(async () => (await lessonsSeen(A)) > 1 && (await lessonsSeen(B)) > 1);
  let quietSince = Date.now();
  let seen = writes;
  await until(() => {
    if (writes !== seen) {
      seen = writes;
      quietSince = Date.now();
    }
    return Date.now() - quietSince > 6000;
  });
  console.log(
    'after B: writes',
    writes,
    JSON.parse(store.data).les,
    'A sees',
    await A.evaluate(() => [Object.keys(progress.les).join(), xpTotal(), progress.set.snd]),
    'B sees',
    await B.evaluate(() => [Object.keys(progress.les).join(), xpTotal(), progress.set.snd])
  );
  const w0 = writes;
  await A.waitForTimeout(3500);
  console.log('idle writes', writes - w0);
  await A.evaluate(() => (location.hash = 'reader'));
  await A.setInputFiles('.fi', EXIF_PHOTO);
  await A.waitForTimeout(900);
  await A.click('.cl .btn');
  await A.waitForTimeout(500);
  console.log('critique', await A.$eval('.an', e => e.textContent + ' | tags ' + e.children.length), await A.evaluate(() => window.__q));
  await A.evaluate(() => (location.hash = 'progress'));
  await A.waitForTimeout(300);
  await A.click('.bk .sv');
  await A.waitForTimeout(200);
  console.log('download', await A.evaluate(() => window.__dl));
  await A.evaluate(() => (location.hash = 'studio'));
  await A.waitForTimeout(1200);
  await A.click('.shut');
  await A.waitForTimeout(1200);
  await A.waitForTimeout(1600);
  const q = await A.locator('.vf canvas.v').boundingBox();
  await A.mouse.click(q.x + q.width * 0.8, q.y + q.height * 0.62);
  await A.waitForTimeout(200);
  console.log('tap after shot', await A.$eval('.af', e => e.style.left + ' ' + e.style.top));
  await A.evaluate(() => (location.hash = 'lesson-tri'));
  await A.waitForTimeout(200);
  await A.evaluate(() => [...document.querySelectorAll('.foot .btn')].pop().click());
  await A.waitForTimeout(200);
  await A.reload();
  await A.waitForTimeout(1500);
  console.log('lesson resumes at widget', await A.locator('.lb .cam').count());
  await b.close();
  site.close();
})().catch(e => {
  console.log('FAIL', e.message.slice(0, 300));
  process.exit(1); // the browser is still open and would keep this running
});
