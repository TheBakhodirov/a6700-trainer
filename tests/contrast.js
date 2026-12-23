// Contrast of every visible text on the main pages against its background, node contrast.js [dark]. Text over pictures is skipped.
import { go } from './lib.js';

go({ n: 'contrast ' + (process.argv[2] || 'light'), w: 1200, h: 800, dark: process.argv[2] === 'dark' }, async p => {
  await p.evaluate(() => {
    progress.les.tri = 2;
    progress.brief.b1 = 2;
    progress.mis.m1 = { d: dayKey(), n: '', c: [], t: 1 };
    progress.set.own = 1;
    progress.bdg.first = 1;
    progress.best.stops = 3;
    progress.chk.day = { d: dayKey(), v: 1, t: 1, a: 1 };
    saveProgress();
  });
  const seen = {};
  for (const r of 'today,learn,studio,brief-b4,a6700-body,a6700-first,a6700-menu,a6700-setup,a6700-recall,a6700-specs,a6700-lenses,compare,lab-bag,lab-first,lab-jobs,lab-jobs-3,lab-guess,games,game-stops,game-recipe,game-frame,field,mission-m1,real-r1,reader,pocket,progress,review,lesson-tri,lesson-why,quiz,wrong,erase,own'.split(
    ','
  )) {
    if (r === 'quiz') {
      await p.evaluate(() => {
        localStorage.setItem(STORE_KEY + '.at', JSON.stringify({ id: 'tri', i: lessonById('tri').cards.length, r: 0, a: {} }));
        location.hash = 'lesson-tri';
      });
    } else if (r === 'wrong') {
      await p.evaluate(() => {
        const q = lessonById('tri').q[0];
        for (const b of document.querySelectorAll('.lb .opt')) {
          if (b.textContent !== q[1][q[2]]) {
            b.click();
          }
        }
      });
    } else if (r === 'erase') {
      await p.evaluate(() => {
        location.hash = 'progress';
        setTimeout(() => {
          document.querySelector('.wipe').click();
          document.querySelector('.st').textContent = 'Not saved here at all';
          document.querySelector('.bk .st').textContent = 'Bad news';
          document.querySelector('.bk .st').classList.add('bad');
        }, 150);
      });
    } else {
      await p.evaluate(
        r => {
          location.hash = r;
        },
        r === 'own' ? 'today' : r
      );
    }
    await p.waitForTimeout(350);
    const o = await p.evaluate(() => {
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      cv.canvas.width = cv.canvas.height = 1;
      const rgb = c => {
        cv.clearRect(0, 0, 1, 1);
        cv.fillStyle = '#000';
        cv.fillStyle = c;
        cv.fillRect(0, 0, 1, 1);
        const d = cv.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
      const L = c => {
        const f = c.slice(0, 3).map(v => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
      };
      const out = [];
      for (const e of document.querySelectorAll('header *,main *')) {
        const t = [...e.childNodes]
          .filter(n => n.nodeType === 3)
          .map(n => n.data.trim())
          .join(' ')
          .trim();
        if (!t || e.closest('.vf,.osd,option,.vh,.wh,:disabled,.stage,.cmp,script,style')) {
          continue;
        }
        const b = e.getBoundingClientRect();
        if (!b.width || !b.height) {
          continue;
        }
        const s = getComputedStyle(e);
        const svg = e.closest('svg');
        if (svg) {
          continue;
        }
        let bg;
        let op = 1;
        const st = [];
        for (let x = e; x; x = x.parentElement) {
          const c = getComputedStyle(x);
          op *= +c.opacity;
          st.push(rgb(c.backgroundColor));
          if (c.backgroundImage !== 'none') {
            st.push([128, 128, 128, 0]);
          }
        }
        bg = [255, 255, 255, 1];
        for (const c of st.reverse()) {
          bg = over(c, bg);
        }
        let fg = rgb(s.color);
        fg = over([fg[0], fg[1], fg[2], fg[3] * op], bg);
        const a = L(fg);
        const d = L(bg);
        const k = (Math.max(a, d) + 0.05) / (Math.min(a, d) + 0.05);
        const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700);
        if (k < (big ? 3 : 4.5)) {
          out.push(
            [k.toFixed(2), e.className && typeof e.className === 'string' ? e.tagName + '.' + e.className : e.tagName, t.slice(0, 30)].join(
              ' | '
            )
          );
        }
      }
      return out;
    });
    for (const l of o) {
      const k = l.split(' | ').slice(0, 2).join();
      if (!seen[k]) {
        seen[k] = 1;
        console.log(r, '|', l);
      }
    }
  }
  console.log(Object.keys(seen).length, 'kinds too faint');

  // every camera is dark, also when the page is light
  for (const r of ['lab', 'studio', 'lesson-ap']) {
    await p.evaluate(r => (location.hash = r), r);
    for (let i = 0; i < 9 && !(await p.locator('.cam .vf').count()); i++) {
      await p.locator('.foot .btn').last().click();
    }
    await p.locator('.cam .vf').first().waitFor();
    const light = await p.evaluate(() => {
      for (let e = document.querySelector('.cam .vf').parentElement; e; e = e.parentElement) {
        const [red, , , alpha] = getComputedStyle(e)
          .backgroundColor.match(/[\d.]+/g)
          .map(Number);
        if (alpha !== 0) {
          return red;
        }
      }
    });
    console.log(light < 60 ? 'ok  ' : 'FAIL', 'the camera is dark:', r, light);
  }
}).catch(e => console.log('FAIL', e.message.slice(0, 200)));
