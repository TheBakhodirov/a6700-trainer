/* Help in the Studio: hints in two steps, briefs without help, comparing the last two photos, and a comment that one sees after a photo on a phone. node hints.js, node hints.js phone */
import { OUT, go } from './lib.js';

let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400));
};
const words = p => p.evaluate(() => document.querySelector('.stu .note').innerText.trim());
const brief = (p, id) => p.evaluate(id => (({ i, h }) => ({ i, h }))(BRIEFS.find(b => b.id === id)), id);
const ticks = p => p.evaluate(() => document.querySelectorAll('.stu .goal li.y').length);
const ready = p => p.waitForFunction(() => document.querySelector('.stu .shut') && !document.querySelector('.stu .msg').textContent);
/* Takes a photo and waits until it is in the album. */
const photo = async (p, press) => {
  const n = await p.evaluate(() => photoRoll.length);
  await press();
  await p.waitForFunction(n => photoRoll.length > n, n);
  await p.waitForTimeout(300);
};
const turn = async (p, name, key, times) => {
  await p.focus(`.stu .wh[aria-label="${name}"]`);
  for (let i = 0; i < times; i++) {
    await p.keyboard.press(key);
  }
  await p.waitForTimeout(300);
};

if (process.argv[2] === 'phone') {
  for (const [w, h] of [
    [390, 844],
    [390, 664],
    [844, 390]
  ]) {
    await go({ n: `hints ${w}x${h}`, w, h, touch: true, calm: true, hash: '#brief-b4' }, async p => {
      await ready(p);
      const tap = async s => {
        const b = await p.locator(s).boundingBox();
        await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      };
      // whoever looks for the other settings moves the page, and the words go under the picture
      await p.evaluate(() => {
        const note = document.querySelector('.stu .note').getBoundingClientRect();
        const top = innerWidth > innerHeight ? 0 : document.querySelector('.stu .vf').getBoundingClientRect().height;
        scrollBy({ top: note.bottom - top, behavior: 'instant' });
      });
      await p.waitForTimeout(200);
      await photo(p, () => tap('.stu .shut'));
      await p.waitForTimeout(300);
      const seen = await p.evaluate(() =>
        [0, 1].map(part => {
          const line = document.createRange();
          line.selectNodeContents(document.querySelector('.stu .note'));
          const b = line.getBoundingClientRect();
          const at = document.elementFromPoint(b.x + 8, part ? b.bottom - 5 : b.y + 5);
          return !!at && !!at.closest('.note');
        })
      );
      ok('the comment is on the screen', seen.every(Boolean), seen);
      const { i } = await brief(p, 'b4');
      await tap('.stu .hint:visible');
      await p.waitForTimeout(200);
      ok('a finger reaches the hint', (await words(p)).includes(i), await words(p));
      await p.screenshot({ path: OUT + `hints-${w}.png` });
    });
  }
} else {
  await go({ n: 'hints', calm: true, hash: '#brief-b1' }, async (p, errs) => {
    await ready(p);
    const { i, h } = await brief(p, 'b1');
    const shoot = () => photo(p, () => p.click('.stu .shut'));
    const hint = () => p.click('.stu .hint:visible');
    let t = await words(p);
    ok('no hint before one asks', !t.includes(i) && !t.includes(h) && t.includes('Show a hint'), t);
    await shoot();
    t = await words(p);
    ok('a miss says what is missing, no more', t.startsWith('Not yet:') && !t.includes(i) && !t.includes(h), t);
    await hint();
    t = await words(p);
    ok('first what to think about', t.startsWith('Not yet:') && t.includes(i) && !t.includes(h), t);
    ok('the keyboard stays there', await p.evaluate(() => document.activeElement.matches('.hint')));
    await p.keyboard.press('Enter');
    t = await words(p);
    ok('then the settings', !t.includes(i) && t.includes(h) && !t.includes('Show'), t);
    await shoot();
    ok('the hint stays for the next photo', (await words(p)).includes(h), await words(p));

    // without help
    await p.evaluate(() => (location.hash = 'brief-b4'));
    await p.waitForSelector('.briefs [aria-current][href="#brief-b4"]');
    await p.evaluate(() => (location.hash = 'brief-b1'));
    await p.waitForSelector('.briefs [aria-current][href="#brief-b1"]');
    await ready(p);
    await p.waitForTimeout(300);
    ok('the goals follow the dials with help', (await ticks(p)) > 0);
    await p.click('.stu .al');
    ok('nothing is marked without help', (await ticks(p)) === 0 && !(await p.isVisible('.stu .hint')), await words(p));
    await turn(p, 'Aperture', 'Home', 1);
    await turn(p, 'Aperture', 'ArrowLeft', 20);
    ok('also not while one turns', (await ticks(p)) === 0, await ticks(p));
    await shoot();
    t = await words(p);
    const n = await ticks(p);
    ok('the photo is judged', n > 0 && n < 4 && t.startsWith('Not yet:') && !(await p.isVisible('.stu .hint')), [n, t]);
    await p.waitForTimeout(2200); // the camera is ready again
    await turn(p, 'Exposure compensation', 'ArrowRight', 2);
    ok('its marks stay, and the button stays white', (await ticks(p)) === n && !(await p.$('.stu .shut.go')), await ticks(p));
    await shoot();
    t = await words(p);
    ok('met without help', t.startsWith('Brief met without help.') && (await ticks(p)) === 4, [t, await ticks(p)]);
    const list = await p.evaluate(() => [
      document.querySelector('.bn').textContent,
      document.querySelector('.briefs [href="#brief-b1"] .e').textContent,
      cleanProgress(JSON.parse(JSON.stringify(progress))).chk['alone-b1'],
      cleanProgress(JSON.parse(JSON.stringify(progress))).set.alone
    ]);
    ok(
      'the list says so, and it is kept',
      /1 without help/.test(list[0]) && /Without help/.test(list[1]) && list[2]?.v === 1 && list[3],
      list
    );
    await p.screenshot({ path: OUT + 'hints-alone.png' });
    await p.waitForTimeout(2200);
    await p.click('.stu .al');
    ok('with help the goals are marked again', (await ticks(p)) === 4 && !!(await p.$('.stu .shut.go')), await ticks(p));

    // a burst without help: the trainer does not say which photo it would keep
    await p.click('.stu .al');
    await p.selectOption('.stu [data-f=drive]', 'hi');
    await p.click('.stu .shut');
    await p.waitForSelector('.pick');
    const pick = await p.evaluate(() => [
      document.querySelector('.pick').innerText,
      [...document.querySelectorAll('.pick .few button')].findIndex(b => b.getAttribute('aria-pressed') === 'true')
    ]);
    ok('one chooses alone', !/keep number|alike|sharp|brightness/i.test(pick[0]) && pick[1] === 0, pick);

    // two photos of one place: the second one offers to compare them
    await p.click('.pick .none');
    await p.click('.stu .fr');
    await p.click('.sc[data-s=sea]');
    await p.waitForFunction(() => Sim.isLoaded('sea') && !document.querySelector('.stu .msg').textContent);
    await p.selectOption('.stu [data-f=drive]', 'single');
    await shoot();
    ok('one photo has nothing to compare with', !(await p.$('.stu .cmpb')), await words(p));
    await p.waitForTimeout(2200);
    await turn(p, 'Aperture', 'ArrowRight', 6);
    await shoot();
    await p.click('.stu .cmpb');
    await p.waitForSelector('dialog.view .cmp');
    const both = await p.$$eval('dialog.view .cmp span', l => l.map(e => e.textContent));
    const newest = await p.evaluate(() => photoRoll.slice(0, 2).map(q => q.e));
    ok('the last two stand beside each other', both.join('|') === newest.join('|') && both[0] !== both[1], [both, newest]);
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog.view', { state: 'detached' });
    ok('and the keyboard comes back', await p.evaluate(() => document.activeElement.matches('.cmpb')));
    ok('no errors', !errs.length, errs);
  });
}
process.exitCode = bad ? 1 : 0;
