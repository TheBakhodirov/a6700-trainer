/* What the checks share: a browser without a graphics chip, a small web server for the test build, and one way to open the trainer. */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
};

/* The folder of a test build: web or artifact. BUILD=artifact runs the usual checks on the artifact. */
export const DIST = join(import.meta.dirname, '../dist/test');
export const BUILD = process.env.BUILD || 'web';

/* Screenshots land here. */
export const OUT = join(import.meta.dirname, 'out/');
mkdirSync(OUT, { recursive: true });

export const EXIF_PHOTO = join(import.meta.dirname, 'exif.jpg');

export function launch() {
  return chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
}

/* Serves a build on a free port. blocked: file names that answer 404, to see how the trainer copes. extra: { file name: text to add at the end } */
export async function serve(build = BUILD, blocked = new Set(), extra = {}) {
  const folder = join(DIST, build);
  if (!existsSync(join(folder, 'index.html'))) {
    throw Error('No test build. Run: node scripts/build.mjs --test');
  }
  const server = createServer((request, response) => {
    const name = decodeURIComponent(request.url.split('?')[0]).slice(1) || 'index.html';
    const path = join(folder, name);
    if (blocked.has(name) || name.includes('..') || !existsSync(path)) {
      response.writeHead(404);
      response.end('not found');
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/plain' });
    response.end(extra[name] ? readFileSync(path, 'utf8') + extra[name] : readFileSync(path));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

/* Opens the trainer and runs check(page, errors, context).
   options: n name, w and h size, d pixel density, dark, touch, calm: less movement, hash first page, full: draw photos in full quality, expected: errors that belong to the check */
export async function go(options, check) {
  const site = await serve();
  const browser = await launch();
  const context = await browser.newContext({
    viewport: { width: options.w || 1280, height: options.h || 900 },
    deviceScaleFactor: options.d || 1,
    colorScheme: options.dark ? 'dark' : 'light',
    reducedMotion: options.calm ? 'reduce' : 'no-preference',
    hasTouch: !!options.touch,
    isMobile: !!options.touch,
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push('PAGE ' + error.message + ' ' + (error.stack || '').split('\n')[1]));
  page.on('console', message => {
    const text = 'CON ' + message.text() + ' ' + message.location().url;
    if (message.type() === 'error' && !options.expected?.test(text)) {
      errors.push(text);
    }
  });
  if (!options.full) {
    await page.addInitScript(() => {
      window.SIMQ = 1; // smaller photos, so that the checks do not need a graphics chip
    });
  }
  if (process.env.SLOW) {
    await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW }); // SLOW=4: as on a slow phone
  }
  await page.goto(site.url + (options.hash || ''));
  try {
    await check(page, errors, context);
  } catch (error) {
    process.exitCode = 1;
    throw error;
  } finally {
    console.log(options.n || '', 'errors:', errors.length ? [...new Set(errors)].slice(0, 8) : 0);
    await browser.close();
    site.close();
  }
}

/* Gives the window another size, or turns a phone. The page hears of it only with its next picture, and on a slow computer that takes a while.
   Whoever measures before that sees something that no person ever sees. */
export async function resize(page, width, height) {
  const now = page.viewportSize();
  if (now.width === width && now.height === height) {
    return;
  }
  await page.evaluate(() => {
    window.resized = false;
    addEventListener('resize', () => (window.resized = true), { once: true });
  });
  await page.setViewportSize({ width, height });
  await page.waitForFunction(() => window.resized);
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => done())));
}
