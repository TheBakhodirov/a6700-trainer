// completes the goal of every exercise in widgets.js with real touch, mouse and keyboard input. node tests/widgets.js [names or all] [width]; pictures go to out/widgets.png
import { OUT, go } from './lib.js';

const want = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null;
const W = +(process.argv[3] || 390);
const out = 'widgets';
go({ n: 'widgets', w: W, h: 844, d: 1, touch: true }, async (p, errs, c) => {
  const cdp = await p.context().newCDPSession(p);
  const shots = [];
  const wait = ms => p.waitForTimeout(ms);
  const mount = async (n, cj) => {
    await p.evaluate(() => (location.hash = 'x' + Math.random()));
    await wait(60);
    await p.evaluate(() => (location.hash = 'learn'));
    await wait(200);
    await p.addStyleTag({ content: '#top,#nav,#toast{display:none!important}.cam .vf{position:relative!important;top:0!important}' });
    await p.evaluate(
      ([n, cj]) => {
        if (window.__stop) {
          window.__stop();
        }
        const m = document.querySelector('#main');
        m.textContent = '';
        const s = document.createElement('section');
        s.className = 'band';
        s.innerHTML = '<div class="les"><div class="lb"><figure></figure></div></div>';
        m.append(s);
        window.__done = 0;
        const l = LESSONS.flatMap(l => l.cards).filter(x => x.w === n);
        const card = cj ? l[cj - 1] : l[0];
        window.F = s.querySelector('figure');
        window.C = card;
        window.__stop = EXERCISES[n](window.F, card, () => window.__done++);
      },
      [n, cj]
    );
    await wait(900);
  };
  const B = t => p.locator('figure button', { hasText: t }).first().tap();
  const say = () => p.$eval('figure .say', e => e.textContent);
  const fin = async n => {
    const d = await p.evaluate('__done');
    console.log((d ? 'ok   ' : 'FAIL ') + n, 'done=' + d, errs.length ? errs : '');
    await p.evaluate(() => scrollTo(0, 0));
    shots.push((await p.locator('figure').screenshot()).toString('base64'));
  };
  const R = async (l, v) => {
    const i = p.locator('figure label', { hasText: l }).locator('input');
    await i.focus();
    await i.fill(String(v));
  };
  const D = async t => {
    const w = p.locator('figure .dials [role=slider]');
    await w.focus();
    for (let i = 0; i < 40 && (await w.getAttribute('aria-valuetext')) !== t; i++) {
      await p.keyboard.press(i < 18 ? 'ArrowLeft' : 'ArrowRight');
    }
  };
  const T = {
    async touch() {
      await mount('halfpress');
      const b = await p.locator('.wxhpb').boundingBox();
      const x = b.x + b.width - 45;
      const y = b.y + 45;
      const t = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] });
      await t('touchStart', y);
      await wait(80);
      await t('touchMove', y + 30);
      await t('touchMove', y + 70);
      await wait(60);
      console.log('  fast:', (await say()).slice(0, 40));
      await t('touchEnd');
      await wait(150);
      await t('touchStart', y);
      await wait(950);
      await t('touchEnd');
      console.log('  let go:', (await say()).slice(0, 60));
      for (let i = 0; i < 3; i++) {
        await wait(150);
        await t('touchStart', y);
        await wait(1000);
        await t('touchMove', y + 30);
        await t('touchMove', y + 70);
        await wait(60);
        await t('touchEnd');
      }
      console.log('  scroll', await p.evaluate('scrollY'));
      await fin('halfpress touch');
    },
    async key() {
      await mount('halfpress');
      await p.locator('.wxhpb').focus();
      for (let i = 0; i < 3; i++) {
        await p.keyboard.down(' ');
        await wait(1000);
        await p.keyboard.press('Enter');
        await p.keyboard.up(' ');
        await wait(100);
      }
      await fin('halfpress keyboard');
    },
    async three() {
      await mount('halfpress');
      await p.locator('figure input[type=checkbox]').check();
      for (let i = 0; i < 3; i++) {
        await B('Half press');
        await wait(1000);
        await B('Full press');
        await wait(1100);
      }
      await fin('halfpress three buttons');
    },
    async video() {
      await mount('video');
      await D('1/50');
      await wait(300);
      console.log('  1:', await p.$eval('figure .goal p', e => e.textContent));
      await B('4× slower');
      await B('100p');
      await D('1/200');
      await wait(300);
      await fin('video');
    },
    async keys() {
      await mount('keys');
      const tap = k => p.locator(`figure .hot[data-k=${k}]`).first().tap();
      await tap('c1');
      await tap('c3');
      await B('Start');
      for (let i = 0; i < 6; i++) {
        const k = await p.evaluate(() => {
          const q = window.F.querySelector('.goal p').textContent;
          return [
            ['sensitivity', 'wright'],
            ['Brighten', 'wdown'],
            ['frames from one', 'wleft'],
            ['fence', 'c2'],
            ['bird', 'c1'],
            ['orange', 'c3']
          ].find(x => q.includes(x[0]))[1];
        });
        if (i === 2) {
          await tap(k === 'c1' ? 'c3' : 'c1');
        }
        await tap(k);
        await wait(1250);
      }
      await fin('keys');
    },
    async flash() {
      await mount('flash');
      await B('Bounced');
      await D('1/60');
      for (let i = 0; i < 3; i++) {
        await p.locator('figure input[type=range]').press('ArrowLeft');
      }
      console.log('  ', await say(), await p.$eval('figure label span', e => e.textContent));
      await wait(200);
      await fin('flash');
    },
    async edit() {
      await mount('edit', 1);
      await R('Straighten', -3.6);
      await R('Crop in', 130);
      await wait(100);
      const v = p.locator('figure canvas.v');
      const b = await v.boundingBox();
      const k = b.width / 342;
      await p.mouse.move(b.x + 100 * k, b.y + 150 * k);
      await p.mouse.down();
      await p.mouse.move(b.x + 130 * k, b.y + 160 * k, { steps: 5 });
      await p.mouse.up();
      await B('2 Light');
      await R('Exposure', 1.35);
      await B('3 Colour');
      await R('Warmth', 50);
      await wait(300);
      console.log(
        '  goals',
        await p.$$eval('.goal li', l => l.map(x => x.className + ':' + x.textContent)),
        await p.$eval('.warn', e => e.textContent)
      );
      await p.screenshot({ path: OUT + 'w_fix.png' });
      await fin('edit fix');
    },
    async calm() {
      await mount('edit', 2);
      await R('Highlights', -20);
      await R('Shadows', 20);
      await R('Contrast', 20);
      await B('Colour');
      await R('Warmth', 0);
      await R('Saturation', 20);
      await wait(200);
      await fin('edit calm');
    },
    async order() {
      for (const k of [1, 2]) {
        await mount('order', k);
        const n = await p.evaluate(() => window.C.items.length);
        for (let i = 0; i < n; i++) {
          if (i === 1) {
            for (const o of await p.locator('figure .opt').all()) {
              if ((await o.textContent()) !== (await p.evaluate(i => window.C.items[i][0], i))) {
                await o.tap();
                break;
              }
            }
          }
          await p.locator('figure .opt', { hasText: await p.evaluate(i => window.C.items[i][0], i) }).tap();
        }
        await fin('order ' + k);
      }
    },
    async exports() {
      await mount('exports');
      for (const v of [1400, 2000, 3600, 4900]) {
        await R('Long side', v);
        await B('Export');
      }
      await fin('exports');
    },
    async dust() {
      await mount('dust');
      await R('Aperture', 6);
      const b = await p.locator('figure canvas').boundingBox();
      for (const s of await p.evaluate(() => {
        const c = window.F.querySelector('canvas');
        const d = c.getContext('2d').getImageData(0, 0, 720, 260).data;
        const o = [];
        for (let y = 20; y < 250; y += 2) {
          for (let x = 20; x < 700; x += 2) {
            const l = (a, b) => d[(b * 720 + a) * 4] + d[(b * 720 + a) * 4 + 1] + d[(b * 720 + a) * 4 + 2];
            const m = (l(x - 18, y) + l(x + 18, y) + l(x, y - 18) + l(x, y + 18)) / 4;
            if (m - l(x, y) > 70 && m - l(x, y + 4) > 50 && m - l(x, y - 4) > 50 && !o.some(q => Math.hypot(q[0] - x, q[1] - y) < 40)) {
              o.push([x, y]);
            }
          }
        }
        return o;
      })) {
        await p.touchscreen.tap(b.x + (s[0] / 720) * b.width, b.y + (s[1] / 480) * b.height);
      }
      await wait(100);
      await B('Look at another');
      await wait(100);
      await fin('dust');
    },
    async upright() {
      await mount('upright');
      const told = () => p.$eval('figure .nm', e => e.textContent);
      const said = [await told()];
      await R('Tilt up', 12);
      said.push(await told());
      await R('Tilt up', 0);
      if (!/missing/.test(said[0]) || !/lean/.test(said[1]) || (await p.evaluate('__done'))) {
        console.log('FAIL upright', said);
      }
      await R('Focal length', 14);
      await wait(100);
      await fin('upright');
    }
  };
  for (const k of want || Object.keys(T)) {
    try {
      await T[k]();
    } catch (e) {
      console.log('FAIL', k, e.message.slice(0, 200));
    }
  }
  await p.evaluate('__stop&&__stop()');
  const q = await c.newPage();
  await q.setViewportSize({ width: 1900, height: 500 });
  await q.setContent(
    '<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start">' +
      shots.map(s => `<img style="width:${W > 500 ? 460 : 306}px" src="data:image/png;base64,${s}">`).join('')
  );
  await wait(200);
  await q.screenshot({ path: OUT + out + '.png', fullPage: true });
}).catch(e => console.log('FAIL', e.message.slice(0, 500)));
