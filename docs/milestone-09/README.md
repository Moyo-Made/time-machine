# Milestone 09: the opening, and the first piece of play

The whole game this belongs to is in [the game plan](../GAME-PLAN.md).

Time Machine becomes a game of evidence. This milestone builds two things and stops, so that they can be played before more is built: a new opening screen, and one photograph match. The story that follows is unchanged, and still has the look of Milestone 08.

## The play

1. **Stand where they stood.** The visitor holds a photograph of 1 August 2016 (C-12) and walks until the street lines up with it. A line of words says how far off they are and what to change.
2. **What did the model leave out?** The photograph settles over the model. Pointing at something the model does not have explains why it is missing.
3. On to the story. The match can be skipped at any time.

There is no timer, no score and no way to lose. Finding one omission is enough to go on, and "Show me one" gives the rest away. What was found in the match is not saved.

## The look

- **Danfo yellow, black and red**, with sign lettering in Anton. Body text stays in Noto Sans. Styles are in `src/visit/danfo.css`.
- **The street fills the screen** while walking, with the photograph in the middle.
- The photograph is shown whole and credited, and is never darkened or written over. It is faded while being matched, and marks are drawn round what has been found.

## How it works

- The street is seen at the photograph's lens and camera height, scaled to the size it is shown at, so the street carries on past its edges.
- The photographer's camera was tilted 3.8°. A walker's view cannot tilt, so the print is held at that angle until the match is made.
- The spot is an estimate, so anywhere within 1.5 m counts, facing within 1.2°. The words never give a percentage, which would claim more than is known.
- The photographers stood further back than a walker could go. The walkable ground now reaches 34 m from the front instead of 21 m. The road is drawn no further than before, and what is past it is plain.
- `src/story/match.ts` holds the content, `src/visit/matching.ts` the judging, and `src/visit/Match.tsx` the screen.

## Statements to review

These are new and have not been reviewed by the project owner. Each describes what can be seen in C-12, and in C-10 and C-11 where named.

| Where | Statement |
|---|---|
| Opening | It stood on this corner on 1 August 2016. Seven weeks later it was gone. The model is a reconstruction. The photographs are real |
| The figure | A pale figure stands on the parapet. Two photographs of 17 July 2016 show it more closely (C-10, C-11) |
| The people | People stand and walk in the street. The records used here do not say who they were |
| The sign | The yellow sign reads “Welcome to Lagos Island Local Government” |
| The wires | Wires cross the left of the front, and a thick coil of cable hangs by the first balcony |
| The columns | Leaves are carved round the tops of the flat columns. Two photographs of 17 July 2016 show the carving more closely (C-10, C-11) |

## To decide after playing it

- Whether walking to the spot is fun, and whether the words help too much.
- Whether the rest of the story takes the yellow look.
- Whether C-13 and C-01, which also have camera positions, become matches too.

## Verification

Run on 26 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass. The build still warns that one chunk is over 500 kB |
| Unit tests | 543 pass |
| Visitor browser tests | 28 pass, 5 of them new |
| Developer's version | 53 pass, 1 skipped, 3 fail |

The three failures are `discovery.spec.ts:191` and `time-shift.spec.ts:150` and `:226`, which also failed before Milestone 08 began. See [its verification](../milestone-08/verification.md).

The full run went two suites at a time with a limit of 60 seconds a test, because this container is slow. At the usual 30 seconds, `visit.spec.ts:21` runs out of time here: it takes 34 to 35 seconds on this branch and 38 to 42 on the code before it. The opening's text changed after it, and the four tests that touch the opening most were run again and pass.

The new unit test walks from the start to the spot by doing only what the hints say. The browser tests walk most of the way with real key presses, then place the walker near the spot.

**Not verified:** a real phone, a real graphics card, any browser but Chromium, a screen reader, and whether it is fun.
