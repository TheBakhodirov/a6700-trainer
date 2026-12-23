// node fit.js <width> <height>: while any control is used, the whole picture must stay in view and nothing may cover the control. Studio, one lesson of every kind with a picture.
// node fit.js briefs: in every brief the picture, one dial and the shutter button are on the screen of a phone together, also after the longest comment.
import { go } from './lib.js';

const w = +process.argv[2] || 1280;
const h = +process.argv[3] || 800;

/* Runs in the page. Says what is not whole on the screen, or behind something. */
function look(tab) {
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
  const ids = await p.evaluate(() => BRIEFS.map(b => b.id));
  /* The longest comments of free shooting, one for each scene. */
  const comments = await p.evaluate(() => {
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
  for (const [w, h] of [
    [390, 640],
    [375, 667],
    [390, 844],
    [667, 375],
    [844, 390],
    [1280, 800]
  ]) {
    await p.setViewportSize({ width: w, height: h });
    const say = (what, wrong) => {
      if (wrong.length) {
        bad++;
        console.log('NOT OK', `${w}x${h}`, what, wrong.join(', '));
      }
    };
    for (const id of ids) {
      await p.evaluate(id => (location.hash = 'brief-' + id), id);
      await p.waitForFunction(id => document.querySelector(`.briefs [aria-current][href="#brief-${id}"]`), id);
      for (const tab of ['Exposure', 'Focus', 'Lens', 'Picture', 'Exposure']) {
        say(`${id} ${tab}:`, await p.evaluate(look, tab));
      }
      // the checks, at the first touch of a control
      await p.focus('.stu .ctl .wh');
      await p.keyboard.press('ArrowRight');
      say(`${id} checks:`, await p.evaluate(look, 'Exposure'));
      // the comment on a photo with the settings it starts with
      await p.evaluate(id => {
        const b = BRIEFS.find(b => b.id === id);
        document.querySelector('.stu .note').innerHTML = `<p>${notYet(b, Sim.look(Sim.make({ scene: b.s, ...b.cam }), true))}</p>`;
        document.querySelector('.stu .cam').classList.add('says');
      }, id);
      say(`${id} comment:`, await p.evaluate(look, 'Exposure'));
    }
    await p.evaluate(() => (location.hash = 'studio'));
    await p.waitForFunction(() => !document.querySelector('.briefs [aria-current]'));
    for (const [praise, next] of comments) {
      await p.evaluate(
        ([praise, next]) => {
          document.querySelector('.stu .note').innerHTML = `<p class="wk1"><span class="g1">${praise}</span></p><p>${next}</p>`;
          document.querySelector('.stu .cam').classList.add('told', 'says');
        },
        [praise, next]
      );
      say(`“${praise} ${next}”`, await p.evaluate(look, 'Exposure'));
    }
    console.log(`${w}x${h}`, ids.length, 'briefs and', comments.length, 'comments seen');
  }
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

const all = process.argv[2] === 'briefs';
go(all ? { n: 'fit briefs', w: 390, h: 640, touch: true } : { n: `fit ${w}x${h}`, w, h, touch: w < 700 }, all ? briefs : controls).catch(
  e => console.log('FAIL', e.message.slice(0, 300))
);
