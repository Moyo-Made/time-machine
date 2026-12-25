# Milestone 08: verification

Run on 25 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, so everything was drawn in software.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass. The build still warns that one chunk is over 500 kB |
| Unit tests | 534 pass, in 26 files |
| Visitor browser tests (`e2e/visit*.spec.ts`) | 15 pass |
| Developer's version, the browser tests from before | 52 pass, 4 fail. The same 4 failed before this milestone began |
| Production build opened in a browser | Opens, begins, and logs no error |

## The four failures

`discovery.spec.ts:191` and `time-shift.spec.ts:150`, `:169` and `:226`. They failed on the untouched code in this container too. `:169` passes on some runs. The others look for something that lasts a fraction of a second, or a distance walked in a fixed time, and frames here take over a tenth of a second. That is the likely cause and has not been confirmed. **They should be run once on a computer with a graphics card.**

A later full run in another container without a graphics card had 69 pass, 2 skipped and 2 fail: `discovery.spec.ts:191` and `time-shift.spec.ts:226`.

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
- The real archive pictures, the ring on the name Fernandez, and how well a photograph lines up with the model. The pictures are not here yet. The plan, the C-12 sheet and its line-up were seen working with temporary test cards at 1280 × 720 and 390 × 664, using a made-up camera position.
