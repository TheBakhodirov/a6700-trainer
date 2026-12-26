/* The final job: five photos without help, one answer at the end, and a second visit. node job.js, node job.js phone */
import { OUT, go } from './lib.js';

let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400));
};
const text = (p, s) => p.evaluate(s => document.querySelector(s)?.innerText.trim() || '', s);
const open = async (p, id) => {
  await p.evaluate(id => (location.hash = 'job-' + id), id);
  await p.waitForFunction(id => document.querySelector('.stu h1')?.textContent === JOB_PHOTOS.find(j => j.id === id).t, id);
  await p.waitForFunction(() => document.querySelector('.stu .shut') && !document.querySelector('.stu .msg').textContent);
};
const shoot = async p => {
  const n = await p.locator('.stu .sc').count();
  await p.click('.stu .shut');
  await p.waitForFunction(n => document.querySelectorAll('.stu .sc').length > n, n);
};
/* The way in the hints is proved in quality.js. Here a photo with given settings is put among the taken ones, as if it had just been made. */
const deliver = (p, photos) =>
  p.evaluate(photos => {
    const job = JSON.parse(localStorage.getItem(STORE_KEY + '.job')) || { takes: {}, pick: {}, printed: [], visits: 0, answered: false };
    for (const [id, settings] of Object.entries(photos)) {
      const j = JOB_PHOTOS.find(j => j.id === id);
      const c = Sim.make({ scene: j.s, ...j.cam, ...settings });
      job.takes[id] = [{ c, i: window.THUMB, e: 'f/2, 1/60 s, ISO 100, 24 mm', s: 0, t: 1, id: 'test' + id, f: 0, v: 3 }];
      job.pick[id] = 'test' + id;
    }
    localStorage.setItem(STORE_KEY + '.job', JSON.stringify(job));
  }, photos);
const GOOD = {
  breakfast: { mode: 'A', N: 6, area: 'spot', fx: 0.781, fy: 0.212 },
  ride: { mode: 'S', T: 15, pan: true, af: 'C', f: 35 },
  snow: { mode: 'A', N: 6, f: 85, wb: 2, ec: 5 },
  gorge: { mode: 'A', N: 21, auto: false, S: 0, tripod: true, nd: 6, ec: -3 },
  night: { mode: 'A', N: 24, auto: false, S: 0, tripod: true, ec: -3 }
};
const thumb = p =>
  p.addInitScript(() => {
    window.THUMB = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  });

if (process.argv[2] === 'phone') {
  for (const [w, h] of [
    [390, 844],
    [390, 664],
    [844, 390]
  ]) {
    await go({ n: `job ${w}x${h}`, w, h, touch: true, calm: true, hash: '#job' }, async (p, errs) => {
      await open(p, 'ride');
      const seen = s =>
        p.evaluate(s => {
          const e = [...document.querySelectorAll(s)].find(e => e.offsetParent && getComputedStyle(e).visibility === 'visible');
          if (!e) {
            return false;
          }
          const b = e.getBoundingClientRect();
          const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
          return !!at && (e.contains(at) || at.contains(e));
        }, s);
      const wish = () =>
        p.evaluate(() =>
          [...document.querySelectorAll('.stu .note .slim, .stu .goal p')].some(
            e => e.offsetParent && getComputedStyle(e).visibility === 'visible'
          )
        );
      ok('the wish can be read', await wish());
      await p.screenshot({ path: OUT + `job-${w}x${h}-wish.png` });
      await p.focus('.stu .wh:visible');
      await p.keyboard.press('ArrowRight');
      ok('also while one turns a dial', await wish());
      const tap = async s => {
        const b = await p.locator(s).boundingBox();
        await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      };
      await tap('.stu .shut');
      await p.waitForSelector('.stu .sc');
      await p.waitForTimeout(300);
      ok('one can choose the photo at once', await seen('.stu .ch'));
      await p.screenshot({ path: OUT + `job-${w}x${h}-photo.png` });
      await tap('.stu .zo');
      ok('and look at it closely', await p.isVisible('.stu .vf.z'));
      await tap('.stu .ch');
      await p.waitForFunction(() => document.querySelector('.stu h1')?.textContent === 'Breakfast');
      ok('the next open place follows', true);
      ok('no errors', !errs.length, errs);
    });
  }
} else {
  await go({ n: 'job', calm: true, hash: '#learn' }, async (p, errs) => {
    await thumb(p);
    await p.reload();
    await p.click('.step[href="#job"]');
    await p.waitForSelector('.rows a[href="#job-night"]');
    ok('the job begins with the first place', (await text(p, 'main .btn')) === 'Start: Breakfast', await text(p, 'main .btn'));
    await p.screenshot({ path: OUT + 'job-list.png', fullPage: true });

    // one place: nothing says how good the photo is
    await open(p, 'breakfast');
    const quiet = () =>
      p.evaluate(() => ({
        marks: document.querySelectorAll('.stu .goal li, .stu .res, .stu .stars, .stu .hint, .stu .shut.go').length,
        words: document.querySelector('.stu').innerText
      }));
    let q = await quiet();
    ok('only the wish is there', !q.marks && q.words.includes('ISO 800 or lower') && !q.words.includes('No camera shake'), q);
    await shoot(p);
    q = await quiet();
    ok('a photo is not judged', !q.marks && /Is this the one\?/.test(q.words) && !/sharp\.|bright/i.test(await text(p, '.stu .note')), q);
    await p.waitForTimeout(3000);
    ok('it stays until one goes on', await p.isVisible('.stu .cam.done .ch'));
    await p.screenshot({ path: OUT + 'job-photo.png' });
    await p.focus('.stu .wh[aria-label="Exposure compensation"]');
    await p.keyboard.press('ArrowRight');
    ok('a control brings the camera back', !(await p.$('.stu .cam.done')) && !(await p.$('.stu .ch')));
    await shoot(p);
    await p.click('.stu .sc:nth-child(2)');
    ok(
      'an older photo comes back',
      (await p.getAttribute('.stu .sc:nth-child(2)', 'aria-pressed')) === 'true' && (await p.isVisible('.stu .ch'))
    );
    ok('the keyboard stays there', await p.evaluate(() => document.activeElement.matches('.sc:nth-child(2)')));
    await p.click('.stu .ch');
    await p.waitForFunction(() => document.querySelector('.stu h1')?.textContent === 'On the move');
    ok('the album knows nothing yet', await p.evaluate(() => photoRoll.length === 0));
    // at most six photos wait, and the chosen one is among them
    await open(p, 'breakfast');
    for (let i = 2; i < 6; i++) {
      await shoot(p);
    }
    await p.click('.stu .shut');
    await p.waitForTimeout(2500);
    ok(
      'six photos, with the chosen one',
      (await p.locator('.stu .sc').count()) === 6 && /chosen/.test(await text(p, '.stu .scs')),
      await text(p, '.stu .scs')
    );
    // a burst gives nothing away
    await open(p, 'ride');
    await p.selectOption('.stu [data-f=drive]', 'hi');
    await p.click('.stu .shut');
    await p.waitForSelector('.pick');
    ok('a burst gives no advice', !/keep number|alike|sharp|brightness/i.test(await text(p, '.pick')), await text(p, '.pick'));

    // three good ones, two with the settings the camera had at the start
    await p.evaluate(() => (location.hash = 'job'));
    await p.waitForSelector('.rows a[href="#job-night"]');
    await deliver(p, { ...GOOD, snow: {}, night: {} });
    await p.reload();
    await p.waitForSelector('main .btn');
    ok('photos wait after a reload', (await text(p, 'main .btn')) === 'Hand in all five', await text(p, 'main .btn'));
    await p.click('main .btn');
    await p.waitForSelector('.prints article');
    ok('three are printed', (await text(p, 'h1')) === 'Three of five are printed', await text(p, 'h1'));
    const answers = await p.evaluate(() => [...document.querySelectorAll('.prints article')].map(a => /Not printed/.test(a.innerText)));
    ok('the answer names the other two', answers.join() === 'false,false,true,false,true', answers);
    ok(
      'result, album and points are kept',
      await p.evaluate(() => {
        const o = cleanProgress(JSON.parse(localStorage.getItem(STORE_KEY)));
        return o.best.job === 3 && o.best.jobfirst === 3 && photoRoll.length === 5 && !o.bdg.job;
      })
    );
    await p.waitForTimeout(500);
    await p.screenshot({ path: OUT + 'job-answer.png', fullPage: true });
    await p.evaluate(() => (location.hash = 'job-ride'));
    await p.waitForSelector('.prints article');
    ok('no camera while the answer is there', await p.evaluate(() => location.hash === '#job' && !document.querySelector('.stu')));

    // the second visit
    await p.click('.back');
    ok(
      'only the two are open',
      (await p.locator('.rows a').count()) === 2 && (await text(p, 'main .btn')) === 'Go on: First snow',
      await text(p, 'main .btn')
    );
    await deliver(p, { snow: GOOD.snow, night: GOOD.night });
    await p.reload();
    await p.waitForSelector('main .btn');
    await p.click('main .btn');
    await p.waitForSelector('.prints article');
    ok('all five are printed', (await text(p, 'h1')) === 'All five are printed', await text(p, 'h1'));
    const end = await p.evaluate(() => [progress.best.job, progress.best.jobfirst, !!progress.bdg.job, photoRoll.length]);
    ok('with a milestone, and the first visit stays three', end.join() === '5,3,true,7', end);
    await p.evaluate(() => (location.hash = 'learn'));
    await p.waitForSelector('.step.d[href="#job"]');
    ok('Learn says so', /All printed/.test(await text(p, '.step[href="#job"]')));
    await p.evaluate(() => (location.hash = 'job'));
    await p.click('.new');
    ok(
      'a new job begins empty',
      (await text(p, 'main .btn')) === 'Start: Breakfast' && /Your best: 5 of 5/.test(await text(p, '.pg')),
      await text(p, '.pg')
    );

    // damaged storage
    for (const text of [
      'x',
      '[]',
      '{"takes":{"snow":[{"c":{"scene":"cafe"},"i":"data:image/"},null,5]},"pick":{"snow":"a"},"answered":1,"visits":-3,"printed":7}'
    ]) {
      await p.evaluate(t => localStorage.setItem(STORE_KEY + '.job', t), text);
      await p.reload();
      await p.waitForSelector('.rows a[href="#job-night"]');
      ok('damaged photos are left out', (await p.locator('.rows a').count()) === 5);
    }
    await p.evaluate(() => startOver());
    ok('Start over clears it', await p.evaluate(() => localStorage.getItem(STORE_KEY + '.job') === null && !progress.best.job));
    ok('no errors', !errs.length, errs);
  });
}
process.exitCode = bad ? 1 : 0;
