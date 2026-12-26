# Working on the a6700 trainer

For people and AI assistants. Read `DESIGN_SYSTEM.md` as well before you change anything that is seen, and `docs/ADDING-CONTENT.md` before you add content.

## The project

A website without a framework: plain JavaScript modules, plain CSS, Vite for building. No server, no accounts, nothing is sent anywhere. The person who uses it is a beginner with a phone, often without internet.

```
index.html              the frame of the page
src/
  main.js, router.js    start, and which address draws which page
  pages/                one file for each page: Today, Learn, a lesson, Practice, Pocket, Progress …
  content/              all words and data: lessons, briefs, lenses, menus, missions, credits
  engine/               the simulator: light, focus, blur, drawing with WebGL, judging a photo
  camera/               the camera on the screen: viewfinder, dials, shutter button
  studio/  lens-lab/    the two large sections built on it
  sound/                music and sounds of the place, calculated while they play
  games/  exercises/    games in Practice, and the small tools inside lessons
  body/                 the drawings of the a6700, its menus, the first hour
  photos/               your own photos: what the file says, compared with an assignment, small copies on this device
  progress/             what is saved: cleaning, joining, backup, daily set, points
  ui/  lib/             shared parts of pages, and small helpers
  assets/               pictures of the scenes, fonts
  styles/               tokens.css first, then one file for each area. The order in index.css matters
scripts/                build, tests, token check
tests/                  checks that use the trainer in a real browser
tools/render/           how the scenes were made in Blender
```

`engine` and `lib` import nothing from the parts of a page. `content` and `progress` never import from `pages/`. If two files would need each other, one of them offers a hook instead (see `whenSaved` in `src/progress/store.js`).

## Commands

- `npm run dev`: work on it.
- `npm run check`: style, format, tokens. Run it before every commit.
- `npm test`: builds, then runs every check in `tests/`, about 4 minutes.
- `node scripts/build.mjs --test && node scripts/test.mjs goals engine`: only the checks that start with these words.

Which check covers what:

| Changed                       | Run                                     |
| ----------------------------- | --------------------------------------- |
| lessons, briefs, quizzes      | `goals quality flow`                    |
| photos to repair, the review  | `repair flow state`                     |
| the final job                 | `goals quality job fit`                 |
| the simulator, scenes, lenses | `engine goals quality daily lab repair` |
| saving, backup, sync          | `state mock keep visit`                 |
| layout or styles              | `pages fit side small contrast`         |
| games, exercises              | `flow widgets camera`                   |
| the camera on the screen      | `flow series orders hints tap side fit` |
| music, sounds of the place    | `sound state`                           |
| your own photos, assignments  | `own-photo visit`                       |
| build, offline use            | `install off keep artifact`             |

## Rules that protect people's progress

Progress lives in the browser under `a6700trainer.v1`, and people have backups of it.

- Never change or reuse an id: lessons, briefs, missions, games, scenes, badges.
- Ticks in setup lists, menu quests and the first hour are saved by position. Add at the end, never in between.
- Data from storage or a backup goes through `cleanProgress()`. A new kind of record needs a rule there and in `mergeProgress()`, where joining twice must change nothing.
- The scene with the gull has the id `fox`. That is history; leave it.

## How the simulator counts

Settings are whole third-stops, so exposure is addition. `N` aperture: 0 is f/1, 3 f/1.4, 6 f/2, 9 f/2.8, 12 f/4, 18 f/8, 24 f/16. `T` shutter: 0 is 1 s, 30 is 1/1000, −9 is 8 s. `S` ISO: 0 is ISO 100, 10 ISO 1000, 15 ISO 3200. The scales are in `src/engine/scales.js`.

`Sim` in `src/engine/index.js` is the door to the simulator. `Sim.look(settings)` returns what a goal may ask: `x.c` the settings, `x.r` the exposure (`off` is the error in third-stops, `meter` what the camera’s meter shows), `x.b` the blur (`defocus`, `motion`, `shake`, as parts of the picture's width), `x.at('cup')` how sharp a named thing is (in a goal, a thing outside the photo is not sharp), `x.light('cup')` how much too bright or dark it is, in third-stops, `x.seen('cup')` whether it is in the photo, `x.across('cup')` and `x.down('cup')` where it stands, from left or top (0) to right or bottom (1). `x.here` says whether the thing that the photo is judged on is in it at all, at least a part of it; a comment about sharpness needs that.

A task may want what would be a fault in any other photo. It says so in its settings, and the comment and the stars follow: `asks: { tone: [-6.5, -2.5] }` for a brightness from and to, in third-stops, `asks: { trails: true }` for stars that are lines. Free photos never have it.

`x.c.meter` is the metering mode: `multi`, `center`, `spot`, `average` or `highlight`. Multi is the start and uses the `bias` of the scene, so nothing about it may change: lessons, briefs and saved photos rely on it. The others measure the scene's pictures inside the frame (`src/engine/metering.js`), as soon as the scene is loaded. `x.r.read` is what they read, in third-stops above middle grey, and null in Multi.

`x.lamp` is what the lamp does in a scene with `rig`, and null in any other. Light adds up, so such a scene holds a picture of every light alone, and the shader mixes them (`src/engine/lamp.js`). A product studio (`Sim.isStudio(c)`) has three lights: the main lamp, a second one with its own strength and film (`c.lamp2`, `c.soft2`, `c.pow2`, `c.film2`), and one on the backdrop (`c.back`, `c.film`). The number of third-stops that a light costs is part of the exposure, so the meter follows it. Scenes with the same `day` are one place at different hours: `hoursOf()` lists them.

## Style

- One statement per line, one variable per declaration, braces always. ESLint and Prettier decide the rest.
- Say in the comment above a file what it is for. Comment on reasons, not on what the line does.
- Names are words. Short ones are kept for camera values (`N`, `T`, `S`, `f`) and for the keys of content (`t` title, `d` description).
- Text from people or files goes through `escapeHtml()` before it becomes HTML.
- Everything in the page must work offline: no fonts, scripts or pictures from other servers.
- `#assets` is the only way to the pictures. The website loads files, the artifact and the offline copy load text packs; both offer the same functions.

## Facts

Numbers, menu names and features of the a6700 and of lenses come from the makers' pages. If you cannot check a fact, leave it out or say that it is an estimate. Pictures need a licence that allows this use, and a line in both `src/content/credits.js` and `CREDITS.md`.
