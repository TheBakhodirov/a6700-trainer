// node fit.js <width> <height>: while any control is used, the whole picture must stay in view and nothing may cover the control. Studio, one lesson of every kind with a picture.
import { go } from './lib.js';

const w = +process.argv[2] || 1280;
const h = +process.argv[3] || 800;
go({ n: `fit ${w}x${h}`, w, h, touch: w < 700 }, async p => {
  let bad = 0;
  const ex = await p.evaluate(() => {
    const s = {};
    const o = [
      ['studio', -1, 'studio'],
      ['brief-b4', -1, 'brief']
    ];
    for (const l of LESSONS) {
      l.cards.forEach((c, i) => {
        if (typeof c === 'object' && !s[c.w]) {
          s[c.w] = 1;
          o.push([l.id, i, c.w]);
        }
      });
    }
    return o;
  });
  for (const [id, i, k] of ex) {
    await p.evaluate(
      ([id, i]) => {
        if (i < 0) {
          location.hash = id;
          return;
        }
        localStorage.setItem(STORE_KEY + '.at', JSON.stringify({ id, i, r: 0, a: {} }));
        location.hash = '';
        location.hash = 'lesson-' + id;
      },
      [id, i]
    );
    await p.waitForTimeout(i < 0 ? 1200 : 450);
    const r = await p.evaluate(async () => {
      const box = document.querySelector('main .cam,.lb figure');
      const pic =
        box &&
        (box.querySelector('.vf') ||
          box.querySelector('.wxfx canvas,.stage canvas') ||
          box.querySelector('.cam>svg') ||
          (box.matches('.cam') && box.querySelector(':scope>svg')));
      if (!pic) {
        return null;
      }
      const head = document.querySelector('header').getBoundingClientRect().bottom;
      const nav = document.querySelector('nav').getBoundingClientRect();
      const low = nav.top > innerHeight / 2 ? nav.top : innerHeight;
      const tabs = [...box.querySelectorAll('.tabs button')];
      const out = { n: 0, cut: 0, cover: 0, w: 0, worst: '' };
      const one = async tag => {
        for (const c of [...box.querySelectorAll('button,input,.wh,[role=slider]')].filter(
          e => e.offsetParent && !pic.contains(e) && !e.closest('.res')
        )) {
          c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
          box.scrollIntoView({ block: 'start', behavior: 'instant' });
          const y = c.getBoundingClientRect().bottom + 8 - low;
          if (y > 0) {
            scrollBy({ top: y, behavior: 'instant' });
          }
          await new Promise(requestAnimationFrame);
          const a = pic.getBoundingClientRect();
          const b = c.getBoundingClientRect();
          const cut = Math.round(Math.max(0, head - a.top) + Math.max(0, a.bottom - low));
          const side = b.left >= a.right - 1 || b.right <= a.left + 1;
          const cov = side ? 0 : Math.round(Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)));
          out.n++;
          out.w = Math.round(a.width);
          if (cut > out.cut) {
            out.cut = cut;
            out.worst = tag + (c.getAttribute('aria-label') || c.textContent).slice(0, 20);
          }
          if (cov > out.cover) {
            out.cover = cov;
            out.worst = tag + (c.getAttribute('aria-label') || c.textContent).slice(0, 20);
          }
        }
      };
      if (tabs.length) {
        for (const t of tabs) {
          t.click();
          await one(t.textContent + ': ');
        }
      } else {
        await one('');
      }
      return out;
    });
    if (!r) {
      if (process.env.V) {
        console.log('-- ', k, 'no picture');
      }
      continue;
    }
    if (r.cut > 2 || r.cover > 2) {
      bad++;
      console.log('FAIL', k, id, JSON.stringify(r));
    } else if (process.env.V) {
      console.log('ok  ', k, id, JSON.stringify(r));
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all fine');
}).catch(e => console.log('FAIL', e.message.slice(0, 300)));
