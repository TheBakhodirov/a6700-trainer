# Adding content

Everything people read or do is data in `src/content/` or a small module next to its kind. This guide shows the pattern for each. Read `DESIGN_SYSTEM.md` first for the look and the words.

One rule for all: **an id is for ever.** Progress and backups are stored under it. Choose a short one, never change it, never use it again for something else.

## A lesson

Lessons live in `src/content/lessons/`, one file for each unit. Their order in the file is their order in the course.

```js
{
  id: 'iso',                       // the address becomes #lesson-iso
  title: 'ISO and noise',
  minutes: 4,
  cards: [
    `<p>One thought per card. <b>Bold</b> marks a new term once.</p>`,
    { w: 'cam', text: '<p>What to try now.</p>', o: { /* a camera, see below */ } },
    `${tip('Good to know', 'One sentence worth remembering.')}`
  ],
  quiz: [
    ['The question?', ['Wrong', 'Right', 'Wrong'], 1, 'Why this is right, in one sentence.']
  ],
  onCamera: 'Where this is on the a6700.',
  onPhone: 'What to try with a phone today.'
}
```

- Two to six cards. At least one lets people do something.
- Two or three questions. Answers are about equally long, and the explanation teaches something new.
- `node scripts/test.mjs goals quality flow` proves that every goal can be reached, that it is not reached before one starts, and that the quiz gives nothing away.

**Something to do on a card** is `{ w: name, text, … }`. The names are in `src/exercises/index.js`: `cam` (the camera), `dof`, `light`, `focal`, `blurquiz`, `upright`, `order` and others.

**A camera on a card:**

```js
{
  w: 'cam',
  text: '<p>Same table, four different photos. Tap the thing you want sharp.</p>',
  o: {
    scene: 'cafe',                                   // src/content/scenes.js
    dials: ['A', 'EC'],                              // A aperture, T shutter, S ISO, EC exposure compensation, F length, WB, MF
    modes: false,                                    // hide the mode buttons
    tap: true,                                       // tapping moves the focus
    meters: ['multi', 'spot'],                       // metering modes to choose from. Without it there is only Multi
    drives: ['single', 'hi'],                        // drive modes to choose from. Without it there is only Single
    live: true,                                      // the subject moves by itself, as in the Studio. A burst needs it
    cam: { subj: 'flowers', mode: 'A', N: 3 },       // the settings it starts with, in third-stops (AGENTS.md)
    goal: {
      text: 'Make the flowers the hero.',
      checks: [['Flowers sharp', GOALS.at('flowers')], ['f/2.8 or wider', x => x.r.N <= 9]],
      fail: x => 'What to change, said to the person who just tried.'
    }
  }
}
```

A check can ask for a metering mode: `['Spot metering', x => x.c.meter === 'spot']`. The modes are `multi`, `center`, `spot`, `average` and `highlight`. In a brief all five are there, under Exp. comp. Spot follows a tap, and it is in the middle until then.

Three kinds of place let people change the light itself, under Light. In a lesson the camera needs `light: true` for that.

- `breakfast` has a lamp: `c.lamp` is its place (0 in front, 2 right, 4 behind, 6 left, −1 off), `c.soft` a large lamp, `c.card` a white card opposite. Ask for the effect, not for the place, because several places can be right: `x.lamp.relief` says how clearly the crust shows, `x.lamp.glow` how bright the honey is beside the rest, `x.lamp.shade` how many stops lie between the light and the dark side of the bread. The numbers of every light are in `src/content/lamp-light.js`.
- `blackcam`, `goldwatch` and `perfume` are a product studio with a second lamp and a light on the backdrop as well. `c.lamp2` is the place of the second lamp (−1 off), `c.soft2` its size, `c.pow2` how many stops it differs from the main light (−3 to 0), `c.back` the light on the backdrop (0 off, 1 dim, 2 medium, 3 bright), and `c.film2` and `c.film` the coloured film of these two (0 none, 1 amber, 2 blue, 3 magenta). The effects are in stops: `x.lamp.edge` how much brighter the outline is than what is behind it (below 0 it is darker), `x.lamp.behind` the backdrop against the thing, `x.lamp.glare` the brightest reflection against the face of the thing, `x.lamp.face` how bright that face is, `x.lamp.shade` its light against its dark parts. They are calculated from places measured in the pictures (`src/content/studio-light.js`), so every mix of the lights has them.
- `camp`, `campnoon` and `campblue` are one place at three hours. A brief may begin in one and ask for another: `['Golden hour', x => x.c.scene === 'camp']`.

The same goes for the drive mode: `['From a burst', x => x.c.drive === 'hi']`. The modes are `single`, `hi` (8 photos a second), `lo` (3), `bracket1`, `bracket2` and `bracket5`; in a brief they are under Shutter. A burst or a bracket is judged photo by photo, and the one the person keeps counts. A joined bracket (`x.c.joined`) counts as one photo: `x.light('view')` says how much too bright or dark a named thing is in it, and what lies between the darkest and the brightest photo is right. `GOALS.tracks` asks whether Tracking (`area: 'track'`, only with AF-C) follows the main subject at the moment of the photo.

A new unit is a new file, added to `lessons/index.js`, and a picture in `UNIT_PICTURES` in `src/pages/learn.js`.

## A brief for the Studio

Add to the end of `src/content/briefs.js`:

```js
{
  id: 'b23',
  t: 'Quiet corner',                                 // a title, two or three words
  s: 'cafe',                                         // the scene
  d: 'The café wants a cosy handheld shot for its menu. No visible grain.',
  cam: { mode: 'A', N: 15 },                         // where it starts. It must not pass already
  k: [CHECKS.hand, CHECKS.focus, ['ISO 1000 or lower', x => x.r.S <= 10], CHECKS.bright],
  i: 'What to think about, without any setting.',    // the first hint
  h: 'The settings that solve it, and why.'          // the second one, for whoever asks again
}
```

Add the settings that your hint leads to in `HINT` in `tests/quality.js`. The check then proves that the hint works, that a passed brief never gets a critical comment, and that a photo without the subject does not pass. Keep `h` under about 170 characters and `i` under 130: each has to fit above the dial of a small phone, and `fit briefs` checks that.

## A photo to repair

The daily review ends with a photo that went wrong. One names the fault, then takes the photo again. Add to `src/content/repairs.js`:

```js
{
  id: 'm4',                                          // saved, so never change it
  f: 'move',                                         // the fault: focus, move, shake or light
  after: 'fast',                                     // it comes once this lesson is finished
  s: 'bike',
  d: 'It was meant to stop the cyclist in the middle of the street.',
  cam: { mode: 'S', T: 18, f: 35, af: 'C' },         // the settings that spoiled it
  w: 'How one sees this fault in the photo.',
  h: 'How it is repaired.'
}
```

The photo must have this one fault and no other, large enough to see. Add the settings of your hint to `HINT` in `tests/repair.js`; `node scripts/test.mjs repair` proves both. The weakest fault comes first, but not the same one twice running (`src/progress/repairs.js`).

## The final job

`src/content/final-job.js` holds the five photos of the exam. A photo there is like a brief with one hint (`h`), which people read only after they have handed in. The checks are not shown while one works, so the text `d` has to name every one of them, with its number. There are always five, and `best.job` counts them.

## A photo of the day

`src/studio/photo-of-the-day.js` joins an idea (`IDEAS`) and a limit (`DAILY_LIMITS`) in a scene. `DAILY_PLAN` lists the pairs that work. After a change run `node tests/daily.js list`: it prints every pair that can be reached.

## Missions and assignments

`src/content/missions.js`: `PHONE_MISSIONS` for a phone, `REAL_MISSIONS` for the camera. Three things to check in the photo, each a fact one can see.

An assignment for the camera also needs an entry in `src/content/photo-proofs.js`: what the settings in the file prove, and what to change when one does not fit. Say only what the file can prove. Sharpness, shake and the moment stay with the person. `tick` names the line of the assignment that a setting proves completely, such as “ISO is 100”. `node tests/own-photo.js` checks that every assignment has an entry and that its own suggested settings pass.

## A game

1. Write `src/games/your-game.js` with `export function yourGame(host, api)`. Draw into `host`, call `api.end(score, text)` at the end, return a function that stops timers. `playRounds`, `choices`, `countdown` and `pauseButton` in `kit.js` do most of the work.
2. Add it to `PLAY` in `src/games/index.js` and to `GAMES` in `src/games/list.js`.
3. A game takes about two minutes, can be paused when it runs against the clock, and works with the keyboard.

## An exercise for lessons

A function `(host, card, done)` in `src/exercises/`, added to `EXERCISES` in `index.js`. Call `done()` when the goal is reached. Return a function that stops it. Add a run through it to `tests/widgets.js`.

## A lens

Add an entry to `src/content/lenses.js`; the comment at its top explains every value. Take the numbers from the maker's own page. The lens then appears in the shelf, the comparison, the Studio and "pack my bag" by itself. If it is a popular pair with another lens, add the question to `LENS_PAIRS`. Run `lab engine`.

## A scene

A scene is a stack of pictures with distances: `src/assets/scenes/<id>/scene.json` and its files. For each layer (`n`) there are poses, and for each pose tiles: a picture `c`, its distances `d`, where it sits (`k`: middle x, middle y, zoom), and what black and white in the distances mean (`lo`, `hi`, as nearest distance divided by distance).

1. Make the pictures: `tools/render/README.md`. Read the licence on the page of every model and place first: it has to allow changes and sharing. A scene takes up to about 700 KB, and all of them together less than 14 MB, because every phone downloads them.
2. Describe the scene in `src/content/scenes.js`; the comment at its top explains the values. `bias` is for Multi only: Center, Spot, Entire Screen Avg. and Highlight measure the pictures and need nothing.
3. Add a small picture `src/assets/pictures/thumbs/<id>.webp`, 480 × 320.
   A close-up has `macro`, the size on the sensor that the whole picture shows. The dial then changes the distance instead of the focal length, a brief sets it with `mag` (0.5 is 1:2), and `lens` names the lens the scene starts with.
   A place at several hours is several scenes with the same `day`, and `hour` is the name of each. The Studio shows only the scene that `day` names, and the others under Light.
   A lamp that people place needs `rig` and the pictures of every light alone (`lamps` in `scene.json`): see `pack_rig` in `tools/render/pack.py`, and `tools/render/tabletop.py` for a product studio.
4. If something should move in the Studio, add it to `src/studio/living-scenes.js`. Write what one hears there in `src/content/sounds.js`: only what could really be near. It needs a theme of its own, too. Without an entry it gets a quiet room and plain music. `node tests/sound.js` checks that it is neither silent nor too loud.
5. Say how it looks best on Today: `HERO_SETTINGS` in `src/pages/today.js`. Without an entry it shows in A mode at f/2.8.
6. Write four things to try next: `NEXT_TRIES` in `src/studio/review-words.js`. Without them the comment on a good photo is only "Change one dial and take it again." Name only lengths that the prime lenses have: 16, 24, 30, 35, 50, 85, 105 and 135 mm.
7. Use it in at least one lesson, two briefs and three photos of the day (`DAILY_PLAN`). A scene that nothing asks for is not finished.
8. Give the scene its first day in `DAILY_FROM` in `src/studio/photo-of-the-day.js`, a little after the day it goes online. Without it the photo of every day changes, also for days that people have done.
9. `tests/daily.js` names the scenes in which the ideas `airy` and `dark` are checked, and those in which `third`, `melt`, `deep` and `close` are not. Correct these lists for the new id: a pair they leave out is skipped, not checked.
10. Add the people whose work is in it to `src/content/credits.js` and `CREDITS.md`.
11. Correct the number of scenes in `README.md`, and of lessons and briefs if they changed.
12. Run `engine goals quality daily`, and `flow` for the lesson.

Keep a scene under about 700 KB. Everybody who installs the trainer downloads all of them.
