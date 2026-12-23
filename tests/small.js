// Sideways phones: the line under the picture never loses a digit, and every game button is on the screen. node small.js
import { go } from './lib.js';

go({ n: 'small', w: 844, h: 390, touch: true }, async p => {
  let bad = 0;
  const ok = (n, v, x) => {
    if (!v) {
      bad++;
      console.log('NOT OK', n, x === undefined ? '' : JSON.stringify(x));
    } else {
      console.log('ok  ', n);
    }
  };
  for (const [w, h] of [
    [844, 390],
    [667, 375],
    [390, 800],
    [1280, 800]
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const g of ['meter', 'frame', 'detect', 'eye']) {
      await p.evaluate(() => (location.hash = 'today'));
      await p.waitForTimeout(120);
      await p.evaluate(g => (location.hash = 'game-' + g), g);
      await p.waitForTimeout(500);
      const b = await p.$('main .btn.ag:has-text("Start"), main button:has-text("Start")');
      if (b) {
        await b.click();
      }
      await p.waitForTimeout(1100);
      const r = await p.evaluate(() => {
        const b = document.querySelector('.osd .b');
        let line = null;
        if (b) {
          const old = b.innerHTML;
          b.innerHTML = '<span>1/4000</span><span>f/2.8</span><span>M.M. +5.0</span><span>ISO 25600</span>';
          const R = b.getBoundingClientRect();
          const s = [...b.children].map(x => x.getBoundingClientRect());
          line = s[0].left >= R.left && s[3].right <= R.right && s.every(x => Math.abs(x.top - s[0].top) < 3);
          b.innerHTML = old;
        }
        return {
          line,
          low: [...document.querySelectorAll('main button')]
            .filter(x => x.offsetParent)
            .filter(x => x.getBoundingClientRect().bottom > innerHeight + 2)
            .map(x => x.innerText)
        };
      });
      if (r.line !== null) {
        ok(`${g} ${w}x${h}: values fit under the picture`, r.line);
      }
      if (h < 540) {
        ok(`${g} ${w}x${h}: buttons on the screen`, !r.low.length, r.low);
      }
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all passed');
});
