/* Runs every check in tests/ against the test build, a few at a time.
   npm test                    build, then everything
   node scripts/test.mjs goals state      only the checks whose name starts with one of these words
   JOBS=2 node scripts/test.mjs           fewer at a time, for a slower computer */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const logs = join(root, 'tests/out/logs');
mkdirSync(logs, { recursive: true });

const CHECKS = `
goals
quality 1/3
quality 2/3
quality 3/3
quality empty
daily
engine sim
engine meter
engine macro
engine drive
engine stars
engine light
engine studio
engine ui
engine memory
engine reset
engine cloud
state
mock
keep
visit
install
widgets all 390
camera quests
camera first
camera recipes
camera hunt 390 800
side
small
fit 1280 800
fit 820 1180
fit 390 844
fit 390 664
fit briefs 1/3
fit briefs 2/3
fit briefs 3/3
fit message
contrast light
contrast dark
contrast light phone
contrast dark phone
tap
off
sound
flow les0-26
flow les26-58
flow studio
flow games
flow misc
orders
hints
hints phone
repair
repair phone
job
job phone
own-photo 1280 900
own-photo 390 844
series 390 844
series 844 390
series 1280 850
pages 1280
pages 390
pages 820
lab num
lab ui
artifact engine sim
artifact engine meter
artifact engine drive
artifact flow studio`
  .trim()
  .split('\n');

/* A check says what is wrong in one of these ways. */
const BAD = new RegExp(
  [
    '^(FAIL|NOT OK|CHECK |PAGE |QUIZ )',
    'FAILED|NOT OK|NO SOLUTION|ALREADY MET|did not load|[Ss]omething went wrong',
    'CONTRADICTION|HINT FAILS|NEVER MET|NO THREE STARS|POOR PHOTO PASSES',
    'errors:? (\\[|[1-9])',
    '[1-9]\\d* kinds too faint',
    'idle writes [1-9]',
    '"(bad|wg|ans)":\\[[^\\]]|"pb":[1-9]'
  ].join('|'),
  'm'
);

const words = process.argv.slice(2);
const queue = CHECKS.filter(name => !words.length || words.some(word => name.startsWith(word)));
const failed = [];
const started = Date.now();

function run(name) {
  const artifact = name.startsWith('artifact ');
  const [file, ...options] = name.replace(/^artifact /, '').split(' ');
  return new Promise(resolve => {
    const from = Date.now();
    let text = '';
    const child = spawn(process.execPath, [join(root, 'tests', file + '.js'), ...options], {
      env: { ...process.env, BUILD: artifact ? 'artifact' : 'web' },
      timeout: 280000
    });
    child.stdout.on('data', data => (text += data));
    child.stderr.on('data', data => (text += data));
    child.on('close', code => {
      const bad = code !== 0 || BAD.test(text);
      writeFileSync(join(logs, name.replace(/[ /]/g, '_') + '.txt'), text + `\nexit ${code}\n`);
      console.log(bad ? 'FAILED' : 'ok    ', name.padEnd(22), Math.round((Date.now() - from) / 1000) + ' s');
      if (bad) {
        failed.push(name);
        // what failed comes first: it may stand far above the end
        const lines = text.trim().split('\n');
        const why = lines.slice(0, -12).filter(line => line.startsWith('FAIL') || BAD.test(line));
        console.log([...why.slice(0, 12), ...lines.slice(-12)].map(line => '    ' + line.slice(0, 400)).join('\n'));
      }
      resolve();
    });
  });
}

/* GitHub sets CI. Its computers draw slowly, so two checks at a time there. */
const jobs = Math.max(1, +process.env.JOBS || Math.min(process.env.CI ? 2 : 4, availableParallelism() - 1));
await Promise.all(
  Array.from({ length: jobs }, async () => {
    while (queue.length) {
      await run(queue.shift());
    }
  })
);
console.log(
  failed.length ? `\n${failed.length} failed: ${failed.join(', ')}` : '\nAll checks passed.',
  Math.round((Date.now() - started) / 1000) + ' s'
);
process.exit(failed.length ? 1 : 0);
