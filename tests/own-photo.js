/* Your own photo inside an assignment: what its settings prove, taking it again, comparing, and what stays on the device. node own-photo.js <width> <height> */
import { EXIF_PHOTO, OUT, go } from './lib.js';

const w = +process.argv[2] || 1280;
const h = +process.argv[3] || 900;
let bad = 0;
const ok = (n, v, x) => {
  if (!v) {
    bad++;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 600));
};

/* The settings that every assignment suggests, as a camera would write them. They must pass. */
const KIT = [16, 50, 3.5, 5.6];
const PRIME = [35, 35, 1.8, 1.8];
const dim = { white: 0, black: 0, mean: 60 };
const SUGGESTED = {
  r1: { n: 5.6, t: 1 / 60, iso: 800, f: 50, lens: KIT },
  r2: { n: 1.8, t: 1 / 2000, iso: 100, f: 35, ec: 1, mode: 3, lens: PRIME },
  r3: { n: 3.5, t: 1 / 15, iso: 1600, f: 16, lens: KIT },
  r4: { n: 1.8, t: 1 / 60, iso: 200, f: 35, lens: PRIME },
  r5: { n: 3.5, t: 1 / 15, iso: 3200, f: 16, lens: KIT },
  r6: { n: 5.6, t: 1 / 125, iso: 800, f: 50, lens: KIT },
  r7: { n: 3.5, t: 1 / 125, iso: 800, f: 16, lens: KIT },
  r8: { n: 11, t: 1, iso: 100, f: 16, lens: KIT },
  r9: { n: 8, t: 1 / 60, iso: 100, f: 16, lens: KIT },
  r10: { n: 1.8, t: 1 / 60, iso: 6400, f: 35, lens: PRIME },
  r11: { n: 5.6, t: 1 / 1000, iso: 1000, f: 50, lens: KIT },
  r12: { n: 5.6, t: 1 / 500, iso: 1000, f: 50, lens: KIT },
  r13: { n: 3.5, t: 1 / 125, iso: 12800, f: 16, lens: KIT },
  r14: { n: 22, t: 0.5, iso: 100, f: 35, lens: KIT },
  r15: { n: 16, t: 6, iso: 100, f: 16, lens: KIT },
  r16: { n: 11, t: 10, iso: 100, f: 16, lens: KIT },
  r17: { n: 11, t: 1 / 30, iso: 100, f: 35, lens: KIT },
  r18: { n: 11, t: 8, iso: 100, f: 16, lens: KIT },
  r19: { n: 5.6, t: 1 / 1000, iso: 2000, f: 50, mode: 1, lens: KIT }
};

/* The block with the settings, as a camera writes it: a main list that points to a second one. */
function settingsBlock(o) {
  const b = Buffer.alloc(600);
  let free = 300;
  b.write('II*\0', 0, 'latin1');
  b.writeUInt32LE(8, 4);
  const write = (at, tags) => {
    b.writeUInt16LE(tags.length, at);
    tags.forEach(([tag, type, value], i) => {
      const q = at + 2 + i * 12;
      b.writeUInt16LE(tag, q);
      b.writeUInt16LE(type, q + 2);
      if (type === 2) {
        b.writeUInt32LE(value.length + 1, q + 4);
        b.writeUInt32LE(free, q + 8);
        b.write(value + '\0', free, 'latin1');
        free += value.length + 2;
      } else if (type === 5 || type === 10) {
        const list = [value].flat();
        b.writeUInt32LE(list.length, q + 4);
        b.writeUInt32LE(free, q + 8);
        for (const v of list) {
          const under = v < 1 && v > 0 ? Math.round(1000 / v) : 1000;
          b.writeInt32LE(v < 1 && v > 0 ? 1000 : Math.round(v * 1000), free);
          b.writeInt32LE(under, free + 4);
          free += 8;
        }
      } else {
        b.writeUInt32LE(1, q + 4);
        b.writeUInt32LE(value, q + 8);
      }
    });
  };
  write(8, [
    [0x10f, 2, 'SONY'],
    [0x110, 2, 'ILCE-6700'],
    [0x8769, 4, 80]
  ]);
  write(
    80,
    [
      [0x829a, 5, o.t],
      [0x829d, 5, o.n],
      [0x8822, 3, o.mode],
      [0x8827, 3, o.iso],
      [0x9003, 2, o.at],
      [0x9204, 10, o.ec],
      [0x920a, 5, o.f],
      [0xa405, 3, o.f && Math.round(o.f * 1.5)],
      [0xa432, 5, o.lens]
    ].filter(t => t[2] !== undefined)
  );
  return b;
}
const withSettings = (jpeg, o) => {
  const block = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), settingsBlock(o)]);
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(block.length + 2, 2);
  return Buffer.concat([jpeg.subarray(0, 2), head, block, jpeg.subarray(2)]);
};

await go({ n: `own-photo ${w}`, w, h, touch: w < 700, hash: '#real-r11' }, async (p, errs) => {
  const wait = ms => p.waitForTimeout(ms);
  const text = s => p.$eval(s, e => e.innerText.replace(/\s+/g, ' '));
  const say = () => text('.mis[open] .mine .say');
  const add = async (name, buffer) => {
    await p.setInputFiles('.mis[open] .fi', { name, mimeType: 'image/jpeg', buffer });
    await p.waitForFunction(() => !/Reading/.test(document.querySelector('.mis[open] .mine').textContent));
    await wait(250);
  };
  const open = async id => {
    await p.evaluate(i => (location.hash = 'real-' + i), id);
    await p.waitForSelector(`.mis[open][data-id=${id}] .fi`, { state: 'attached' });
    await wait(150);
  };
  await p.waitForSelector('.mis[open] .fi', { state: 'attached' });

  const all = await p.evaluate(
    ([S, light]) =>
      REAL_MISSIONS.map(m => ({
        id: m.id,
        facts: S[m.id] && checkPhoto(m.id, { e: S[m.id], light }),
        lost: (checkPhoto(m.id, { e: { iso: 1e6 }, light: null }) || []).map(f => f.say),
        lines: m.ok.length
      })),
    [SUGGESTED, dim]
  );
  for (const m of all) {
    ok(
      `${m.id}: the suggested settings pass`,
      m.facts && m.facts.length && m.facts.every(f => f.v === 1 && (f.tick === undefined || f.tick < m.lines)),
      m
    );
    ok(`${m.id}: a file that says little breaks nothing`, m.lost.every(Boolean) && !/undefined|NaN/.test(m.lost.join()), m.lost);
  }
  /* every miss is explained, whichever side it is on */
  const odd = await p.evaluate(() => {
    const out = [];
    for (const id of REAL_MISSIONS.map(m => m.id)) {
      for (const e of [
        { n: 22, t: 1 / 4000, iso: 51200, f: 10, ec: -2, mode: 2 },
        { n: 1.4, t: 60, iso: 51200, f: 300, ec: 0, mode: 3 }
      ]) {
        for (const f of checkPhoto(id, { e, light: { white: 0.5, black: 0, mean: 200 } })) {
          if (/undefined|NaN|null/.test(f.say) || (f.v === 0 && !/\. .+/.test(f.say))) {
            out.push([id, f]);
          }
        }
      }
    }
    return out;
  });
  ok('every miss says what to change', !odd.length, odd);

  const plain = await p.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 2400;
    c.height = 1600;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 2400, 1600);
    g.addColorStop(0, '#345');
    g.addColorStop(1, '#a98');
    x.fillStyle = g;
    x.fillRect(0, 0, 2400, 1600);
    x.fillStyle = '#e8e0d0';
    x.fillRect(900, 500, 300, 800);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
    return [...new Uint8Array(await b.arrayBuffer())];
  });
  const jpeg = Buffer.from(plain);
  const slow = withSettings(jpeg, { t: 1 / 250, n: 5.6, iso: 3200, f: 50, mode: 3, at: '2026:07:01 10:00:00', lens: KIT });
  const fast = withSettings(jpeg, { t: 1 / 1000, n: 5.6, iso: 6400, f: 50, mode: 4, at: '2026:07:01 10:05:00', lens: KIT });

  await add('a.jpg', slow);
  ok(
    'says what worked and what to change',
    /1 of 2 fit/.test(await say()) && /Not yet: 1\/1000 or faster 1\/250\./.test(await text('.facts')),
    [await say(), await text('.facts')]
  );
  ok('shows its settings', /f\/5\.6, 1\/250, ISO 3200, 50 mm/.test(await text('.mine figcaption')), await text('.mine figcaption'));
  ok('what happened is read out', await p.evaluate(() => document.activeElement.classList.contains('say')));
  await add('a.jpg', slow);
  ok('the same photo again is not a new one', (await p.locator('.mine figure').count()) === 1 && /already added/.test(await text('.mine')));
  await add('b.jpg', fast);
  ok('two photos side by side', (await p.locator('.mine figure').count()) === 2);
  ok('all settings fit', /Your settings fit/.test(await say()), await say());
  ok(
    'says what became better',
    /1\/250 became 1\/1000, ISO 3200 became ISO 6400\. Now right: 1\/1000 or faster/.test(await text('.mine')),
    await text('.mine')
  );
  await p.screenshot({ path: `${OUT}own_${w}.png`, fullPage: true });
  const room = await p.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    low: [...document.querySelectorAll('.mis[open] .mine :is(button, label)')].filter(e => e.getBoundingClientRect().height < 43.5).length
  }));
  ok('fits the screen, and everything can be pressed', room.over <= 0 && !room.low, room);

  await p.locator('.mine .big').last().click();
  await wait(200);
  await p.locator('.zm').click({ position: { x: 60, y: 60 } });
  await wait(100);
  ok('enlarged where one taps', (await p.getAttribute('.zm', 'aria-pressed')) === 'true' && /Tap what/.test(await text('.view.own')));
  await p.screenshot({ path: `${OUT}own_large_${w}.png` });
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Escape');
  await wait(150);
  ok(
    'closed, and back where one was',
    await p.evaluate(() => !document.querySelector('dialog') && document.activeElement.className === 'big')
  );

  await p.reload();
  await p.waitForSelector('.mine figure');
  ok('both photos are still there after a reload', (await p.locator('.mine figure').count()) === 2);
  ok('nothing of them is in the progress', !(await p.evaluate(() => localStorage.getItem('a6700trainer.v1') || '')).includes('b.jpg'));
  await p.click('.mine .off');
  await wait(250);
  ok('removed, the one before is left', (await p.locator('.mine figure').count()) === 1 && /1\/250/.test(await text('.mine figcaption')));

  // a line that the file proves is ticked, the others stay with the person
  await open('r16');
  await add('c.jpg', withSettings(jpeg, { t: 10, n: 11, iso: 100, f: 16, at: '2026:07:02 23:00:00', lens: KIT }));
  await open('r15');
  await add('d.jpg', withSettings(jpeg, { t: 6, n: 16, iso: 100, f: 16, at: '2026:07:02 23:10:00', lens: KIT }));
  const ticks = await p.evaluate(() => [
    [...document.querySelectorAll('.mis[open] .cks input')].map(x => +x.checked).join(''),
    progress.real.r15.c.join(),
    progress.real.r15.d,
    document.querySelector('.mis[open] .dn').disabled
  ]);
  ok('ISO 100 is ticked, the rest is not', ticks[0] === '001' && ticks[1] === '2' && !ticks[2] && ticks[3], ticks);

  // files that say less
  await open('r1');
  await p.setInputFiles('.mis[open] .fi', EXIF_PHOTO);
  await wait(900);
  ok('a phone is not compared', /small sensor/.test(await say()) && !(await p.locator('.mis[open] .facts').count()), await say());
  await open('r3');
  await add('e.jpg', jpeg);
  ok('a file without settings says so', /no settings/.test(await say()), await say());
  await open('r8');
  await add('f.arw', settingsBlock({ t: 2, n: 11, iso: 100, f: 16, at: '2026:07:03 12:00:00', lens: KIT }));
  ok(
    'a RAW file is checked without a picture',
    /Your settings fit/.test(await say()) && /cannot show/.test(await text('.mine')),
    await text('.mine')
  );
  await open('r9');
  await add('g.txt', Buffer.from('not a photo at all, only words'));
  ok(
    'something else is refused',
    /not a photo/.test(await text('.mine')) && !(await p.locator('.mis[open] figure').count()),
    await text('.mine')
  );

  await p.evaluate(() => startOver());
  await wait(300);
  await p.reload();
  await open('r11');
  await wait(300);
  ok('starting over removes the photos', !(await p.locator('.mine figure').count()));

  // a browser that keeps nothing
  await p.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }));
  await p.reload();
  await open('r11');
  await add('a.jpg', slow);
  ok(
    'works without storage and says so',
    /cannot keep photos/.test(await text('.mine')) && (await p.locator('.mine figure').count()) === 1,
    await text('.mine')
  );
  ok('no page errors', !errs.length, errs);
}).catch(e => {
  bad++;
  console.log('FAIL', e.message.slice(0, 400));
});
console.log(bad ? bad + ' FAILED' : 'all fine');
process.exit(bad ? 1 : 0);
