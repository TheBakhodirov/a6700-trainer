/* Compares the colour tables in DESIGN_SYSTEM.md with src/styles/tokens.css, and looks for colours that skip the tokens.
   npm run check:tokens */
import { globSync, readFileSync } from 'node:fs';

const guide = readFileSync('DESIGN_SYSTEM.md', 'utf8');
const css = readFileSync('src/styles/tokens.css', 'utf8');
const problems = [];

/* The two tables: | `--bg` | `#fff` | `#141414` | … and | `--wash` | `#1b1b1b` | */
const inGuide = new Map(
  [...guide.matchAll(/^\| `(--\w+)` +\| `(#\w+)` +\| `(#\w+)` +\|/gm)].map(([, name, light, dark]) => [name, light + ' ' + dark])
);
const darkRoomInGuide = new Map([...guide.matchAll(/^\| `(--\w+)` +\| `(#\w+)` +\|$/gm)].map(([, name, value]) => [name, value]));

const root = css.slice(0, css.indexOf('.stu,'));
const darkRoom = css.slice(css.indexOf('.stu,'), css.indexOf('}', css.indexOf('.stu,')));
const inCss = new Map(
  [...root.matchAll(/(--\w+): light-dark\((#\w+), (#\w+)\)/g)].map(([, name, light, dark]) => [name, light + ' ' + dark])
);
const darkRoomInCss = new Map([...darkRoom.matchAll(/(--\w+): (#\w+)/g)].map(([, name, value]) => [name, value]));

function compare(what, a, b) {
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    if (a.get(name) !== b.get(name)) {
      problems.push(`${what} ${name}: DESIGN_SYSTEM.md says ${a.get(name) || 'nothing'}, tokens.css says ${b.get(name) || 'nothing'}`);
    }
  }
}
compare('Colour', inGuide, inCss);
compare('Dark room', darkRoomInGuide, darkRoomInCss);

/* Every token that is used must exist somewhere. */
const styles = globSync('src/styles/*.css').map(file => [file, readFileSync(file, 'utf8')]);
const scripts = globSync('src/**/*.js').map(file => [file, readFileSync(file, 'utf8')]);
const everything = [...styles, ...scripts];
const known = new Set(everything.flatMap(([, text]) => [...text.matchAll(/(--[\w-]+)['"]?\s*[:,]/g)].map(match => match[1])));
for (const [file, text] of everything) {
  for (const [, name] of text.matchAll(/var\((--[\w-]+)\)/g)) {
    if (!known.has(name)) {
      problems.push(`${file} uses ${name}, which does not exist`);
    }
  }
}

if (!inGuide.size || !darkRoomInGuide.size) {
  problems.push('The colour tables in DESIGN_SYSTEM.md were not found');
}
console.log(
  problems.length
    ? problems.join('\n')
    : `The design system and the styles agree: ${inGuide.size} colours, ${darkRoomInGuide.size} in the dark room.`
);
process.exit(problems.length ? 1 : 0);
