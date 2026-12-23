import { EXIF_PHOTO, OUT, go } from './lib.js';

const part = process.argv[2];
go({ n: 'flow ' + part, w: part === 'phone' ? 390 : 1200, h: 800, touch: part === 'phone' }, async (p, errs) => {
  const log = (...a) => console.log(part, ...a);
  const wait = ms => p.waitForTimeout(ms);
  if (part.startsWith('les')) {
    const [a, b] = part.slice(3).split('-').map(Number);
    const ids = await p.evaluate(() => LESSONS.map(l => l.id));
    for (const id of ids.slice(a, b)) {
      await p.evaluate(i => (location.hash = 'lesson-' + i), id);
      await wait(120);
      let g = 0;
      let seen = 0;
      while (g++ < 16) {
        const st = await p.evaluate(() => {
          const f = [...document.querySelectorAll('.foot .btn')].pop();
          const q = [...document.querySelectorAll('.lb>.opt')];
          if (document.querySelector('.lb .end') || /Lesson finished/.test(document.querySelector('.lb').textContent)) {
            return 'end';
          }
          if (q.length && f.disabled) {
            const L = LESSONS.find(l => location.hash === '#lesson-' + l.id);
            const Q = L.q.find(x => x[0] === document.querySelector('.lb h2').textContent);
            q.find(b => b.textContent === Q[1][Q[2]]).click();
            return 'q';
          }
          f.click();
          return 'n';
        });
        if (st === 'end') {
          seen = 1;
          break;
        }
        await wait(60);
      }
      if (!seen) {
        log('STUCK', id);
      }
    }
    log('done', await p.evaluate(() => [lessonsDone(), xpTotal(), Object.keys(progress.box).length, level().n].join()));
  }
  if (part === 'studio') {
    await p.evaluate(() => (location.hash = 'brief-b2'));
    await wait(2500);
    log('goals before', await p.$$eval('.goal li', l => l.map(x => x.className)));
    await p.click('.md button:nth-child(3)');
    const w = p.locator('.wh[aria-label="Shutter speed"]');
    await w.focus();
    for (let i = 0; i < 30; i++) {
      await p.keyboard.press('ArrowRight');
    }
    for (let i = 0; i < 3; i++) {
      await p.keyboard.press('ArrowLeft');
    }
    await p.click('.cam .tabs button:nth-child(2)');
    await p.click('.chip:has-text("AF-C")');
    await wait(400);
    log('goals after', await p.$$eval('.goal li', l => l.map(x => x.className)), await p.$eval('.osd .b', e => e.textContent));
    await p.click('.shut');
    await wait(1500);
    log('result', (await p.$eval('.note', e => e.textContent)).slice(0, 200));
    log('state', await p.evaluate(() => JSON.stringify([progress.brief, progress.cnt, xpTotal(), photoRoll.length])));
    await p.screenshot({ path: OUT + 'f_studio.png' });
    await p.click('.last');
    await wait(500);
    log('viewer', (await p.$eval('dialog.view', e => e.innerText)).replace(/\s+/g, ' ').slice(0, 260));
    await p.click('dialog.view .x');
    await wait(300);
    await p.click('.sc[data-s=cafe]');
    await wait(1500);
    await p.click('.shut');
    await wait(1500);
    await wait(1500);
    await p.click('.shut');
    await wait(2500);
    const r = p.locator('.alb .roll button');
    log('roll', await r.count());
    await r.nth(0).click();
    await wait(400);
    await p.locator('dialog.view .roll button').first().click();
    await wait(1800);
    log('compare', await p.locator('.cmp').count());
    await p.click('dialog.view .x');
    await wait(300);
    const bx = await p.locator('.vf canvas.v').boundingBox();
    await wait(1700);
    await p.mouse.click(bx.x + bx.width * 0.72, bx.y + bx.height * 0.8);
    await wait(300);
    log('tap focus', await p.$eval('.af', e => e.style.left + ' ' + e.style.top));
    await p.reload();
    await wait(1200);
    log('after reload xp', await p.evaluate(() => xpTotal() + ' roll ' + photoRoll.length));
  }
  if (part === 'games') {
    for (const g of ['stops', 'recipe', 'detect', 'eye', 'buttons', 'meter', 'frame', 'fox']) {
      await p.evaluate(g => {
        location.hash = 'game-' + g;
      }, g);
      await wait(300);
      const s = p.locator('.gm .btn:has-text("Start")');
      if (await s.count()) {
        await s.click();
      }
      await wait(g.match(/detect|eye|meter|frame|fox/) ? 1500 : 200);
      if (g.match(/stops|recipe|detect|eye/)) {
        for (let i = 0; i < 3; i++) {
          const o = p.locator('.choices .opt:not([disabled])');
          if (await o.count()) {
            await o.first().click();
            await wait(300);
          }
          const n = p.locator('.gm .btn');
          if (await n.count()) {
            await n.last().click();
            await wait(g.match(/detect|eye/) ? 900 : 200);
          } else {
            await wait(1300);
          }
        }
      }
      if (g === 'frame') {
        await p.click('.gm .btn');
        await wait(200);
      }
      if (g === 'fox') {
        const b = await p.locator('.stage').boundingBox();
        if (b) {
          await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.68);
          await p.mouse.down();
          await wait(2500);
          await p.mouse.up();
        }
      }
      const r = (await p.$eval('.gm', e => e.innerText)).replace(/\s+/g, ' ').slice(0, 150);
      log(g, '|', r);
      await p.screenshot({ path: OUT + `g_${g}.png`, timeout: 90000 }); // a game that moves keeps a slow computer busy
    }
    await p.evaluate(() => {
      const o = performance.now.bind(performance);
      window.__s = 0;
      performance.now = () => o() + window.__s;
      location.hash = 'game-stops';
    });
    await wait(200);
    await p.click('.gm .btn');
    await wait(300);
    await p.evaluate(() => (window.__s = 61000));
    await wait(500);
    log('timed end', (await p.$eval('.gm', e => e.innerText)).slice(0, 60).replace(/\n/g, ' '));
  }
  if (part === 'misc') {
    await p.evaluate(() => (location.hash = 'reader'));
    await wait(200);
    await p.setInputFiles('.fi', EXIF_PHOTO);
    await wait(1200);
    log('reader', (await p.$eval('.inf', e => e.innerText)).replace(/\s+/g, ' ').slice(0, 420));
    await p.screenshot({ path: OUT + 'f_reader.png' });
    await p.evaluate(() => (location.hash = 'mission-m13'));
    await wait(300);
    const d = p.locator('.mis[open]');
    for (const c of await d.locator('input[type=checkbox]').all()) {
      await c.check();
    }
    await d.locator('button').click();
    await wait(200);
    log('mission', await p.evaluate(() => JSON.stringify(progress.mis)));
    await p.evaluate(() => (location.hash = 'a6700-menu'));
    await wait(300);
    for (const t of ['Shooting tab']) {
      await p.click(`.lcd [aria-label^="${t}"]`);
    }
    await p.click('.lcd .g button:has-text("Shooting Display")');
    await p.click('.lcd .i button:has-text("Grid Line Display")');
    await wait(200);
    log('quest', (await p.$eval('.card', e => e.innerText)).replace(/\n/g, ' '));
    await p.evaluate(() => (location.hash = 'a6700'));
    await wait(300);
    await p.click('.body [data-k=fn] .f');
    log('body', (await p.$eval('.body .card', e => e.innerText)).slice(0, 60));
    await p.evaluate(() => (location.hash = 'progress'));
    await wait(200);
    const code = await p.evaluate(() => progressCode());
    await p.evaluate(() => {
      progress = blankProgress();
      saveProgress();
    });
    await p.click('.pst summary');
    await p.fill('.ta', code);
    await p.click('.rs');
    await wait(200);
    log('restored', await p.evaluate(() => Object.keys(progress.mis).length + ' missions, quests ' + questsDone()));
    await p.click('.wipe');
    await p.click('.er');
    await wait(200);
    log('wiped xp', await p.evaluate(() => xpTotal()));
    await p.evaluate(() => {
      progress.les.tri = 1;
      saveProgress();
      location.hash = 'review';
    });
    await wait(300);
    log('review', (await p.$eval('.lb', e => e.innerText)).slice(0, 80).replace(/\n/g, ' '));
    const m = await p.evaluate(() => {
      const a = blankProgress();
      const b = blankProgress();
      a.les = { x: 1 };
      b.les = { y: 2 };
      a.xp = { 'd1:1': 5 };
      b.xp = { 'd1:1': 9, 'd2:1': 3 };
      const o = mergeProgress(a, b);
      const z = blankProgress();
      z.ep = 1;
      return JSON.stringify([
        o.les,
        o.xp,
        Object.keys(mergeProgress(a, z).les).length,
        packProgress(mergeProgress(a, b)) === packProgress(mergeProgress(b, a))
      ]);
    });
    log('merge', m);
  }
}).catch(e => console.log('FAIL', part, e.message.slice(0, 300)));
