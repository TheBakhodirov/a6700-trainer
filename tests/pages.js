// node pages.js <width> [routes|cards] [dark] [height]. "cards" walks through every card of every lesson. Prints CHECK for sideways overflow, text under 13 px, squeezed text columns or a missing main heading. NOSHOT=1 skips the pictures.
import { OUT, go } from './lib.js';

const w = +process.argv[2] || 1280;
const all =
  'today,learn,job,job-ride,studio,brief-b4,a6700-body,a6700-first,a6700-menu,a6700-setup,a6700-recall,a6700-specs,a6700-lenses,lens-p200600,compare-s50120-s56,lab-bag,lab-first,lab-jobs,lab-jobs-3,lab-guess,games,game-detect,game-stops,game-frame,game-recipe,field,mission-m5,real,real-r2,reader,pocket,progress,review,lesson-tri';
const a = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3] : all;
const look = () => {
  const T = e =>
    [...e.childNodes]
      .filter(n => n.nodeType === 3)
      .map(n => n.data.trim())
      .join('');
  const A = [...document.querySelectorAll('main *')].filter(e => T(e) && !e.closest('svg,option,.vh'));
  return {
    over: document.documentElement.scrollWidth - innerWidth,
    small: A.filter(e => parseFloat(getComputedStyle(e).fontSize) < 13).length,
    thin: A.filter(e => {
      const r = e.getBoundingClientRect();
      return T(e).length > 40 && r.width > 0 && r.width < 90 && getComputedStyle(e).visibility !== 'hidden';
    })
      .map(e => e.tagName + ':' + e.textContent.trim().slice(0, 24))
      .slice(0, 3),
    h1: document.querySelectorAll('main h1').length
  };
};
const bad = o => o.over > 0 || o.small || o.thin.length || o.h1 !== 1;
go(
  { n: 'pages ' + w, w, h: +process.argv[5] || (w < 700 ? 800 : 900), touch: w < 700, dark: process.argv[4] === 'dark' },
  async (p, errs) => {
    if (a === 'cards') {
      let n = 0;
      for (const id of await p.evaluate(() => LESSONS.map(l => l.id))) {
        await p.evaluate(i => {
          location.hash = 'lesson-' + i;
        }, id);
        await p.waitForTimeout(90);
        for (let k = 0; k < 30; k++) {
          const o = await p.evaluate(look);
          n++;
          if (bad(o)) {
            console.log('CHECK', id, k, JSON.stringify(o));
          }
          if (
            await p.evaluate(() => {
              const f = [...document.querySelectorAll('.foot .btn')].pop();
              if (!f || f.disabled || /^Next/.test(f.textContent)) {
                return 1;
              }
              f.click();
            })
          ) {
            break;
          }
          await p.waitForTimeout(70);
        }
      }
      console.log(n, 'cards looked at');
      return;
    }
    for (const r of a.split(',')) {
      await p.evaluate(r => {
        location.hash = r;
      }, r);
      await p.waitForTimeout(r.match(/today|studio|lesson|brief|game|job-/) ? 1200 : 350);
      const o = await p.evaluate(look);
      if (bad(o)) {
        console.log('CHECK', r, JSON.stringify(o));
      }
      if (!process.env.NOSHOT) {
        await p
          .screenshot({ path: OUT + `p_${w}_${r}.png`, fullPage: true, timeout: 20000 })
          .catch(e => console.log('shot', e.message.slice(0, 80)));
      }
    }
    console.log(a.split(',').length, 'pages');
  }
).catch(e => console.log('FAIL', e.message));
