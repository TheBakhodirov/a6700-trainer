// Contrast of every visible text on the main pages against its background, node contrast.js [light|dark] [phone]. Text over pictures is skipped.
import { go } from './lib.js';

const [theme = 'light', phone] = process.argv.slice(2);

/* Runs in the page. Text needs 4.5 to 1, large text 3 to 1, and so does the edge of a control that shows where one can press. */
function faint() {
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
  /* The colour behind something, and how much of it shows through. */
  const behind = e => {
    let op = 1;
    let bg = [255, 255, 255, 1];
    const st = [];
    for (let x = e; x; x = x.parentElement) {
      const c = getComputedStyle(x);
      op *= +c.opacity;
      st.push(rgb(c.backgroundColor));
    }
    for (const c of st.reverse()) {
      bg = over(c, bg);
    }
    return [bg, op];
  };
  const ratio = (colour, bg, op) => {
    const [r, g, b, a] = rgb(colour);
    const x = L(over([r, g, b, a * op], bg));
    const y = L(bg);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const name = e => (e.className && typeof e.className === 'string' ? e.tagName + '.' + e.className : e.tagName);
  const out = [];
  for (const e of document.querySelectorAll('header *,main *,dialog[open] *')) {
    const t = [...e.childNodes]
      .filter(n => n.nodeType === 3)
      .map(n => n.data.trim())
      .join(' ')
      .trim();
    const dial = e.matches('.wh:not([aria-disabled=true]) b.on'); // the other values fade out on purpose
    if (!t || (!dial && e.closest('.vf,.osd,option,.vh,.wh,:disabled,.stage,.cmp,script,style'))) {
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
    const [bg, op] = behind(e);
    const k = ratio(s.color, bg, op);
    const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700);
    if (k < (big ? 3 : 4.5)) {
      out.push([k.toFixed(2), name(e), t.slice(0, 30)].join(' | '));
    }
  }
  for (const e of document.querySelectorAll(
    'main :is(select,input:not([type=range],[type=file]),textarea,.chip,.few [aria-pressed=true] canvas):not(:disabled)'
  )) {
    if (!e.getBoundingClientRect().width) {
      continue;
    }
    const s = getComputedStyle(e);
    const [bg, op] = behind(e.parentElement);
    const edge = parseFloat(s.outlineWidth) && s.outlineStyle !== 'none' ? s.outlineColor : s.borderTopColor;
    const k = Math.max(ratio(edge, bg, op * +s.opacity), ratio(s.backgroundColor, bg, op * +s.opacity));
    if (k < 3) {
      out.push([k.toFixed(2), 'edge of ' + name(e), (e.textContent || e.type || '').slice(0, 30)].join(' | '));
    }
  }
  return out;
}

const size = phone ? { w: 390, h: 844, touch: true } : { w: 1280, h: 850 };
go({ n: `contrast ${theme} ${size.w}`, ...size, dark: theme === 'dark' }, async p => {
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
  const look = async where => {
    for (const l of await p.evaluate(faint)) {
      const k = l.split(' | ').slice(0, 2).join();
      if (!seen[k]) {
        seen[k] = 1;
        console.log(where, '|', l);
      }
    }
  };
  for (const r of 'today,learn,studio,brief-b4,a6700-body,a6700-first,a6700-menu,a6700-setup,a6700-recall,a6700-specs,a6700-lenses,compare,lab-bag,lab-first,lab-jobs,lab-jobs-3,lab-guess,lens-p70350,lens-s105,games,game-stops,game-recipe,game-frame,field,mission-m1,real-r1,reader,pocket,progress,review,lesson-tri,lesson-why,quiz,wrong,erase,own'.split(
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
    await look(r);
  }

  // everything that the camera of the Studio can show
  const open = async (hash, ready) => {
    await p.evaluate(hash => (location.hash = hash), hash);
    await p.waitForFunction(ready);
    await p.waitForFunction(() => !document.querySelector('.cam .msg')?.textContent);
    await p.waitForTimeout(250);
  };
  const press = async (where, ...names) => {
    for (const name of names) {
      await p.evaluate(name => {
        const all = [...document.querySelectorAll('.stu :is(.ctl .tabs button, .chip, .md button, .vals button)')];
        all.find(b => (b.querySelector('small') || b).textContent === name).click();
      }, name);
    }
    await p.waitForTimeout(250);
    await look(where + ', ' + names.join(', '));
  };
  const drive = value =>
    p.evaluate(value => {
      const list = document.querySelector('.stu [data-f=drive]');
      list.value = value;
      list.dispatchEvent(new Event('change'));
    }, value);
  const burst = async (scene, value) => {
    await open('today', () => !document.querySelector('.stu'));
    await open('brief-' + scene, () => document.querySelector('.stu .shut'));
    await press('Studio', 'M');
    await drive(value);
    await p.click('.stu .shut');
    await p.waitForSelector('.pick');
    await p.waitForTimeout(400);
    await look('choice, ' + value);
    await p.click('.few button:nth-child(2)');
    await look('another one of them');
    await p.click('.pick .btn:not(.q)');
    await p.waitForSelector('.stu .says');
    await look('comment on the photo');
  };
  await open('brief-b4', () => document.querySelector('.briefs [aria-current]'));
  await press('Studio', 'Exposure');
  if (phone) {
    for (const name of ['Shutter', 'Exp. comp.', 'ISO', 'Zoom']) {
      await press('Studio', name);
    }
  }
  await press('Studio', 'Focus', 'AF-C', 'Tracking');
  await press('Studio', 'Manual', 'Magnifier');
  await press('Studio', 'Lens', 'Tripod');
  await press('Studio', 'Picture', 'Zebra');
  const macro = await p.evaluate(() => BRIEFS.find(b => b.s === 'bloom').id);
  await open('brief-' + macro, () => document.querySelector('.briefs [aria-current]'));
  await press('close-ups', 'Exposure');
  if (phone) {
    await press('close-ups', 'Distance');
  }
  await burst('b2', 'hi');
  await burst('b3', 'bracket2');
  await p.waitForFunction(() => document.querySelector('.stu .last img') && !document.querySelector('.stu .done'));
  await p.click('.stu .last');
  await p.waitForSelector('.view[open]');
  await p.waitForTimeout(300);
  await look('an open photo');
  await p.keyboard.press('Escape');

  // one card of every kind of tool that the lessons have
  const cards = await p.evaluate(() => {
    const had = new Set();
    const list = [];
    for (const l of LESSONS) {
      l.cards.forEach((c, i) => {
        if (typeof c === 'object') {
          const kinds = [c.w, ...Object.entries(c.o || {}).flatMap(([k, v]) => (Array.isArray(v) ? v.map(x => k + x) : k))].filter(
            k => !had.has(k)
          );
          if (kinds.length) {
            kinds.forEach(k => had.add(k));
            list.push([l.id, i]);
          }
        }
      });
    }
    return list;
  });
  for (const [id, i] of cards) {
    await p.evaluate(
      ([id, i]) => {
        localStorage.setItem(STORE_KEY + '.at', JSON.stringify({ id, i, r: 0, a: {} }));
        location.hash = '';
        location.hash = 'lesson-' + id;
      },
      [id, i]
    );
    await p.waitForTimeout(300);
    await look(`lesson ${id}, card ${i + 1}`);
  }
  console.log(cards.length, 'cards of lessons seen');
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
