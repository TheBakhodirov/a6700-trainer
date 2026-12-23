/* Builds everything into dist/ (or dist/test/ with --test, where the checks can look inside).
     web/                        the website
     artifact/                   files for a Claude artifact
     a6700-trainer-offline.html  the whole trainer in one file. A copy is in web/, for the download button */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { composeOffline, offlineFiles } from '../src/lib/offline-copy.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const test = process.argv.includes('--test');
const out = join(root, test ? 'dist/test' : 'dist');
const assets = join(root, 'src/assets');
const OFFLINE = 'a6700-trainer-offline.html';
const SEARCH =
  'An interactive photography course and camera simulator for people getting ready for a first camera, built around the Sony a6700. Short lessons, a realistic camera simulator with living scenes, a photo of the day, an album and shooting briefs, a lens lab, a tappable a6700 body and menu trainer, quick games, phone missions, assignments for the real camera, a photo reader, cheat sheets and a glossary. It can save an offline copy of itself.';

if (test) {
  process.env.TRAINER_TEST = '1';
}
rmSync(join(root, 'dist'), { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({ root, mode: 'web', logLevel: 'warn', build: { outDir: join(out, 'web') } });
await build({ root, mode: 'artifact', logLevel: 'warn', build: { outDir: join(out, 'artifact') } });
const packs = writePacks(join(out, 'artifact/scenes'));
const shell = writeArtifactPage(join(out, 'artifact'));
writeFileSync(join(out, 'artifact/offline.json'), JSON.stringify({ shell, packs }));

const text = Object.fromEntries(offlineFiles(shell, packs).map(name => [name, readFileSync(join(out, 'artifact', name), 'utf8')]));
writeFileSync(join(out, OFFLINE), composeOffline(shell, packs, text));
cpSync(join(out, OFFLINE), join(out, 'web', OFFLINE));

for (const name of ['web', 'artifact', OFFLINE]) {
  console.log(name.padEnd(28), (size(join(out, name)) / 1e6).toFixed(1), 'MB');
}

/* Pictures as text, one script for each scene and each set of pictures. */
function writePacks(folder) {
  mkdirSync(folder, { recursive: true });
  const names = [];
  const uri = path => 'data:image/webp;base64,' + readFileSync(path).toString('base64');
  const write = (name, content) => {
    writeFileSync(join(folder, name + '.js'), `(window.PACKS=window.PACKS||{})[${JSON.stringify(name)}]=${JSON.stringify(content)};\n`);
    names.push(`scenes/${name}.js`);
  };
  for (const set of readdirSync(join(assets, 'pictures')).sort()) {
    const files = readdirSync(join(assets, 'pictures', set)).filter(name => name.endsWith('.webp'));
    write(set, Object.fromEntries(files.map(name => [name.slice(0, -'.webp'.length), uri(join(assets, 'pictures', set, name))])));
  }
  for (const id of readdirSync(join(assets, 'scenes')).sort()) {
    const scene = readFileSync(join(assets, 'scenes', id, 'scene.json'), 'utf8');
    write(
      id,
      JSON.parse(scene, (key, value) =>
        typeof value === 'string' && value.endsWith('.webp') ? uri(join(assets, 'scenes', id, value)) : value
      )
    );
  }
  return ['scenes/thumbs.js', ...names.filter(name => name !== 'scenes/thumbs.js')];
}

/* index.html for the artifact: plain scripts at the end of the page, no icons and no manifest. */
function writeArtifactPage(folder) {
  const page = readFileSync(join(root, 'index.html'), 'utf8')
    .replace(/\n\s*<link rel="(icon|apple-touch-icon)"[^>]*>/g, '')
    .replace(/\n\s*<meta name="theme-color"[^>]*>/g, '')
    .replace(/<meta\s+name="description"[^>]*>/, `<meta name="claude:search" content="${SEARCH}" />`)
    .replace('</head>', '  <link rel="stylesheet" href="style.css">\n  </head>')
    .replace(/<script type="module"[^>]*><\/script>/, '<script src="scenes/thumbs.js"></script>\n    <script src="app.js"></script>');
  for (const name of readdirSync(folder)) {
    if (name.endsWith('.css')) {
      const style = readFileSync(join(folder, name), 'utf8');
      rmSync(join(folder, name));
      writeFileSync(join(folder, 'style.css'), style);
    }
  }
  writeFileSync(join(folder, 'index.html'), page);
  return page;
}

function size(path) {
  const info = statSync(path);
  return info.isDirectory() ? readdirSync(path).reduce((sum, name) => sum + size(join(path, name)), 0) : info.size;
}
