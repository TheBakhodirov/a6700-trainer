# a6700 trainer

Learn photography before you own a camera. A free course and a realistic camera simulator, built around the Sony a6700, that runs in the browser on a phone or a computer.

![The Studio: a viewfinder with camera dials and a shutter button](docs/pictures/studio.webp)

## What is inside

- **Learn**: 58 short lessons, from "why a camera feels different" to editing a RAW file. In every one you try the thing yourself, right there.
- **Studio**: a simulator that reacts like a camera. Aperture, shutter speed, ISO, focus, white balance, exposure compensation, metering and drive modes, tripod and filters in 24 living scenes, one with a lamp to place, three in a small product studio with three lights, and one at three times of day, with a comment on every photo you take, 60 small assignments, a photo of the day and an album.
- **Lens Lab**: 25 real lenses from 10 to 600 mm. See what each one shows, how it blurs, how close it focuses and what it weighs.
- **Camera**: every button of the a6700 to tap, its menus to practise in, the first hour with a new camera, setup lists.
- **Practice**: eight games of two minutes, missions for the phone you already have, and assignments for the real camera. Add your own photo to one, and the trainer checks its settings on your device.
- **Pocket**: one search over settings, terms and lessons, for when you are outside.

It works without internet after the first visit, needs no account, and sends nothing anywhere. Your progress stays in your browser, and you can save it to a file and open it on another device.

|                                                                       |                                                                              |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![Today: one large photo and the next step](docs/pictures/today.webp) | ![Lens Lab: one place seen through a real lens](docs/pictures/lens-lab.webp) |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

| Command           | What it does                                                                    |
| ----------------- | ------------------------------------------------------------------------------- |
| `npm run dev`     | opens the trainer while you work on it; changes show at once                    |
| `npm run build`   | builds everything into `dist/`                                                  |
| `npm run preview` | shows the finished website                                                      |
| `npm run check`   | code style, formatting, and that the design system matches the styles           |
| `npm test`        | opens the trainer in a real browser and goes through all of it, about 4 minutes |

`npm test` needs a browser once: `npx playwright install chromium`.

One source gives three things:

- `dist/web`: the website. Any host for static files will do.
- `dist/a6700-trainer-offline.html`: the whole trainer in one file. Double-click it.
- `dist/artifact`: files for a Claude artifact, where it can also keep progress in the Claude account and ask Claude about your photos.

## Put it online

**GitHub Pages:** open the repository's Settings, then Pages, and choose "GitHub Actions" as the source. From then on every push to `main` updates the site (`.github/workflows/deploy.yml`). To put the current version online without a push, open Actions, "Put online", "Run workflow". Pages is free for public repositories; for a private one it needs a paid GitHub plan.

**Cloudflare Pages, Netlify or Vercel:** connect the repository, build command `npm run build`, output folder `dist/web`. These also work with a private repository.

## Change it

- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): how everything looks, sounds and behaves. Read it before you add something people see.
- [docs/ADDING-CONTENT.md](docs/ADDING-CONTENT.md): how to add a lesson, an assignment, a game, a lens or a scene.
- [AGENTS.md](AGENTS.md): how the code is arranged, and the rules that keep saved progress safe. Written for people and for AI assistants.

## Licence and credits

The code is under the [MIT licence](LICENSE). The scenes contain work by other people, some of it under CC BY 4.0, so keep their names when you use the pictures: [CREDITS.md](CREDITS.md).

This project is independent. It is not made, checked or supported by Sony, Sigma, Tamron or Viltrox. Product names belong to their owners and are used only to say what the lessons are about. The simulator is there to learn with: it shows how settings behave, not how one exact camera measures.
