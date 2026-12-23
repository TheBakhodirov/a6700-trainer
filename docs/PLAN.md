# Plan: more kinds of photography

From the audit of December 2026. Fourteen essential types of photography were compared with the scenes: six are well covered, six partly, two are missing (astro and stage). No scene shows a person. This plan closes the gaps in the order that gives the most for the least work.

Tick a line when it is on the branch and the checks pass. Remove this file when everything is done.

## Phase 1: use what is already here

- [x] Correct wrong lesson text and old names (Practice, Camera, Studio)
- [x] Complete the guide "A scene" in `ADDING-CONTENT.md`
- [x] Owl lookout: briefs, photo of the day, and a wildlife lesson
- [x] Evening room in the Studio: briefs and photo of the day (interiors)
- [x] Window, birthday and husky in the lessons on backlight, low light and action

## Phase 2: people, sport and snow

- [x] Husky in the snow: compensation in white scenes. `snowy_forest_path_01` and Tibu. First, because it proves the render tools with parts that are known
- [x] Person in the market: street, portrait, architecture, Human recognition. `leadenhall_market` and "Free 018 Kana Walk" (`f465652729944a66aed790cd88fa0b0f`, ddd). Waist up or wider, the face is soft close up
- [x] Cyclist passing: sport and panning. `vatican_road`, because `urban_street_04` has only a narrow strip of road, and "Ciclocurier" (`d2aebe860d864f20861fa132119d8e99`, liviujurca). Free the comments that are written only for the gull

## Phase 3: metering, close-ups and blue hour

- [x] Metering modes in the simulator (Multi, Center, Spot, Highlight), as on the a6700
- [ ] Butterfly on a flower: macro in the Studio. "Melitaea britomartis" (`20a41658fa284141815977b277a08520`, DiNArDa)
- [x] Blue hour harbour: city, landscape, buildings. `golden_bay`

## Phase 4: new behaviour of light

- [x] Milky Way: stars turn into trails with time and focal length, autofocus fails in the dark. `rogland_clear_night`
- [x] Waterfall in daylight: ND filter, a smear that runs downwards. `blue_grotto`, because `crystal_falls` cuts the fall at the top
- [ ] Speaker under a spotlight: stage. Needs Spot metering from phase 3. `theater_01` or `theater_02` and a figure by ddd

## Phase 5: what is taught but cannot be tried

- [ ] Burst shooting and choosing the best frame
- [ ] Exposure bracketing
- [ ] Tracking as a focus area in the Studio

## Phase 6: loose ends found on the way

- [ ] Recognition focuses a subject that is outside the photo, so an empty picture can meet older briefs. It should only find what is in the frame
- [ ] Phones 640 to 664 px high: with many checks the shutter button begins under the tab bar. With the Lens or Picture tab open also at 844 px
- [ ] Phone held sideways: a brief shows its checks, but not its description
- [ ] Briefs in S mode open on the aperture dial, which is locked there
- [ ] Tips say "Zoom to 70 mm", which the prime lenses do not have
- [ ] Comments on a photo that are longer than their box at 390 px
- [ ] "Not yet: …" after a photo writes its checks in small letters: "iso 200"
- [ ] The quality check takes three times as long since the metering modes. If one look at a photo became slower, phones feel it
- [ ] `tests/daily.js` finds `stars-points-kit` only by luck; draw high ISO for the sky
- [ ] `DAILY_FROM`: one date for all new scenes, a little after the day this goes online

## For every new scene

- Under about 700 KB. All scenes together were 5.2 MB before this plan; stay under 10 MB.
- Read the licence on the model's own page before the scene is published. Checked on Sketchfab on 23 December 2026: Kana Walk, Kana Tablet, Kana Talk, Ciclocurier and Melitaea britomartis are all CC BY, which allows changes and sharing when the author is named.
- At least one lesson, two briefs and three photos of the day use it. A scene that nothing asks for is not finished.
- Ids are for ever. Ids planned here: `snow`, `market`, `bike`, `stars`, `bloom`, `harbour`, `falls`, `stage`.
