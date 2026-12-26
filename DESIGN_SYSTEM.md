# Design system of the a6700 trainer

Read this before you change or add anything that people see. It is written for people and for AI assistants alike. To use it as context, give the assistant this file together with your request.

The values below are the ones in the code. `npm run check:tokens` compares the tables with `src/styles/tokens.css` and fails when they differ, so change both together.

**In short, for a prompt:**

> The photo leads, the interface steps back. Neutral greys only. One green (`--go`), used only for where you are, what is next, what is done and what is in focus. Schibsted Grotesk for text, Barlow Semi Condensed only for camera values. Photos in 3:2 with nothing on top. Lists with hairlines, not cards. Corners 6 px on controls, none on photos. No shadows, gradients, mascots or confetti. Movement only as an answer to a hand. Sentence case, plain words, buttons that say what happens. The Studio, the album and every camera are dark in both themes.

## 1. The idea

**The photo leads, the interface steps back.** A photographer judges a picture against neutral grey, so everything around a picture is truly neutral. Whatever has colour is either a photo or the one thing to do next.

When you are unsure, ask in this order:

1. Does it help someone take a better photo, or find the next step? If not, leave it out.
2. Is there a photo, a camera or a drawing that shows it better than words?
3. Does it already exist here? Use that part, even if yours would be a little nicer.
4. Can something be removed instead?

It should feel like a well-made photo book and a good camera: calm, exact, warm in its words. It is not a toy and not an office dashboard.

## 2. Colour

Use the names, never the numbers. Each value has a light and a dark side, written with `light-dark()`.

| Token     | Light     | Dark      | Use                                                                 |
| --------- | --------- | --------- | ------------------------------------------------------------------- |
| `--bg`    | `#fff`    | `#141414` | the page                                                            |
| `--wash`  | `#f3f3f3` | `#1f1f1f` | a quiet surface: the camera panel, a section that should stand back |
| `--card`  | `#fff`    | `#1a1a1a` | a tool or a form field                                              |
| `--ink`   | `#1c1c1c` | `#ececec` | text, the main button                                               |
| `--soft`  | `#595959` | `#a9a9a9` | secondary text                                                      |
| `--line`  | `#d8d8d8` | `#393939` | hairlines between things                                            |
| `--edge`  | `#8a8a8a` | `#7d7d7d` | the border of something you can press or fill in                    |
| `--go`    | `#12703f` | `#62cf8f` | the green of a camera's focus confirmation                          |
| `--gobg`  | `#e5f1e9` | `#17301f` | behind a right answer                                               |
| `--bad`   | `#ab2718` | `#ff9486` | a mistake or an error                                               |
| `--badbg` | `#faeae7` | `#3b201c` | behind a wrong answer                                               |
| `--mid`   | `#855000` | `#e8b45c` | "not quite"                                                         |

**Green has four meanings:** where you are, what is next, what is done, what is in focus. It is never decoration, and never the colour of a button. If a screen has more than a few green things, some of them do not deserve it.

`--bad` and `--mid` never stand alone. The words must say the same thing.

Greys are pure (`r = g = b`). A tinted grey changes how the photo next to it looks.

### The dark room

The Studio, the album and the full-size photo are dark in both themes, like the back of a camera. Their classes set these values:

| Token    | Dark room |
| -------- | --------- |
| `--wash` | `#1b1b1b` |
| `--card` | `#1b1b1b` |
| `--ink`  | `#f0f0f0` |
| `--soft` | `#a9a9a9` |
| `--line` | `#3a3a3a` |
| `--edge` | `#7d7d7d` |
| `--go`   | `#62cf8f` |
| `--bad`  | `#ff9486` |
| `--mid`  | `#e8b45c` |

A camera in any other place (`.cam`) only sets `color-scheme: dark`, and the tokens follow. The photo of the day on Today is the exception: there the photo stands on the page itself.

Inside a viewfinder a few fixed colours imitate the camera's own screen: the focus frame `#4fe08a`, values that the camera chose `#6fd99a`, a warning `#ff8d7f`. They stay inside the viewfinder.

## 3. Type

| Token or family                    | Use                                              |
| ---------------------------------- | ------------------------------------------------ |
| Schibsted Grotesk (400 to 700)     | everything you read                              |
| `--val`: Barlow Semi Condensed 500 | camera values only: f/2.8, 1/250, ISO 400, 35 mm |

The condensed values look like the engraving on a lens barrel. That is the detail to recognise the trainer by, so it loses its meaning when headings or labels use it too. Give such an element the class `val`; the numbers then keep equal widths.

| Role                             | Size                               | Weight |
| -------------------------------- | ---------------------------------- | ------ |
| Page title `h1`                  | 31 to 46 px, grows with the window | 600    |
| Section `h2`                     | 23 to 28 px                        | 600    |
| Part `h3`, `.h3`                 | 19 px                              | 600    |
| Introduction under a page title  | 19 px, `--soft`                    | 400    |
| Lesson text                      | 18.5 px                            | 400    |
| Text                             | 17 px, line height 1.55            | 400    |
| Small text `.sm`, notes in rows  | 15 px                              | 400    |
| Smallest, on the phone's tab bar | 12.5 px                            | 500    |
| Large value `.big`               | 38 to 56 px, `--val`               | 500    |

- Sentence case everywhere. No labels in capitals and no small label above a heading.
- Lines stay under about 66 characters (`p` sets this).
- Never go below 13 px in the page. `tests/pages.js` checks it.
- One heading per screen carries the topic. Do not colour or lean single words in it.

## 4. Space, shape and size

| Token    | Value                                  | Use                                                                    |
| -------- | -------------------------------------- | ---------------------------------------------------------------------- |
| `--head` | 56 px, 50 px up to 820 px wide         | height of the top bar. Sticky parts sit below it                       |
| `--pad`  | 16 to 64 px, more on very wide screens | distance to the side of the window. Text never runs wider than 1340 px |

| What                                      | Value                                            |
| ----------------------------------------- | ------------------------------------------------ |
| Space above and below a section (`.band`) | 26 to 48 px                                      |
| Between columns                           | 22 to 60 px                                      |
| Between things that belong together       | 6, 10, 12, 14 or 18 px                           |
| Corners of controls, cards and answers    | 6 px                                             |
| Corners of photos                         | 0                                                |
| Lines                                     | 1 px, 1.5 px on buttons, 2 px for "you are here" |
| Shadows                                   | none                                             |
| Height of a main button                   | 48 px                                            |
| Smallest size of anything you press       | 44 px                                            |
| Photos                                    | always 3:2                                       |

**Widths:** the layout changes at 900 px (two columns become one) and 820 px (the navigation moves to the bottom). Phones held sideways have their own rules in `sideways.css`: the picture, one dial and the shutter button must be on the screen together. Check 390, 820 and 1280 px, and 844 × 390.

**The Studio on a phone:** the picture stays at the top and the shutter button at the bottom, and the controls scroll between them. On a low screen the task, its checks and the comment take turns in one place, so nothing below it moves. `node tests/fit.js briefs` looks at every brief in five sizes of a phone.

## 5. Movement and sound

Something moves only as an answer to a hand: a dial turns, the shutter closes, the photo shrinks into the album. Short, 0.13 to 0.25 s. Pages do not fade in, and nothing moves to be noticed.

In the Studio the subjects themselves may move, because that is what you photograph.

`prefers-reduced-motion` switches movement off (`reducedMotion` in `src/lib/motion.js`). Sounds (`playSound`) follow the person's setting: tick, open, shut, af, yes, no, win.

In the Studio one also hears the place and quiet music (`src/sound/`, what belongs to which scene is in `src/content/sounds.js`). Both are calculated while they play, so they need no files. The rules:

- Only in the Studio. Lessons, questions and games stay without music, because it makes reading and remembering harder.
- No words, nothing sudden, slower than a heartbeat where the scene is calm. The music never ends and begins again: chords fade into each other, only the melody rests now and then.
- Every scene has its own theme, key and instruments, written down in `src/content/sounds.js`. The model is the Milky Way: a chord lasts five seconds or more, few notes, much air.
- One hears only what could really be there. A barn owl does not hoot.
- It begins after a touch, ends when one leaves, and the button in the viewfinder turns it off for good. Which of the two one hears and how loud is a setting on Progress.
- No information is given by sound alone.

## 6. Parts

Class names are short because they are written often. This is what they mean.

### Button

One filled button per view: the next step. Everything else is quiet.

```html
<!-- the next step -->
<a class="btn" href="#lesson-ap">Continue: Aperture: the hole in the lens</a>

<!-- quiet -->
<button class="btn q" type="button">Open backup file</button>

<!-- small, inside a tool -->
<button class="btn s" type="button">Take the photo</button>
```

It is a link (`a`) when it goes somewhere and a `button` when it does something. States: hover, focus (green outline), disabled (faded; say nearby why).

### Rows: the usual list

Use this for anything one can open. It replaces grids of cards.

```html
<div class="rows">
  <a class="pc" href="#game-meter">
    <img src="…" alt="" />
    <span><b>Meter rush</b><small>Balance as many exposures as you can in 60 seconds.</small></span>
    <span class="e">Best: 14 balanced</span>
  </a>
</div>
```

`pc` adds a picture on the left. `.e` is the state on the right; `.e.y` makes it green for "next" or "done". Leave the picture's `alt` empty when the title says the same.

### Section and page

`section(classes, html)` from `src/ui/section.js` adds a `.band`. Add `pg` for the first one on a page (title, one sentence, sometimes a button) and `wash` for a quiet surface.

```js
section('pg', '<h1>Practice</h1><p>Games of two minutes for the reflexes that lessons cannot give you.</p>');
```

`.two` is a wide and a narrow column, `.grid` is a grid that finds its own number of columns, `.row` puts things beside each other.

### Pages of a section, and choices

```html
<nav class="tabs" aria-label="Practice pages"><a href="#practice" aria-current="page">Games</a><a href="#field">Phone missions</a></nav>
<div class="tabs">
  <button type="button" aria-pressed="true">Aperture</button><button type="button" aria-pressed="false">Shutter</button>
</div>
```

The first form changes the page and gets a green line. The second changes what is shown here and fills with ink. On a phone both scroll sideways.

### Card: only for a tool

`.card` is for a calculator, a question or a form. If it only holds text or a link, use rows or plain text.

### Answer and explanation

```html
<!-- after the choice: .y right, .n wrong -->
<button class="opt" type="button">f/8</button>

<!-- .why.n after a wrong answer -->
<div class="why"><b>Right.</b>f/8 keeps both of them sharp.</div>
```

Always explain, also after a right answer. Answers are about equally long, so the length gives nothing away (`tests/quality.js` checks it).

### Tip in a lesson

`tip('For people and animals', 'Focus on the eye nearest to you.')` from `src/content/tip.js`. One per card at most.

### Folding part

`<details class="mis">` for phone missions and assignments: a line to read, the work inside.

An assignment for the real camera has a place for your own photo (`.mine`): the photo in its own shape, its settings as `val`, then `.facts`, a list of what the file proves. Each line says “Not yet” or “Not known” in words. It never claims to see sharpness, and it never decides that an assignment is done.

### Camera

`mountCamera(host, options)` from `src/camera/mount-camera.js` gives a viewfinder, dials and a shutter button. Never draw a second one.

```js
mountCamera(host, {
  scene: 'cafe',
  cam: { mode: 'A', N: 9, subj: 'flowers' }, // values are third-stops, see src/engine/scales.js
  dials: ['A', 'EC'],
  goal: { text: 'Make the flowers the hero.', checks: [['Flowers sharp', GOALS.at('flowers')]] }
});
```

| Class             | What it is                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| `.cam`            | the whole camera, dark                                                                          |
| `.vf`             | viewfinder. With `.xp` the settings stand in a black strip under the picture                    |
| `.osd`            | what the camera draws on its screen: `.t` top line, `.b` settings, `.af` focus frame, `.g` grid |
| `.mc`, `.mm`      | on the screen: the circle that Spot metering reads, and the symbol of a mode other than Multi   |
| `.dial`, `.wh`    | a dial, and its wheel (`role="slider"`)                                                         |
| `.shut`           | the shutter button. Green (`.go`) when the goal is met                                          |
| `.lamps`, `.plan` | the lamp around the table, seen from above                                                      |
| `.goal`           | the task and its checks                                                                         |
| `.note`           | the comment on your photo                                                                       |

**Help in a brief** comes only when asked for, in two steps: "Show a hint" says what to think about, "Show the settings" gives the way. With "Without help" there are no hints, no live marks at the goals and no green shutter button; the goals are judged on the finished photo (`blind` in `mountCamera`). After a photo the comment is always on the screen, also when the page was scrolled. In free shooting it ends with "Compare with the last one" when the album has an earlier photo of the same place.

**Light**, the last tab of the camera, is there only where people can change the light. The lamp has a plan of the table from above with eight places around it (`lampPlan` in `src/camera/lamp-plan.js`): grey like the rest, the chosen place filled, and never green, because no place is the right one by itself. The hours of a day are chips. In a product studio one first chooses which of the three lights to change. The plan shows both lamps at once: the chosen one filled, the other as a thick ring, and the backdrop as a line at the top. Both change only the light: frame, focus and task stay.

**A photo to repair** ends the daily review. First one names the fault, then the camera stands there with the settings that caused it. The goals are judged on the photo only, as in “Without help”.

**The final job** (`src/studio/final-job.js`) shows only the wish, in words. Nothing says how good a photo is until all five are handed in: no checks, no stars, no comment. The photo stays in the viewfinder until a control is touched, so that people can judge it themselves.

`Dial(name, items, on)` from `src/camera/dial.js` is the control for camera values. Use a plain slider (`slider()` in `src/ui/controls.js`) for everything that is not a dial on a camera.

### Lens Lab

`mountFinder(host, options)` from `src/lens-lab/finder.js` is the viewfinder with a real lens on it. `lensShelf()` is the list of lenses: name, a bar from 10 to 600 mm, weight, stabilizer.

### Short message

`toast('Saved')` for things that worked by themselves. Never for an error that needs an action: put that where the action is, in `role="alert"`. It stands over the navigation, so it covers neither a photo nor a shutter button (`node tests/fit.js message`). Two lines fit on a phone, that is about 70 letters.

### Icons

24 × 24 grid, lines of 1.7, round ends, no fill, `currentColor`. They are in `src/ui/icons.js`. An icon needs words beside it or an `aria-label`. Do not use emoji.

## 7. Every section has its own form

The sections should not look like one template with other words. New features join one of these forms.

| Section  | Its form                                                               | What to keep                                                                     |
| -------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Today    | one large photo you can work on, and one next step                     | never more than one main button. Three short lines below for the rest of the day |
| Learn    | the contents pages of a book: a photo for the unit, numbered lessons   | nothing is locked. The number is the real order                                  |
| Lesson   | one thought per card, something to do on most cards, then a short quiz | text first, then try it, then why                                                |
| Studio   | the viewfinder first, dark, controls within reach of the thumb         | nothing may cover the photo. The comment says what worked before what to change  |
| Lens Lab | one place seen through 25 real lenses                                  | true numbers from the makers. Say when something is estimated                    |
| Camera   | the drawing of the a6700 first                                         | tap the part, then read. Names exactly as on the camera                          |
| Practice | a list of games, a list of missions                                    | two minutes each. Your own best, no comparison with others                       |
| Pocket   | one search field over everything                                       | an answer without opening a second page                                          |
| Progress | plain facts, then backup                                               | no pressure about lost days                                                      |

## 8. Words

The trainer talks like a patient friend who knows cameras.

- Short sentences and everyday words. Explain a term when it first appears, then use the name that is on the camera.
- Say "you". Buttons say what happens: "Take the photo", "Save backup file". Not "Submit" or "OK".
- One thing keeps one name everywhere: the Studio is never "the simulator" on one page and "the playground" on another.
- Praise is exact ("The eye is sharp and the background melts away"), not loud ("Awesome!").
- An error says what happened and what to do next. It does not apologise and it is never vague.
- An empty page says what will be here and how to begin.
- Use `×`, `−`, `f/2.8`, `1/250`, `35 mm`, `ISO 400`, and curly quotes. Menu paths keep their arrows: MENU → Shooting → Image Quality.
- No arrows on buttons, no exclamation marks in a row, no middle dots between facts, no emoji.

| Instead of                      | Write                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Oops! Something broke 😢        | Something went wrong on this page. Your progress is safe. Reload the trainer, or go on somewhere else. |
| Click here to get started →     | Start: Why a camera feels different                                                                    |
| AMAZING! +10 XP!!!              | Brief met. Sharp eye, and the cup still has detail.                                                    |
| Optimise your aperture settings | Open the aperture until the background goes soft                                                       |

## 9. For everyone

These are requirements.

- Text has a contrast of at least 4.5 to 1, in both themes (`tests/contrast.js`).
- Everything works with the keyboard, in reading order, with a visible focus outline. Dials follow the arrow keys.
- Everything you press measures at least 44 px and has a name for screen readers.
- Pages have one `h1`, and headings do not skip a level.
- Colour never carries a meaning alone.
- Nothing scrolls sideways except tabs and wide tables.
- A game that runs against the clock can be paused.
- Everything works without internet.

## 10. Do and do not

| Do                                        | Do not                              |
| ----------------------------------------- | ----------------------------------- |
| Show it with a photo or let people try it | Explain it in a third paragraph     |
| Use hairlines and space                   | Put every item in its own box       |
| Give each page one next step              | Offer five equal buttons            |
| Put settings under or beside a photo      | Print words on the photo            |
| Use real numbers and real menu names      | Invent a feature or a specification |
| Let a dial click, a shutter close         | Let things slide in, bounce or glow |

Not here: mascots, confetti, gradients, glass, glowing dashboards, cream paper with serif type, rows of equal cards, numbers in circles.

## 11. Adding something new

1. Decide which section it belongs to, and copy the form of that section.
2. Build it from the parts above. A new part is worth it when it is needed in three places.
3. Use only tokens for colour. A new token needs a meaning, a light and a dark value, a line in this file and a line in `tokens.css`.
4. Write the words last, then cut a third of them.
5. Look at it at 390, 820 and 1280 px, sideways on a phone, light and dark, and with the keyboard only.
6. Run `npm run check` and `npm test`.

How to write a lesson, a brief, a game, a lens or a scene is in `docs/ADDING-CONTENT.md`.
