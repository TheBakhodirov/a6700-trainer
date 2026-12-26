/* Bursts, brackets and Tracking with a hand or a keyboard. node series.js <width> <height> */
import { OUT, go } from './lib.js';

const w = +(process.argv[2] || 390);
const h = +(process.argv[3] || 844);
const touch = w < 900;
let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500));
};
await go({ n: `series ${w}x${h}`, w, h, touch, hash: '#studio' }, async (p, errs) => {
  const wait = ms => p.waitForTimeout(ms);
  const few = () => p.$$eval('.pick .few button', l => l.map(b => b.getAttribute('aria-pressed')));
  const text = q => p.$eval(q, e => e.innerText.replace(/\s+/g, ' ').trim());
  const photos = () => p.evaluate(() => [photoRoll.length, progress.cnt.shot || 0]);
  const scene = async id => {
    await p.click(`.sc[data-s=${id}]`);
    await wait(900);
    await p.evaluate(() => scrollTo(0, 0));
  };
  const drive = async k => {
    const v = p.locator('.stu .vals [data-v=T]');
    if (await v.isVisible()) {
      await v.click();
    }
    await p.selectOption('.stu [data-f=drive]', k);
    await wait(150);
  };
  /* Is all of it on the screen, and is nothing in front of it? */
  const reach = q =>
    p.$$eval(q, l =>
      l.map(e => {
        const b = e.getBoundingClientRect();
        const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return [Math.round(b.width), Math.round(b.height), b.top >= 0 && b.bottom <= innerHeight + 1, !!at && (at === e || e.contains(at))];
      })
    );
  const good = l => l.length > 0 && l.every(b => b[0] >= 44 && b[1] >= 44 && b[2] && b[3]);
  await wait(1200);

  // a brief opens with a dial that turns, and with its task
  const speed = await p.evaluate(() => BRIEFS.find(b => b.cam.mode === 'S').id);
  await p.evaluate(id => (location.hash = 'brief-' + id), speed);
  await wait(1500);
  if (touch) {
    ok('in S mode the shutter dial is open', (await p.getAttribute('.stu .vals [data-v=T]', 'aria-pressed')) === 'true');
  }
  const said = await p.evaluate(id => BRIEFS.find(b => b.id === id).d, speed);
  ok('the task is to be read', (await p.innerText('.stu')).replace(/\s+/g, ' ').includes(said.replace(/\s+/g, ' ')), said);
  if (h < 500) {
    const parts = '.stu .vf canvas.v, .stu .ctl .dial.cur .wh, .stu .shut';
    const before = await reach(parts);
    ok('picture, dial and shutter button are on the screen with it', before.length === 3 && before.every(b => b[2]), before);
    await p.focus('.stu .ctl .dial.cur .wh');
    await p.keyboard.press('ArrowRight');
    ok('at the first turn the checks take its place', (await p.isVisible('.stu .goal li')) && (await p.isHidden('.stu .goal p')));
    ok('and nothing moves', JSON.stringify(await reach(parts)) === JSON.stringify(before), await reach(parts));
    await p.click('.stu .goal li.tk button');
    ok('a tap brings the task back', (await p.isVisible('.stu .goal p')) && (await p.isHidden('.stu .goal li')));
  }
  const small = await p.evaluate(() => ['Eye sharp', 'ISO 200 or lower', 'AF-C', 'Tibu looking', 'f/2 or wider'].map(lowerFirst));
  ok(
    'only the first letter gets small, and not in names',
    small.join() === 'eye sharp,ISO 200 or lower,AF-C,Tibu looking,f/2 or wider',
    small
  );
  await p.evaluate(() => (location.hash = 'studio'));
  await wait(900);

  // one tap, one photo: nothing has changed for who does not look for it
  await scene('fox');
  ok(
    'the drive mode is Single, and has no symbol',
    (await p.inputValue('.stu [data-f=drive]')) === 'single' && (await p.isHidden('.stu .dm'))
  );
  await p.click('.stu .shut');
  await wait(1200);
  ok('one tap, one photo', (await photos()).join() === '1,1' && !(await p.$('.pick')), await photos());

  // a burst
  await drive('hi');
  ok(
    'the viewfinder shows the drive mode',
    (await p.getAttribute('.stu .dm', 'aria-label')) === 'Drive mode: Continuous Shooting Hi' && (await p.isVisible('.stu .dm'))
  );
  ok(
    'the row and the shutter button are on the screen',
    good(await reach('.stu [data-f=drive], .stu .shut')),
    await reach('.stu [data-f=drive], .stu .shut')
  );
  await p.click('.stu .shut');
  await p.waitForSelector('.pick');
  await wait(400);
  let l = await few();
  ok('a tap takes four photos, and one is chosen', l.length === 4 && l.filter(v => v === 'true').length === 1, l);
  ok('nothing is saved yet', (await photos())[0] === 1, await photos());
  ok('small pictures and buttons are within reach', good(await reach('.pick button')), await reach('.pick button'));
  ok('the trainer says which one, and why', /number \d|Number \d/.test(await text('.pick p')), await text('.pick p'));
  const pictures = await p.$$eval('.pick canvas', l => l.map(c => c.toDataURL()));
  ok('the pictures differ', new Set(pictures).size > 1, new Set(pictures).size);
  await p.click('.pick .few button:nth-child(2)');
  await wait(700);
  ok(
    'a tap on a small picture chooses it',
    (await few()).join() === 'false,true,false,false' && /^Number 2: ./.test(await text('.pick .one')),
    await text('.pick .one')
  );
  await p.screenshot({ path: `${OUT}series_${w}.png` });
  await p.click('.pick .btn:not(.q)');
  await wait(900);
  ok('one photo is kept, the others are gone', (await photos()).join() === '2,2' && !(await p.$('.pick')), await photos());
  ok('and it remembers the drive mode', (await p.evaluate(() => photoRoll[0].c.drive)) === 'hi');

  // holding
  const b = await p.locator('.stu .shut').boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  await p.waitForSelector('.pick');
  await p.mouse.up();
  await wait(700);
  l = await few();
  ok('holding goes on until eight', l.length === 8, l);
  ok('eight are within reach, too', good(await reach('.pick .few button')), await reach('.pick .few button'));
  await p.click('.pick .btn.q');
  await wait(300);
  ok(
    '“Keep none” saves none, and the camera is ready',
    (await photos())[0] === 2 && (await p.isVisible('.stu .shut')) && (await p.isVisible('.stu .af')),
    await photos()
  );

  // the same with keys
  await p.focus('.stu .shut');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.pick');
  await wait(300);
  ok(
    'Enter takes four, and the focus is on the chosen one',
    (await few()).length === 4 && (await p.evaluate(() => document.activeElement.getAttribute('aria-pressed'))) === 'true',
    await few()
  );
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowLeft');
  ok('arrow keys go through them', (await few())[0] === 'true', await few());
  await p.keyboard.press('ArrowRight');
  for (let i = 0; i < 9 && !(await p.evaluate(() => /Keep this/.test(document.activeElement.textContent))); i++) {
    await p.keyboard.press('Tab');
  }
  await p.keyboard.press('Enter');
  await wait(900);
  ok(
    'Enter keeps it, and the focus goes back to the shutter button',
    (await photos())[0] === 3 && (await p.evaluate(() => document.activeElement.classList.contains('shut'))),
    await photos()
  );
  await p.keyboard.down('Space');
  await p.waitForSelector('.pick');
  await p.keyboard.up('Space');
  await wait(300);
  ok('holding the space bar goes on until eight', (await few()).length === 8, await few());
  await p.click('.pick .btn.q');

  // leaving in the middle
  await wait(300);
  await p.click('.stu .shut');
  await p.waitForSelector('.pick');
  await scene('window');
  ok(
    'another scene closes the choice',
    !(await p.$('.pick')) && (await p.isVisible('.stu .shut')) && (await photos())[0] === 3,
    await photos()
  );

  // a bracket
  await drive('bracket1');
  await p.click('.stu .shut');
  await p.waitForSelector('.pick');
  await wait(500);
  ok('a bracket has three photos', (await p.$$eval('.few small', l => l.map(e => e.textContent).join())) === '−1 EV,±0 EV,+1 EV');
  const light = await p.$$eval('.pick canvas', l =>
    l.map(c => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      return d.reduce((a, v) => a + v, 0) / d.length;
    })
  );
  ok('dark, normal, bright', light[0] + 4 < light[1] && light[1] + 4 < light[2], light);
  await p.click('.pick .few button:nth-child(1)');
  await p.click('.pick .btn:not(.q)');
  await wait(900);
  ok(
    'the dark one is kept',
    (await photos())[0] === 4 && (await p.evaluate(() => photoRoll[0].c.ec)) === -3,
    await p.evaluate(() => photoRoll[0].c.ec)
  );
  ok('the camera itself stays as it was', (await p.$eval('.stu .osd .b', e => e.textContent)).includes('±0'), await text('.stu .osd .b'));
  // joined: the garden and the plant in one photo
  await drive('bracket2');
  await p.click('.stu .shut');
  await p.waitForSelector('.pick .join');
  await p.click('.pick .join');
  await wait(700);
  ok(
    'joining adds one photo and shows it',
    (await p.$$eval('.few small', l => l.map(e => e.textContent).join())) === '−2 EV,±0 EV,+2 EV,Joined' &&
      (await p.getAttribute('.few button:last-child', 'aria-pressed')) === 'true' &&
      !(await p.isVisible('.pick .join')),
    await p.$$eval('.few small', l => l.map(e => e.textContent).join())
  );
  await p.click('.pick .btn:not(.q)');
  await wait(1200);
  const kept = await p.evaluate(() => ({ joined: photoRoll[0].c.joined, drive: photoRoll[0].c.drive, e: photoRoll[0].e }));
  ok('the album keeps the joined photo', kept.joined === true && kept.drive === 'bracket2' && /3 photos from/.test(kept.e), kept);
  await drive('single');

  // Tracking
  await scene('bike');
  await p.click('.stu .ctl .tabs button:nth-child(2)');
  const track = p.locator('.stu .chip:has-text("Tracking")');
  ok(
    'Tracking needs AF-C, and it says so',
    (await track.isDisabled()) && /Tracking needs AF-C/.test(await text('.stu .areas em')),
    await text('.stu .areas em')
  );
  await p.click('.stu .chip:has-text("AF-C")');
  await track.click();
  await wait(100);
  ok('it waits for a tap', /Tap what it should follow/.test(await text('.stu .areas em')), await text('.stu .areas em'));
  /* The frame, and where the cyclist is. */
  const state = () =>
    p.evaluate(() => {
      const f = document.querySelector('.stu .af');
      return {
        follows: f.classList.contains('follows'),
        x: parseFloat(f.style.left),
        said: document.querySelector('.stu .areas em').textContent,
        s: document.querySelector('.stu .osd .s').textContent
      };
    });
  /* Taps the cyclist, wherever they ride at that moment. The page does it, because a mouse from outside comes too late on a slow computer. */
  await p.evaluate(
    () =>
      new Promise((done, fail) => {
        const { draw } = Sim;
        const late = setTimeout(() => fail(Error('the cyclist never came')), 15000);
        Sim.draw = (cv, c, o) => {
          const drawn = draw(cv, c, o);
          const head = Sim.mainSubject(c);
          const [x, y] = Sim.toView(c, head.x, head.y);
          if (x > 0.15 && x < 0.4) {
            Sim.draw = draw;
            clearTimeout(late);
            const b = document.querySelector('.stu .vf canvas.v').getBoundingClientRect();
            const at = { bubbles: true, clientX: b.x + b.width * x, clientY: b.y + b.height * y };
            document.querySelector('.stu .vf canvas.v').dispatchEvent(new MouseEvent('click', at));
            done();
          }
          return drawn;
        };
      })
  );
  await wait(80);
  let s = await state();
  ok('a tap on the cyclist starts it', s.follows && /Follows the cyclist/.test(s.said), s);
  const xs = [];
  for (let i = 0; i < 220 && s.follows; i++) {
    xs.push(s.x);
    await wait(120);
    s = await state();
  }
  ok('the frame goes along', Math.max(...xs) - Math.min(...xs) > 3, xs);
  ok('and Tracking ends where the cyclist leaves the photo', /left the frame/.test(s.said) && s.s === 'Tracking lost', [
    s,
    xs.length,
    xs.slice(-60).join(' '),
    await p.evaluate(() => [Sim.isLoaded('bike'), Sim.pending(), document.hidden, Sim.frameTime()])
  ]);
  await p.click('.stu .chip:has-text("AF-S")');
  await wait(100);
  ok(
    'AF-S: back to Spot',
    (await p.getAttribute('.stu .areas .chip:has-text("Spot")', 'aria-pressed')) === 'true' && (await track.isDisabled())
  );
  ok('no page errors', !errs.length, errs);
}).catch(e => {
  bad++;
  console.log('FAIL', e.message.slice(0, 400));
});
console.log(bad ? bad + ' FAILED' : 'all passed');
process.exit(bad ? 1 : 0);
