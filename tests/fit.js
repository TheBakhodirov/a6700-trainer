// node fit.js <width> <height>: while any control is used, the whole picture must stay in view and nothing may cover the control. Studio, one lesson of every kind with a picture.
// node fit.js briefs: in every brief the picture, one dial and the shutter button are on the screen of a phone together, also after the longest comment. node fit.js briefs 1/3: a third of them.
// node fit.js message: a short message covers neither the picture nor the shutter button, in the Studio, in its whole screen and in a lesson, in all sizes.
import { go, resize } from './lib.js';

const w = +process.argv[2] || 1280;
const h = +process.argv[3] || 800;

const PHONES = [
  [390, 640],
  [375, 667],
  [390, 844],
  [667, 375],
  [844, 390],
  [1280, 800] // and one computer
];

/* Runs in the page. Says what is not whole on the screen, or behind something. */
function notWhole(tab) {
  const button = [...document.querySelectorAll('.stu .ctl .tabs button')].find(b => b.textContent === tab);
  if (button.getAttribute('aria-pressed') !== 'true') {
    button.click();
  }
  const upright = innerWidth <= 900 && innerHeight > 540;
  scrollTo({ top: upright ? document.querySelector('#top').offsetHeight : 0, behavior: 'instant' });
  const wrong = [];
  const whole = (name, e, min) => {
    if (!e) {
      wrong.push(name + ' is missing');
      return;
    }
    const b = e.getBoundingClientRect();
    if (b.width < min || b.height < min) {
      wrong.push(`${name} is ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    for (const [x, y] of [
      [0.5, 0.03],
      [0.03, 0.5],
      [0.97, 0.5],
      [0.5, 0.97]
    ]) {
      const at = document.elementFromPoint(b.x + b.width * x, b.y + b.height * y);
      if (!at || !(e.contains(at) || at.contains(e))) {
        wrong.push(`${name} is ${at ? 'behind ' + (at.className || at.tagName) : 'off the screen'}`);
        return;
      }
    }
  };
  whole('picture', document.querySelector('.stu .vf'), 200);
  whole('shutter button', document.querySelector('.stu .shut'), 44);
  if (tab === 'Exposure') {
    // beside a large picture stand all dials, on a phone only one
    const dials = [...document.querySelectorAll('.stu .ctl .wh')].filter(e => e.offsetParent);
    dials.forEach(e => whole(e.getAttribute('aria-label'), e, 40));
    if (!dials.length) {
      wrong.push('no dial');
    }
    const words = [...document.querySelectorAll('.stu .note > *, .stu .goal > *')].filter(
      e => e.offsetParent && getComputedStyle(e).visibility === 'visible'
    );
    words.forEach(e => {
      const line = document.createRange();
      line.selectNodeContents(e);
      const b = line.getBoundingClientRect();
      const at = document.elementFromPoint(b.x + 3, b.bottom - 3);
      if (!at || !(e.contains(at) || at.contains(e))) {
        wrong.push('words are cut off: ' + e.textContent.slice(0, 40));
      }
    });
    if (!words.length) {
      wrong.push('no words');
    }
  }
  return wrong;
}

async function briefs(p) {
  let bad = 0;
  await p.addStyleTag({ content: '#toast{display:none!important}' });
  const [part, parts] = (process.argv[3] || '1/1').split('/').map(Number);
  const mine = (_, i) => i % parts === part - 1;
  const ids = (await p.evaluate(() => BRIEFS.map(b => b.id))).filter(mine);
  /* The longest comments of free shooting, one for each scene. */
  const longest = await p.evaluate(() => {
    const longest = {};
    for (const scene in Sim.scenes) {
      if (!inStudio(Sim.scenes[scene])) {
        continue;
      }
      for (const [T, N, f] of [0, 12, 24, 36].flatMap(T => [3, 12, 24].flatMap(N => [0, 99].map(f => [T, N, f])))) {
        for (const [ec, pan, S] of [
          [0, false, -1],
          [0, true, 0],
          [0, false, 15]
        ]) {
          const c = Sim.make({ scene, mode: 'M', T, N, ec, pan, auto: S < 0, S: Math.max(0, S) });
          const all = focalsFor(c);
          c.f = f ? all.at(-1) : all[0];
          const words = reviewWords(Sim.look(c), {});
          if (words.join('').length > (longest[scene] || []).join('').length) {
            longest[scene] = words;
          }
        }
      }
    }
    return Object.values(longest);
  });
  const comments = longest.filter(mine);
  await p.addScriptTag({ content: notWhole.toString() });
  /* The comment is there from the start, only not to be seen, because all words share one place and the longest decides how high it is. */
  const see = async (what, comment) => {
    for (const [w, h] of PHONES) {
      await resize(p, w, h);
      const wrong = await p.evaluate(comment => {
        const cam = document.querySelector('.stu .cam');
        const goal = document.querySelector('.stu .goal');
        document.querySelector('.stu .note').innerHTML = comment;
        const out = goal ? ['Focus', 'Lens', 'Picture', 'Exposure'].map(tab => [tab, notWhole(tab)]) : [];
        const checks = goal && goal.querySelector('ul');
        if (checks) {
          goal.classList.remove('task');
          out.push(['checks', notWhole('Exposure')]);
        }
        cam.classList.add('told', 'says');
        out.push(['comment', notWhole('Exposure')]);
        cam.classList.remove('told', 'says');
        if (goal) {
          goal.classList.add('task');
        }
        return out.filter(o => o[1].length).map(o => o[0] + ': ' + o[1].join(', '));
      }, comment);
      if (wrong.length) {
        bad++;
        console.log('NOT OK', `${w}x${h}`, what, wrong.join('; '));
      }
    }
  };
  for (const id of ids) {
    await p.evaluate(id => (location.hash = 'brief-' + id), id);
    await p.waitForFunction(id => document.querySelector(`.briefs [aria-current][href="#brief-${id}"]`), id);
    // what is said about a photo with the settings it starts with, after the first hint and after the second
    const steps = await p.evaluate(id => {
      const b = BRIEFS.find(b => b.id === id);
      const lacks = notYet(b, Sim.look(Sim.make({ scene: b.s, ...b.cam }), true));
      return [`<p>${lacks} ${b.i} <button class="hint" type="button">Show the settings</button></p>`, `<p>${lacks} ${b.h}</p>`];
    }, id);
    for (const comment of steps) {
      await see(id, comment);
    }
  }
  /* The final job has a task without checks, and two buttons after each photo. */
  for (const id of (await p.evaluate(() => JOB_PHOTOS.map(j => j.id))).filter(mine)) {
    await p.evaluate(id => (location.hash = 'job-' + id), id);
    await p.waitForFunction(id => document.querySelector('.stu .goal')?.textContent.includes(JOB_PHOTOS.find(j => j.id === id).d), id);
    await see('job ' + id, await p.evaluate(() => document.querySelector('.stu .note').innerHTML));
    await see(
      'job ' + id,
      '<p>Is this the one? Look closely, then decide.</p><p class="row"><button class="btn s" type="button">Choose this photo</button><button class="btn q s" type="button">Zoom in</button></p>'
    );
  }
  await p.evaluate(() => (location.hash = 'studio'));
  await p.waitForFunction(() => document.querySelector('.briefs') && !document.querySelector('.briefs [aria-current]'));
  for (const [praise, next] of comments) {
    await see(
      'shoot freely',
      `<p class="wk1"><span class="g1">${praise}</span></p><p>${next} <button class="cmpb" type="button">Compare with the last one</button></p>`
    );
  }
  console.log(ids.length, 'briefs and', comments.length, 'comments seen');
  console.log(bad ? bad + ' FAILED' : 'all fine');
}

async function controls(p) {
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
}

/* Puts a message on the screen and says what it hides. What the navigation of a phone covers anyway does not count. */
function hidden(text) {
  const bar = document.querySelector('#nav').getBoundingClientRect();
  const low = bar.top > innerHeight / 2 && !document.querySelector('.shoot') ? bar.top : innerHeight;
  const e = document.querySelector('#toast');
  const place = q => {
    const b = q.getBoundingClientRect();
    return { left: b.left, right: b.right, top: b.top, bottom: Math.min(b.bottom, q === e ? innerHeight : low), all: b.bottom };
  };
  const button = document.querySelector('.cam .shut');
  const before = JSON.stringify([place(button), place(document.querySelector('.cam .vf'))]);
  e.textContent = text;
  const off = JSON.stringify(place(e));
  e.classList.add('on');
  const t = place(e);
  const out = [];
  if (off !== JSON.stringify(t) || before !== JSON.stringify([place(button), place(document.querySelector('.cam .vf'))])) {
    out.push('something moves');
  }
  if (t.left < 0 || t.top < 0 || t.right > innerWidth || t.all > innerHeight) {
    out.push('it is not whole on the screen');
  }
  for (const q of ['.cam .vf', '.cam .shut']) {
    const b = place(document.querySelector(q));
    if (Math.min(t.right, b.right) - Math.max(t.left, b.left) > 0.5 && Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top) > 0.5) {
      out.push(`it covers ${q} by ${Math.round(Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top))} px`);
    }
  }
  e.classList.remove('on');
  return out;
}

async function message(p) {
  const texts = ['+20 XP, brief finished', 'Compensation is not used in M with a fixed ISO. Set ISO to AUTO.'];
  const sizes = [
    ...PHONES,
    [320, 568],
    [375, 553],
    [430, 932],
    [568, 320],
    [932, 430],
    [820, 1180],
    [834, 1194],
    [1024, 768],
    [1920, 1080]
  ];
  let bad = 0;
  await p.evaluate(() => {
    delete Element.prototype.requestFullscreen; // as on an iPhone. The window could not change its size in the browser's own full screen
    document.querySelector('#toast').style.transition = 'none';
  });
  const look = async where => {
    for (const [width, height] of sizes) {
      await resize(p, width, height);
      await p.evaluate(() => {
        const button = document.querySelector('.cam .shut');
        const low = document.querySelector('#nav').getBoundingClientRect().top;
        if (!document.querySelector('.stu')) {
          // the worst place for it: just above the lower edge, or the navigation of a phone
          scrollBy({ top: button.getBoundingClientRect().bottom - (low > innerHeight / 2 ? low : innerHeight), behavior: 'instant' });
        }
      });
      for (const text of texts) {
        const wrong = await p.evaluate(hidden, text);
        if (wrong.length) {
          bad++;
          console.log('NOT OK', `${width}x${height}`, where, wrong.join(', '));
        }
      }
    }
  };
  const open = async hash => {
    await p.evaluate(hash => (location.hash = hash), hash);
    await p.waitForSelector('.cam .shut');
    await p.waitForTimeout(400);
  };
  for (const page of ['studio', 'brief-b4']) {
    await open(page);
    await look(page);
    await p.click('.fsb');
    await look(page + ', whole screen');
    await p.click('.fsb');
  }
  const [id, i] = await p.evaluate(() => {
    const l = LESSONS.find(l => l.cards.some(c => c.w === 'cam' && !c.o.noShot));
    return [l.id, l.cards.findIndex(c => c.w === 'cam' && !c.o.noShot)];
  });
  await p.evaluate(([id, i]) => localStorage.setItem(STORE_KEY + '.at', JSON.stringify({ id, i, r: 0, a: {} })), [id, i]);
  await open('lesson-' + id);
  await look('lesson');
  // in the browser's own full screen the message is there, too
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.reload();
  await open('studio');
  await p.click('.fsb');
  await p.waitForFunction(() => document.fullscreenElement);
  if (!(await p.evaluate(() => document.fullscreenElement.contains(document.querySelector('#toast'))))) {
    bad++;
    console.log('NOT OK', 'the full screen of the browser leaves the message behind');
  }
  console.log(bad ? bad + ' FAILED' : 'all fine');
}

const CHECKS = { briefs, message };
const named = CHECKS[process.argv[2]];
go(
  named ? { n: 'fit ' + process.argv[2], w: 390, h: 640, touch: true } : { n: `fit ${w}x${h}`, w, h, touch: w < 700 },
  named || controls
).catch(e => console.log('FAIL', e.message.slice(0, 300)));
