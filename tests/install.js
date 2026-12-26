/* The installed website: works without internet after the first visit, and a new version takes over the next time it is opened. */
import { launch, serve } from './lib.js';

let bad = 0;
const ok = (name, passed, details) => {
  if (!passed) {
    bad++;
  }
  console.log(passed ? 'ok  ' : 'FAIL', name, passed ? '' : JSON.stringify(details));
};

const extra = {};
const site = await serve('web', new Set(), extra);
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.addInitScript(() => (window.SIMQ = 1));

await page.goto(site.url);
await page.evaluate(() => navigator.serviceWorker.ready);
const files = await page.evaluate(async () => {
  const names = await caches.keys();
  return (await Promise.all(names.map(async name => (await (await caches.open(name)).keys()).length))).reduce((a, b) => a + b, 0);
});
ok('every file is kept on the device', files > 200, files);

await context.setOffline(true);
await page.goto(site.url + '#studio');
await page.reload();
await page.waitForSelector('.stu .shut');
await page.waitForFunction(() => Sim.isLoaded(document.querySelector('.sc[aria-pressed=true]').dataset.s), null, { timeout: 15000 });
for (const id of ['living', 'lookout', 'walk3']) {
  ok('without internet: ' + id, await page.evaluate(async id => !!(await Sim.load(id)), id));
}
ok('without internet: games', await page.evaluate(async () => !!(await Sim.image((await Sim.pictures('pano')).pano))));
await page.evaluate(() => {
  progress.les.why = 1;
  saveProgress();
});

await context.setOffline(false);
extra['sw.js'] = '\n// a newer version';
/* waitForFunction() takes a promise for a yes, so this asks again and again. The page may load itself anew in between. */
const waiting = () => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting).catch(() => null);
const until = async answer => {
  for (let i = 0; i < 100; i++) {
    if ((await waiting()) === answer) {
      return true;
    }
    await page.waitForTimeout(200);
  }
  return false;
};
await page.reload();
ok('a new version waits while the trainer is open', await until(true));
await page.reload();
ok('at the next start it waits no longer', await until(false));
await page.waitForSelector('#nav a');
ok('and takes over at the next start, with your progress', await page.evaluate(() => progress.les.why === 1));

const manifest = await (await fetch(site.url + 'manifest.webmanifest')).json();
const icons = await Promise.all(manifest.icons.map(async icon => (await fetch(site.url + icon.src)).status));
ok(
  'the icons are there',
  icons.every(status => status === 200),
  icons
);
ok('no page errors', !errors.length, errors);

console.log(bad ? bad + ' FAILED' : 'all passed');
await browser.close();
site.close();
process.exit(bad ? 1 : 0);
