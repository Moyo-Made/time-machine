# Milestone 10: the case file, and "What changed?"

Part 2 of [the game plan](../GAME-PLAN.md), and the start of part 5. This is the point where the plan says to stop and play.

## The play

1. After the photograph match, the visitor compares **17 July 2016** with **1 August 2016**. Six things have to be sorted: it changed, it is the same, or we cannot see. Either photograph can be tapped to look closer, and "Show me where" marks the place in both.
2. All six are checked together. The first refusal says where to look again. The second also names what is out of place. Neither says how many are wrong.
3. The six clues go into the **case file**, which opens from every screen (or with C). Each clue opens the photographs it comes from.
4. **Page one** has three sentences to finish, each with a clue to support it. They are checked together. One is only right as "may or may not".

Everything can be skipped. Clues, answers and the finished page are saved on the visitor's device.

## How it works

- `src/story/case.ts` holds the content, `src/visit/casework.ts` the checking and what is saved.
- `src/visit/Changed.tsx`, `src/visit/CaseFile.tsx` and `src/visit/Print.tsx` are the screens, and `src/visit/case.css` their look.
- The 3D view stops drawing while the photographs are being compared.

## Statements to review

These are new, have not been reviewed by the project owner, and come from looking at the photographs.

| Clue | Statement | Records |
|---|---|---|
| The building | On 1 August 2016 the building stood here, above a market and a row of minibuses | C-12 |
| The figure | The same pale figure stood on the roofline on 17 July and on 1 August | C-11, C-12 |
| The umbrellas | They stood along the front on 1 August. None can be seen in the two photographs of 17 July, where the ground at the foot of the wall is in view | C-10 to C-13 |
| The tape | Red and white tape ran across the ground floor on 17 July. On 1 August the market hides that part of the wall | C-10 to C-13 |
| The pane | The arch over the fourth window from the left had a broken pane on both days, broken in the same place | C-11, C-12 |
| The door | A wooden door stood shut under an arch on 17 July. On 1 August the market hides that part of the wall | C-11 to C-13 |
| The banners | Two banners hung side by side near the middle of the front on both days | C-11 to C-13 |

The photographs of 17 July do not take in the far right of the front, and nothing here says why the tape was put up.

## To find out by playing it

- Do people look at the photographs again of their own accord?
- Is six too many? Is "we cannot see" a surprise, or a trick?
- Is writing the page satisfying, or does it repeat the sorting?

## Verification

Run on 26 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, with a limit of 60 seconds a test.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass. The build still warns that one chunk is over 500 kB |
| Unit tests | 550 pass |
| Visitor browser tests | Pass, 3 of them new. The four archive tests on a desktop ran just before two small last changes (shorter answers, one notice removed), the rest after |
| Developer's version, `/?lab` | The three failures known from before, and one that comes and goes |

The known failures are `discovery.spec.ts:191` and `time-shift.spec.ts:150` and `:226`. The other is `time-shift.spec.ts:169`, which reads an effect lasting 0.48 seconds. Run alone it failed 3 times in 19 here, and 0 in 8 on the code before this milestone, which is too few to tell the two apart. `/?lab` loads none of the files changed here, so a slow container is the likely cause, not a proven one.

**Not verified:** a real phone, a real graphics card, any browser but Chromium, a screen reader, and whether it is fun.
