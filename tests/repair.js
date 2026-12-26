/* Photos to repair in the daily review. Every photo has exactly the fault it says, and its hint repairs it. Then the way through the review, and which fault comes next.
   node repair.js, node repair.js phone */
import { OUT, go } from './lib.js';

/* The settings that each hint leads to. */
const HINT = {
  f1: { fx: 0.4, fy: 0.605 },
  f2: { af: 'C' },
  f3: { eye: true },
  f4: { fx: 0.617, fy: 0.352 },
  m1: { T: 30 },
  m3: { T: 30 },
  m4: { T: 30 },
  s1: { tripod: true },
  s2: { stab: true },
  s3: { tripod: true },
  l1: { ec: 5 },
  l2: { T: 30 },
  l3: { N: 6 },
  l4: { ec: 5 }
};
let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 600));
};
/* Finished lessons, and a question that was asked a moment ago, so that nothing is due. */
const learn = (p, lessons, due) =>
  p.evaluate(
    ([lessons, due]) => {
      progress = blankProgress();
      lessons.forEach(id => (progress.les[id] = 1));
      if (!due) {
        allQuestions().forEach(q => (progress.box[q.k] = { b: 1, d: addDays(dayKey(), 3), t: 1 }));
      }
      saveProgress();
    },
    [lessons, due]
  );
const toRepair = async p => {
  await p.evaluate(() => (location.hash = 'today'));
  await p.waitForSelector('.also');
  await p.evaluate(() => (location.hash = 'review'));
  await p.waitForSelector('.lb .choices');
  for (let i = 0; i < 9 && !(await p.$('.rep')); i++) {
    await p.click('.lb .opt');
    await p.click('.lb .btn');
    await p.waitForTimeout(60);
  }
  await p.waitForFunction(() => document.querySelector('.rep') && !document.querySelector('.lb .msg').textContent);
};
const answer = (p, right) =>
  p.evaluate(right => {
    const id = REPAIRS.find(r => document.querySelector('.lb').textContent.includes(r.d)).f;
    [...document.querySelectorAll('.lb .opt')].find(b => (b.textContent === REPAIR_FAULTS[id].n) === right).click();
  }, right);
const ready = p => p.waitForFunction(() => document.querySelector('.lb .shut') && !document.querySelector('.lb .cam .msg').textContent);
const turn = async (p, name, key, times) => {
  await p.focus(`.lb .wh[aria-label="${name}"]`);
  for (let i = 0; i < times; i++) {
    await p.keyboard.press(key);
  }
  await p.waitForTimeout(300);
};
const shoot = async p => {
  await p.click('.lb .shut');
  await p.waitForSelector('.lb .res');
};
const kept = p => p.evaluate(() => cleanProgress(JSON.parse(localStorage.getItem('a6700trainer.v1'))).rep);

if (process.argv[2] === 'phone') {
  for (const [w, h] of [
    [390, 844],
    [844, 390]
  ]) {
    await go({ n: `repair ${w}x${h}`, w, h, touch: true, calm: true, hash: '#today' }, async (p, errs) => {
      await learn(p, ['tri']);
      await toRepair(p);
      const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok('nothing runs over the side', (await wide()) <= 0, await wide());
      await p.screenshot({ path: OUT + `repair-${w}-1.png`, fullPage: true });
      await answer(p, true);
      await p.screenshot({ path: OUT + `repair-${w}-2.png`, fullPage: true });
      await p.click('.lb .why + .btn');
      await ready(p);
      ok('nor does the camera', (await wide()) <= 0, await wide());
      await p.screenshot({ path: OUT + `repair-${w}-3.png`, fullPage: true });
      ok('no errors', !errs.length, errs);
    });
  }
} else {
  await go({ n: 'repair', calm: true, hash: '#today' }, async (p, errs) => {
    const r = await p.evaluate(async HINT => {
      const out = [];
      const FAULTS = ['focus', 'move', 'shake', 'light'];
      const failing = c => {
        const x = Sim.look(c, true);
        return FAULTS.filter((f, i) => !REPAIR_CHECKS[i][1](x));
      };
      for (const r of REPAIRS) {
        await Sim.load(r.s);
        const c = Sim.make({ scene: r.s, subj: 'main', ...r.cam });
        const f = failing(c);
        const x = Sim.look(c, true);
        if (f.join() !== r.f) {
          out.push(`${r.id} should show ${r.f}, and shows ${f.join() || 'nothing'}`);
        }
        const size = { focus: x.b.defocus * 1080, move: x.b.motion * 1080, shake: x.b.shake * 1080, light: Math.abs(x.r.off) * 3 }[r.f];
        if (size < 9) {
          out.push(`${r.id}: one can hardly see the fault, ${size.toFixed(1)}`);
        }
        if (x.rev.list.find(l => l.k === 'Noise').v < 1) {
          out.push(`${r.id} is grainy as well`);
        }
        const fixed = Object.assign({}, c, HINT[r.id]);
        const left = failing(fixed);
        if (left.length) {
          const y = Sim.look(fixed, true);
          out.push(`${r.id}: the hint leaves ${left.join()} ${y.r.off} ${y.b.defocus * 1080}`);
        }
        if (Sim.look(fixed, true).rev.stars < 2) {
          out.push(`${r.id}: the hint makes a poor photo`);
        }
        if (!lessonById(r.after)) {
          out.push(`${r.id}: no lesson ${r.after}`);
        }
      }
      if (new Set(REPAIRS.map(r => r.id)).size !== REPAIRS.length) {
        out.push('an id is there twice');
      }
      if (FAULTS.join() !== Object.keys(REPAIR_FAULTS).join() || FAULTS.some(f => REPAIRS.filter(r => r.f === f).length < 3)) {
        out.push('a fault has fewer than three photos');
      }
      return out;
    }, HINT);
    ok('every photo has its one fault, and its hint repairs it', !r.length, r);

    // which one comes next
    await learn(p, ['why']);
    ok('nothing to repair before a lesson taught it', await p.evaluate(() => nextRepair() === null));
    await learn(p, ['tri']);
    const next = await p.evaluate(() => {
      const o = [];
      const now = Date.now;
      let t = now();
      Date.now = () => (t += 1000);
      o.push(nextRepair().id); // the only one that was taught by now
      answerRepair(nextRepair(), true);
      o.push(nextRepair().id); // another photo of the same fault
      answerRepair(nextRepair(), true);
      o.push(progress.rep.light.b); // twice on one day counts once
      LESSONS.forEach(l => (progress.les[l.id] = 1));
      const seen = [];
      for (let i = 0; i < 3; i++) {
        const r = nextRepair();
        seen.push(r.f);
        answerRepair(r, r.f !== 'shake');
      }
      o.push(new Set(seen).size, seen.includes('light'));
      o.push(nextRepair().f === 'shake' || seen[2] === 'shake'); // the weakest, but not twice running
      answerRepair(
        REPAIRS.find(r => r.f === 'focus'),
        true
      );
      o.push(nextRepair().f);
      Date.now = now;
      return o;
    });
    ok('the weakest fault comes next', JSON.stringify(next) === '["l2","l3",1,3,false,true,"shake"]', next);

    // the way through a review
    await learn(p, ['tri']);
    await p.evaluate(() => (location.hash = 'progress'));
    await p.waitForSelector('.tot');
    ok('Progress says nothing yet', !(await p.$eval('main', e => e.innerText)).includes('Photos you repaired'));
    await toRepair(p);
    ok('the questions count already', await p.evaluate(() => progress.chk.day.a === 1));
    ok('four answers, nothing given away', (await p.locator('.lb .opt').count()) === 4 && !(await p.$('.lb .why')));
    await answer(p, true);
    await p.click('.lb .why + .btn');
    await ready(p);
    ok('no goal is marked before the photo', (await p.locator('.lb .goal li.y').count()) === 0);
    await turn(p, 'Shutter speed', 'ArrowRight', 7);
    ok('nor while one turns', (await p.locator('.lb .goal li.y').count()) === 0 && !(await p.$('.lb .shut.go')));
    await shoot(p);
    const text = await p.$eval('.lb', e => e.innerText);
    ok('repaired', text.includes('Repaired') && !text.includes('Brief met') && (await p.locator('.lb .goal li.y').count()) === 4, text);
    await p.screenshot({ path: OUT + 'repair-done.png', fullPage: true });
    await p.click('.rep-foot .btn');
    await p.waitForSelector('.lb .end');
    ok('the end says so', /at once/.test(await p.$eval('.lb', e => e.innerText)));
    ok('it is remembered', (await kept(p)).light?.b === 1, await kept(p));
    await p.evaluate(() => (location.hash = 'progress'));
    await p.waitForSelector('.tot');
    ok('Progress names it', /Brightness[\s\S]*Getting better/.test(await p.$eval('main', e => e.innerText)));
    await p.screenshot({ path: OUT + 'repair-progress.png', fullPage: true });

    // named wrongly, with a hint, then left
    await toRepair(p);
    await answer(p, false);
    ok('a wrong answer is explained', (await p.locator('.lb .why.n').count()) === 1 && (await p.locator('.lb .opt.y').count()) === 1);
    await p.click('.lb .why + .btn');
    await ready(p);
    await shoot(p);
    ok('a miss is no repair', !(await p.$('.rep-foot .why')) && /Not yet/.test(await p.$eval('.lb .res', e => e.innerText)));
    await p.click('.rep-foot .btn');
    ok('a hint on request', /Open the aperture/.test(await p.$eval('.rep-foot', e => e.innerText)));
    await p.click('.rep-foot .btn:visible');
    await p.waitForSelector('.lb .end');
    ok('it comes back', (await kept(p)).light?.b === 0 && /comes back/.test(await p.$eval('.lb', e => e.innerText)), await kept(p));

    // questions that are due keep their place
    await learn(p, ['tri'], true);
    await p.evaluate(() => (location.hash = 'today'));
    await p.reload(); // the plan of the day is kept while the page is open
    await p.waitForSelector('.also');
    ok('Today promises both', /questions? from lessons you finished, and a photo to repair/.test(await p.$eval('.also', e => e.innerText)));
    ok('no errors', !errs.length, errs);
  });
}
process.exitCode = bad ? 1 : 0;
