# Milestone 08: verification

Run on 25 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, so everything was drawn in software.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass. The build still warns that one chunk is over 500 kB |
| Unit tests | 538 pass, in 27 files |
| Visitor browser tests (`e2e/visit*.spec.ts`) | 23 pass |
| Developer's version, the browser tests from before | 52 pass, 4 fail. The same 4 failed before this milestone began |
| Production build opened in a browser | Opens, begins, and logs no error |

## The four failures

`discovery.spec.ts:191` and `time-shift.spec.ts:150`, `:169` and `:226`. They failed on the untouched code in this container too. `:169` passes on some runs. The others look for something that lasts a fraction of a second, or a distance walked in a fixed time, and frames here take over a tenth of a second. That is the likely cause and has not been confirmed. **They should be run once on a computer with a graphics card.**

The last full run, with the archive pictures in place, had 76 pass, 2 skipped and 3 fail: `discovery.spec.ts:191` and `time-shift.spec.ts:150` and `:226`, all on this list. The run before it, without the pictures, failed only `discovery.spec.ts:191` and `time-shift.spec.ts:226`.

## The archive pictures

Added later on 25 December 2026 and looked at on 1280 × 720 and 390 × 664 screens: the plan and its ring, a source sheet, and C-12, C-13 and C-01 lined up with the model. `e2e/visit-archive.spec.ts` covers them on both screens, and `src/content/pictures.test.ts` holds the three camera positions to the photographs. Three faults were found and fixed:

- A photograph could be lined up with an empty plot, if 18 September was showing.
- On a phone, the square photograph C-01 ran under the controls.
- The caption said traffic was only in the photograph, but the model has minibuses of its own.

## Changes to existing tests

- `e2e/game.ts` opens `/?lab` in place of `/`. No expectation in the old browser tests changed.
- `src/content/assets.test.ts` used to forbid every picture. It now allows the registered pictures whose source may be shown, and three renders of the model that are captioned as such. It checks licence, credit and proportions.
- `src/world/sites.test.ts` now checks stories as well as sites.

## How much is drawn

At 1280 × 720, shadows at rest: 15 draw calls and 13,564 triangles at the table, 17 and 9,188 on the street. The ceilings are 160 and 90,000.

## Not verified

- A real phone. The phone tests use an emulated screen with touch input.
- Frame rate on any real graphics card, and whether the quality levels step down when they should.
- Any browser but Chromium.
- A screen reader. Buttons, headings and the slider are named, and the story can be followed by keyboard, but nobody has listened to it.
- How close the estimated camera positions are to where the photographers really stood.
