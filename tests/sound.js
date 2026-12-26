/* Music and sounds of the place in the Studio: when they begin and end, whether they can be turned off for good, and whether every scene has some that are neither silent nor too loud. */
import { go, resize } from './lib.js';

const ok = (name, good, more) => console.log(good ? 'ok  ' : 'FAIL', name, good ? '' : JSON.stringify(more));

await go({ n: 'sound', w: 390, h: 844, hash: '#studio' }, async p => {
  const heardNow = () => p.evaluate(() => heard());
  const wait = f => p.waitForFunction(f, null, { timeout: 15000 }).catch(() => {});
  await p.waitForSelector('.snb');
  ok('silent before the first touch', (await heardNow()) === null, await heardNow());
  await p.click('.vf canvas.v');
  await wait(() => heard() && heard().state === 'running');
  let h = await heardNow();
  ok('begins with the first touch', h && h.scene === 'portrait' && h.choice === 'both' && h.state === 'running', h);
  await p.click('.sc[data-s=cafe]');
  h = await heardNow();
  ok('changes with the scene', h && h.scene === 'cafe', h);

  await p.click('.snb');
  ok('the button turns it off', (await heardNow()) === null && (await p.getAttribute('.snb', 'aria-label')).startsWith('Turn on'));
  await p.click('.sc[data-s=sea]');
  ok('another scene stays silent', (await heardNow()) === null);
  await p.reload();
  await p.click('.vf canvas.v');
  ok('and so does the next visit', (await p.evaluate(() => isQuiet())) && (await heardNow()) === null);
  await p.click('.snb');
  h = await heardNow();
  ok('the button turns it on again', h !== null, h);

  await p.evaluate(() => (location.hash = 'lesson-ap'));
  await p.waitForFunction(() => !document.querySelector('.stu'));
  await wait(() => heard() === null);
  ok('lessons are silent', (await heardNow()) === null);

  await p.evaluate(() => (location.hash = 'progress'));
  await p.waitForSelector('.bgs select');
  await p.selectOption('.bgs select', 'music');
  h = await heardNow();
  ok('a choice in the settings can be heard', h && h.choice === 'music', h);
  await p.selectOption('.bgs select', 'none');
  ok('nothing means nothing', (await heardNow()) === null);
  const kept = await p.evaluate(() => {
    const quiet = cleanProgress(JSON.parse(JSON.stringify(progress))).set;
    progress.set = { snd: 0 };
    const old = isQuiet();
    progress.set = { snd: 1, vol: 900, back: 'x', mute: 7 };
    return { quiet, old, volume: backgroundVolume(), choice: backgroundChoice() };
  });
  ok('the choice survives a backup', kept.quiet.mute === 'yes' && kept.quiet.back === 'music', kept);
  ok('who had turned off all sounds gets no music', kept.old, kept);
  ok('damaged settings do no harm', kept.volume === 100 && kept.choice === 'both', kept);

  const scenes = await p.evaluate(async () => {
    const bad = [];
    const ids = Object.keys(SCENES)
      .filter(k => inStudio(SCENES[k]))
      .concat('a scene without sounds');
    for (const [id, s] of Object.entries(SOUNDSCAPES)) {
      const wrong = s.place.filter(x => !PLACE_SOUNDS.includes(x[0]));
      if (wrong.length) {
        bad.push([id, 'unknown', wrong]);
      }
    }
    for (const id of ids) {
      for (const choice of ['place', 'music']) {
        const seconds = 14;
        const ctx = new OfflineAudioContext(2, seconds * 16000, 16000);
        makeSoundscape(ctx, ctx.destination, id, choice, 0).fill(seconds);
        const d = (await ctx.startRendering()).getChannelData(0);
        let top = 0;
        let sum = 0;
        for (const v of d) {
          top = Math.max(top, Math.abs(v));
          sum += v * v;
        }
        const mean = Math.sqrt(sum / d.length);
        if (!(mean > 0.0008 && top < 0.7)) {
          bad.push([id, choice, mean, top]);
        }
      }
    }
    return bad;
  });
  ok('every scene can be heard and none is too loud', !scenes.length, scenes);

  /* After the last chord the first one comes again. There the music must not get quieter than between any two other chords, and nothing may click. */
  const seams = await p.evaluate(async () => {
    const bad = [];
    for (const id of ['stars', 'birthday', 'living']) {
      const m = SOUNDSCAPES[id].music;
      const bars = m.theme ? m.theme.length * 3 : m.chords.length * 5;
      const seam = 1.2 + bars * m.beats * m.beat;
      const rate = 8000;
      const ctx = new OfflineAudioContext(1, Math.ceil((seam + 20) * rate), rate);
      makeSoundscape(ctx, ctx.destination, id, 'music', 0).fill(seam + 20);
      const d = (await ctx.startRendering()).getChannelData(0);
      const loud = t => Math.sqrt(d.subarray(t * rate, (t + 1) * rate).reduce((sum, v) => sum + v * v, 0) / rate);
      const all = Array.from({ length: Math.floor(seam) }, (_, i) => loud(i + 8)).sort((a, b) => a - b);
      const usual = all[all.length >> 1];
      const least = Math.min(...Array.from({ length: 16 }, (_, i) => loud(Math.floor(seam) - 8 + i)));
      if (least < usual * 0.4) {
        bad.push([id, least, usual]);
      }
    }
    return bad;
  });
  ok('the music goes round without a gap', !seams.length, seams);

  /* The button stands beside the one for the whole screen, and the words of the viewfinder keep clear of both. */
  await p.evaluate(() => (location.hash = 'studio'));
  await p.waitForSelector('.snb');
  for (const [w, h] of [
    [390, 844],
    [844, 390],
    [1280, 800]
  ]) {
    await resize(p, w, h);
    const m = await p.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect();
      const [a, b, t] = [box('.snb'), box('.fsb'), box('.osd .t')];
      return { gap: b.left - a.right, size: Math.min(a.width, a.height), words: a.left - t.right };
    });
    ok(`the button has its place at ${w} × ${h}`, m.gap >= 0 && m.size >= 44 && m.words >= 0, m);
  }
});
