/* The camera in unusual orders: another scene, the full screen or an old photo in the middle of something. node orders.js */
import { go } from './lib.js';

let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400));
};
const size = { w: 1280, h: 850, hash: '#studio' };
const failed = e => {
  bad++;
  console.log('FAIL', e.message.slice(0, 400));
};

await go({ n: 'orders', ...size }, async (p, errs) => {
  const wait = ms => p.waitForTimeout(ms);
  const scene = async id => {
    await p.click(`.sc[data-s=${id}]`);
    await p.waitForFunction(s => Sim.isLoaded(s) && !document.querySelector('.stu .msg').textContent, id);
    await wait(300);
  };
  const drive = k => p.selectOption('.stu [data-f=drive]', k);
  const photos = () => p.evaluate(() => photoRoll.length);
  const small = () => p.evaluate(() => document.querySelectorAll('.pick .few button').length);
  const here = () => p.evaluate(() => document.querySelector('.sc[aria-pressed=true]').dataset.s);
  await wait(1200);

  // another scene at the moment when the last photo of a burst is drawn
  await scene('fox');
  await drive('hi');
  await p.evaluate(() => {
    const draw = Sim.draw;
    let n = 0;
    Sim.draw = (cv, c, o) => {
      const done = draw(cv, c, o);
      if (o.shot && o.q === 'live' && ++n === 4) {
        Sim.draw = draw;
        setTimeout(() => document.querySelector('.sc[data-s=portrait]').click());
      }
      return done;
    };
  });
  await p.click('.stu .shut');
  await p.waitForFunction(() => document.querySelector('.sc[aria-pressed=true]').dataset.s === 'portrait');
  await wait(700);
  ok('a burst ends with its scene', (await small()) === 0 && (await here()) === 'portrait' && (await p.isVisible('.stu .shut')), [
    await small(),
    await here()
  ]);

  // the full screen while one photo is chosen
  await scene('fox');
  await p.click('.stu .shut');
  await p.waitForSelector('.pick');
  const why = await p.evaluate(() => {
    const id = document.querySelector('.pick [aria-pressed=true]').getAttribute('aria-describedby');
    return id ? document.getElementById(id).textContent : '';
  });
  ok('a screen reader hears why this photo was chosen', /number \d/i.test(why), why);
  await p.click('.stu .fsb');
  await wait(500);
  ok('the full screen keeps the photos of a burst', (await small()) === 4, await small());
  await p.click('.stu .fsb');
  await wait(500);
  ok('and so does the way back', (await small()) === 4, await small());
  await p.click('.pick .btn:not(.q)');
  await wait(700);
  ok('one of them can still be kept', (await photos()) === 1, await photos());

  // three long exposures: the camera must not stand still between them
  await scene('night');
  await p.click('.stu .md button:has-text("M")');
  await drive('bracket1');
  await p.focus('.stu [data-f="dial T"] .wh');
  await p.keyboard.press('Home');
  for (let i = 0; i < 6; i++) {
    await p.keyboard.press('ArrowRight');
  }
  ok('8 seconds', /^8"/.test(await p.$eval('.stu .osd .b', e => e.textContent)), await p.$eval('.stu .osd .b', e => e.textContent));
  const pause = await p.evaluate(async () => {
    const said = document.querySelector('.stu .msg');
    const draw = Sim.draw;
    let from = 0;
    let longest = 0;
    Sim.draw = (cv, c, o) => {
      const done = draw(cv, c, o);
      from = o.shot && o.q === 'live' ? performance.now() : 0;
      return done;
    };
    document.querySelector('.stu .shut').click();
    while (!document.querySelector('.pick')) {
      if (from && !said.textContent) {
        longest = Math.max(longest, performance.now() - from);
      }
      await new Promise(k => setTimeout(k, 30));
    }
    Sim.draw = draw;
    return longest;
  });
  ok('long exposures of a bracket follow each other', pause < 2500, Math.round(pause));
  await p.click('.pick .btn.q');

  // the meter in M follows the clouds
  await scene('window');
  await drive('single');
  await p.focus('.stu [data-f="dial S"] .wh');
  await p.keyboard.press('Home');
  await p.keyboard.press('ArrowRight');
  const meter = () => p.$eval('.stu .osd .b', e => e.children[2].textContent);
  const seen = new Set([await meter()]);
  await p.evaluate(() => {
    const now = performance.now.bind(performance);
    window.later = 0;
    performance.now = () => now() + window.later;
  });
  for (let i = 0; i < 8 && seen.size < 2; i++) {
    await p.evaluate(() => (window.later += 4000)); // the clouds are in a hurry
    await wait(400);
    seen.add(await meter());
  }
  ok('in M the viewfinder shows what the meter reads now', seen.size > 1 && [...seen].every(t => t.startsWith('M.M. ')), [...seen]);

  ok('no page errors', !errs.length, errs);
}).catch(failed);

console.log(bad ? bad + ' FAILED' : 'all passed');
process.exit(bad ? 1 : 0);
