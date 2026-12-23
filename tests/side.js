// Sideways phones: the picture, a dial and the shutter button must be on the screen together. Then: a resized window rearranges by itself.
import { OUT, go } from './lib.js';

go({ n: 'side', w: 844, h: 390, touch: true, d: 2 }, async p => {
  const see = () =>
    p.evaluate(() => {
      const r = q => {
        const e = document.querySelector(q);
        if (!e) {
          return null;
        }
        const b = e.getBoundingClientRect();
        return [b.left, b.top, b.right, b.bottom].map(Math.round);
      };
      const v = r('.cam .vf');
      const bar = document.querySelector('#top').getBoundingClientRect().bottom;
      const inn = b => !b || (b[1] >= bar - 1 && b[3] <= innerHeight + 1 && b[2] <= innerWidth);
      const ds = [...document.querySelectorAll('.cam .dial .wh')].map(e => {
        const b = e.getBoundingClientRect();
        return b.top >= bar && b.bottom <= innerHeight;
      });
      return {
        ok: !!(v && inn(v) && (!r('.cam .shut') || inn(r('.cam .shut'))) && (!ds.length || ds[0])),
        vf: v && [v[2] - v[0], v[3] - v[1]],
        dials: ds.filter(Boolean).length + '/' + ds.length,
        bar: Math.round(bar),
        over: document.documentElement.scrollWidth - innerWidth,
        small: [...document.querySelectorAll('main button,main a,#nav a,main .wh')]
          .filter(e => {
            const b = e.getBoundingClientRect();
            return b.width && b.height < 39.5 && !e.closest('svg');
          })
          .map(e => e.textContent.slice(0, 14))
          .slice(0, 4)
      };
    });
  for (const [w, h] of [
    [844, 390],
    [740, 360],
    [667, 375],
    [568, 320]
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const r of ['today', 'studio', 'brief-b4', 'lesson-ap', 'lesson-man']) {
      await p.evaluate(r => {
        location.hash = '';
        location.hash = r;
      }, r);
      await p.waitForTimeout(900);
      if (r.startsWith('lesson')) {
        for (let k = 0; k < 9 && !(await p.locator('.lb .cam .ctl').count()); k++) {
          await p.evaluate(() => [...document.querySelectorAll('.foot .btn')].pop().click());
          await p.waitForTimeout(60);
        }
        await p.waitForTimeout(700);
        await p.evaluate(() => document.querySelector('.cam').scrollIntoView());
      } else if (r === 'studio') {
        await p.evaluate(() => document.querySelector('.cam').scrollIntoView());
      }
      await p.waitForTimeout(150);
      const s = await see();
      console.log(w + 'x' + h, r, s.ok ? 'ok' : 'NOT OK', JSON.stringify(s));
      await p.screenshot({ path: OUT + `s_${w}_${r}.png` });
    }
  }
  await p.setViewportSize({ width: 844, height: 390 });
  await p.evaluate(() => (location.hash = 'studio'));
  await p.waitForTimeout(900);
  await p.click('.shut');
  await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 's_844_shot.png' });
  /* After a brief is met, the comment and the button to the next brief must be on the screen, and stay there. */
  for (const [w, h] of [
    [844, 390],
    [390, 844]
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(() => {
      location.hash = 'studio';
      location.hash = 'brief-b3';
    });
    await p.waitForTimeout(900);
    const dial = p.locator('.wh[aria-label="Aperture"]');
    await dial.focus();
    await dial.press('Home');
    for (let i = 0; i < 3; i++) {
      await dial.press('ArrowRight');
    }
    await p.click('.shut');
    await p.waitForTimeout(3500);
    const s = await p.evaluate(() => {
      const e = document.querySelector('.note .btn');
      if (!e) {
        return 'no button: ' + document.querySelector('.note').textContent.slice(0, 80);
      }
      const b = e.getBoundingClientRect();
      const top = document.elementFromPoint(b.left + b.width / 2, b.bottom - 3);
      return top === e && getComputedStyle(document.querySelector('.note')).opacity === '1' ? '' : 'hidden at ' + Math.round(b.top);
    });
    console.log(w + 'x' + h, 'next brief', s ? 'NOT OK ' + s : 'ok');
  }
  for (const [w, h] of [
    [1180, 820],
    [820, 1180],
    [390, 800],
    [844, 390],
    [1280, 800]
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(350);
    console.log(
      'resized',
      w + 'x' + h,
      await p.evaluate(() => {
        const v = document.querySelector('.vf').getBoundingClientRect();
        const d = document.querySelector('.stu .ctl').getBoundingClientRect();
        const q = document.querySelector('.stu .shut').getBoundingClientRect();
        return (
          Math.round(v.width) +
          ' wide picture, side text ' +
          (d.top >= v.bottom - 1 ? 'below' : 'beside') +
          ', shutter ' +
          (q.top >= 0 && q.bottom <= innerHeight + 1 ? 'on screen' : 'NOT OK, off the screen')
        );
      })
    );
  }
}).catch(e => console.log('FAIL', e.message.slice(0, 300)));
