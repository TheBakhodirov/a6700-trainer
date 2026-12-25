/* The camera in unusual orders: another scene, the full screen or an old photo in the middle of something. node orders.js */
import { go, resize } from './lib.js';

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
  const line = /orders\.js:\d+/.exec(e.stack);
  console.log('FAIL', line ? line[0] : '', e.message.slice(0, 400));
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

  // a photo from the time before metering modes, opened by a camera that is set to Spot
  await p.evaluate(() => {
    const c = photoRoll[0].c;
    for (const k of ['meter', 'read', 'drive', 'track', 'locked', 'mag', 'loupe']) {
      delete c[k];
    }
  });
  await p.selectOption('.stu [data-f=metering]', 'spot');
  await drive('hi');
  await p.click('.alb .roll button');
  await p.click('.view .use');
  await wait(900);
  const now = [await here(), await p.inputValue('.stu [data-f=metering]'), await p.inputValue('.stu [data-f=drive]')].join();
  ok('an old photo brings Multi and Single with it', now === 'fox,multi,single', now);

  // damaged numbers
  const sick = await p.evaluate(() => {
    const whole = Sim.make({ scene: 'bike' });
    const list = [];
    for (const k in whole) {
      for (const v of ['x', {}, '', true, -3.5, NaN]) {
        if (k === 'scene' || (v === -3.5 && k !== 'pose')) {
          continue;
        }
        try {
          const x = Sim.look(Sim.make(cleanPhoto({ c: Object.assign({}, whole, { [k]: v }), i: 'data:image/x' }).c));
          if (!Number.isFinite(x.r.off) || !Number.isFinite(x.b.defocus)) {
            list.push([k, v, 'no number']);
          }
        } catch (e) {
          list.push([k, v, e.message]);
        }
      }
    }
    const good = Object.assign({}, whole, { cx: 0.3, cy: 0.4, fx: null, mf: 0, read: -2, bias: 3, f: 35 });
    return { list, same: JSON.stringify(cleanPhoto({ c: good, i: 'data:image/x' }).c) === JSON.stringify(good) };
  });
  ok('a damaged number does not stop a photo from opening', !sick.list.length, sick.list);
  ok('and a healthy photo stays as it is', sick.same);
  ok('no page errors', !errs.length, errs);
}).catch(failed);

/* In a lesson, when the graphics chip gives up just as a photo of a burst is kept. */
await go({ n: 'orders, a lesson', ...size, hash: '#lesson-action' }, async (p, errs) => {
  const hi = '.cam .chip[data-f*="Continuous"]';
  await p.waitForFunction(() => document.querySelector('.foot .btn'));
  for (let i = 0; i < 20 && !(await p.$(hi)); i++) {
    await p.evaluate(() => [...document.querySelectorAll('.foot .btn')].pop().click());
    await p.waitForTimeout(250);
  }
  await p.waitForFunction(() => Sim.isLoaded('pet') && !document.querySelector('.cam .msg').textContent);
  await p.click(hi);
  await p.click('.cam .shut');
  await p.waitForSelector('.pick');
  await p.evaluate(() => {
    const draw = Sim.draw;
    window.live = 0;
    window.broken = true;
    Sim.draw = (cv, c, o) => {
      window.live += !window.broken;
      return window.broken && o.shot ? null : draw(cv, c, o);
    };
  });
  await p.click('.pick .few button:nth-child(2)');
  await p.click('.pick .btn:not(.q)');
  await p.waitForFunction(() => !document.querySelector('.pick'));
  await p.evaluate(() => (window.broken = false));
  // Tibu may look the same way for several seconds, and then nothing has to be drawn
  await p.waitForFunction(() => window.live > 0, null, { timeout: 20000 }).catch(() => 0);
  const live = await p.evaluate(() => window.live);
  ok('the camera goes on after a photo that could not be drawn', live > 0 && (await p.isVisible('.cam .shut')), live);
  ok('no page errors', !errs.length, errs);
}).catch(failed);

/* A scene that is still loading is left for one that is there already. */
await go({ n: 'orders, a slow scene', ...size }, async (p, errs) => {
  const ready = id => p.waitForFunction(s => Sim.isLoaded(s) && !document.querySelector('.stu .msg').textContent, id);
  await p.waitForFunction(() => !document.querySelector('.stu .msg').textContent);
  await p.click('.sc[data-s=fox]');
  await ready('fox');
  let letGo;
  const later = new Promise(k => (letGo = k));
  await p.route('**/*.webp', async route => {
    await later;
    await route.continue();
  });
  await p.click('.sc[data-s=night]');
  await p.waitForTimeout(300);
  const waiting = await p.evaluate(() => !Sim.isLoaded('night'));
  await p.click('.sc[data-s=fox]');
  letGo();
  await p.waitForFunction(() => Sim.isLoaded('night'));
  await p.waitForTimeout(300);
  const said = await p.$eval('.stu .msg', e => e.textContent);
  await p.click('.stu .shut');
  await p.waitForFunction(() => photoRoll.length, null, { timeout: 5000 }).catch(() => 0);
  const taken = await p.evaluate(() => photoRoll.length);
  ok('the camera works after a scene that was left while it loaded', waiting && !said && taken === 1, [waiting, said, taken]);
  ok('no page errors', !errs.length, errs);
}).catch(failed);

/* What you set yourself stays from scene to scene. What came with a brief, the photo of the day, an old photo or a scene goes with it. */
await go({ n: 'orders, whose settings', ...size }, async (p, errs) => {
  await p.evaluate(() => {
    countUp('shot'); // not the first visit, so the Studio opens with the photo of the day
    const draw = Sim.draw;
    Sim.draw = (cv, c, o) => {
      window.drawn = c;
      return draw(cv, c, o);
    };
    location.hash = '';
    location.hash = 'studio';
  });
  const ready = id =>
    p.waitForFunction(id => Sim.isLoaded(id) && window.drawn?.scene === id && !document.querySelector('.stu .msg').textContent, id);
  const scene = async id => {
    await p.click(`.sc[data-s=${id}]`);
    await ready(id);
  };
  const brief = async id => {
    await p.evaluate(id => (location.hash = 'brief-' + id), id);
    await ready(await p.evaluate(id => BRIEFS.find(b => b.id === id).s, id));
  };
  const chip = async (tab, name) => {
    await p.click(`.stu .ctl .tabs button:text-is("${tab}")`);
    await p.click(`.stu .chip:text-is("${name}")`);
  };
  const is = async (what, want) => {
    let now;
    for (let i = 0; i < 20; i++) {
      await p.waitForTimeout(250); // a slow computer draws the picture later
      now = await p.evaluate(keys => Object.fromEntries(keys.map(k => [k, window.drawn[k]])), Object.keys(want));
      if (JSON.stringify(now) === JSON.stringify(want)) {
        break;
      }
    }
    ok(what, JSON.stringify(now) === JSON.stringify(want), now);
  };
  const stars = await p.evaluate(() => BRIEFS.find(b => b.s === 'stars' && b.cam.af === 'M').id);
  const begun = { mode: 'M', T: -12, af: 'M', tripod: true };
  await ready(await p.evaluate(() => dailyPhoto().s));

  await brief(stars);
  await is('the stars begin on a tripod with manual focus', begun);
  await scene('cafe');
  await is('the next scene has neither', { mode: 'A', auto: true, af: 'S', tripod: false });

  await brief(stars);
  await chip('Focus', 'AF-C');
  await chip('Lens', 'Tripod');
  await chip('Lens', 'Tripod');
  await scene('cafe');
  await is('what you chose in the brief stays, also when it is the same again', { af: 'C', tripod: true });

  await chip('Focus', 'Manual');
  await chip('Lens', '3 stops');
  await scene('portrait');
  await is('your manual focus and your filter go along to another scene', { af: 'M', tripod: true, nd: 3 });
  await brief('b1');
  await is('a brief begins with a new camera', { af: 'S', tripod: false, nd: 0 });
  await scene('cafe');
  await is('after it you get your settings back', { af: 'M', tripod: true, nd: 3 });
  await p.click('.stu .dy');
  await ready(await p.evaluate(() => dailyPhoto().s));
  await is('so does the photo of the day', { mode: 'P', af: 'S', tripod: false, nd: 0 });
  await p.click('.stu .fr');
  await is('shooting freely in the same scene changes nothing', { mode: 'P', af: 'S', tripod: false, nd: 0 });
  await scene(await p.evaluate(() => (dailyPhoto().s === 'cafe' ? 'portrait' : 'cafe')));
  await is('and the next scene brings yours back', { mode: 'A', af: 'M', tripod: true, nd: 3 });

  // an old photo
  await p.evaluate(() => {
    const cfg = Sim.make({ scene: 'sea', mode: 'S', T: 6, nd: 6, af: 'C', lens: 'kit' });
    const x = Sim.look(cfg);
    addPhoto({ cfg, x, img: 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=', stars: 3, exif: 'test' });
    location.hash = 'today';
  });
  await p.waitForFunction(() => !document.querySelector('.stu'));
  await p.evaluate(() => (location.hash = 'studio'));
  await p.waitForSelector('.roll button');
  await scene('cafe');
  await is('a Studio that was left begins with a new camera', { af: 'S', tripod: false, nd: 0 });
  await p.click('.roll button');
  await p.click('.view button:has-text("Use these settings")');
  await ready('sea');
  await is('an old photo brings its settings', { mode: 'S', T: 6, nd: 6, af: 'C', lens: 'kit' });
  await scene('cafe');
  await is('and takes them away again', { mode: 'A', nd: 0, af: 'S', lens: 'prime' });

  // the lens
  const lens = async id => {
    await p.click('.stu .ctl .tabs button:text-is("Lens")');
    await p.selectOption('.stu [data-f=real]', id);
  };
  await lens('kit');
  await scene('bloom');
  await is('the butterfly brings the macro lens', { lens: 's105' });
  await scene('portrait');
  await is('after it you have your zoom again', { lens: 'kit' });
  await scene('bloom');
  await lens('zoom28');
  await scene('portrait');
  await is('a lens that you chose there goes along', { lens: 'zoom28' });
  await lens('p70350');
  await scene('stars');
  await is('a real lens that does not fit stays in the bag', { lens: 'prime' });
  await scene('lookout');
  await is('and comes back where it fits', { lens: 'p70350' });
  await lens('prime');
  ok('no page errors', !errs.length, errs);
}).catch(failed);

/* A phone is turned sideways and back, more than once: the picture stays at the top, whatever is shown. Whoever reads the briefs further down is left alone. */
for (const [w, h] of [
  [390, 844],
  [844, 390]
]) {
  await go({ n: `orders, turned from ${w}x${h}`, w, h, touch: true, hash: '#studio' }, async (p, errs) => {
    const turn = async () => {
      const { width, height } = p.viewportSize();
      await resize(p, height, width);
      await p.waitForTimeout(350);
    };
    const place = () =>
      p.evaluate(() => {
        const v = document.querySelector('.stu .vf').getBoundingClientRect();
        const bar = document.querySelector('#top');
        const from = getComputedStyle(bar).position === 'static' || document.querySelector('.shoot') ? 0 : bar.offsetHeight;
        return v.top >= from - 1 && v.top < from + 3 && v.bottom <= innerHeight + 1
          ? ''
          : `${innerWidth}x${innerHeight} at ${Math.round(v.top)}`;
      });
    const turns = async what => {
      const wrong = [];
      for (let i = 0; i < 4; i++) {
        await turn();
        wrong.push(await place());
      }
      ok('turned: ' + what, !wrong.some(Boolean), wrong);
    };
    const ready = () => p.waitForFunction(() => !document.querySelector('.stu .msg').textContent);
    await ready();
    await turns('the photo of the day');
    await p.click('.stu .shut');
    await turns('a photo that was just taken');
    await p.waitForFunction(() => !document.querySelector('.stu .done'));
    await p.click('.stu .last');
    await p.waitForSelector('.view[open]');
    await turns('an open photo');
    await p.keyboard.press('Escape');
    ok('turned: and after it is closed', !(await place()), await place());
    await p.evaluate(() => delete Element.prototype.requestFullscreen); // as on an iPhone. This browser cannot be turned in its own full screen
    await p.click('.stu .fsb');
    await turns('the whole screen');
    await p.click('.stu .fsb');
    ok('turned: and back from the whole screen', !(await place()), await place());
    await p.evaluate(() => (location.hash = 'brief-b4'));
    await p.waitForFunction(() => document.querySelector('.briefs [aria-current]'));
    await ready();
    await turns('a brief');
    await p.selectOption('.stu [data-f=drive]', 'hi', { force: true });
    await p.click('.stu .shut');
    await p.waitForSelector('.pick');
    await turns('the choice of a burst');
    await p.evaluate(() => document.querySelector('.briefs a:nth-child(9)').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(100);
    await turn();
    ok('turned: whoever reads the briefs is not taken back to the camera', await place());
    ok('no page errors', !errs.length, errs);
  }).catch(failed);
}

/* With less movement nobody turns the head. So a photo of the day that asks for the look begins with it. */
await go({ n: 'orders, less movement', ...size, calm: true }, async (p, errs) => {
  const never = await p.evaluate(() => {
    const list = [];
    for (let i = 0; i < 200; i++) {
      const D = dailyPhoto(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
      const look = D.i === 'look' && D.k[0][1](Sim.look(Sim.make(Object.assign({ scene: D.s }, D.cam)), true));
      if (D.i === 'look' && !look) {
        list.push(D.id);
      }
    }
    return [...new Set(list)];
  });
  ok('“Wait for the look” can be done without movement', !never.length, never);
  ok('no page errors', !errs.length, errs);
}).catch(failed);
console.log(bad ? bad + ' FAILED' : 'all passed');
process.exit(bad ? 1 : 0);
