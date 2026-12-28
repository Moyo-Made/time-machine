# Milestone 12: "Close the case"

Part 5 of [the game plan](../GAME-PLAN.md), and the last. The case can now be played from beginning to end.

## The play

It answers the question the case began with, in the same two halves: what happened, and how do we know?

1. **What happened?** The visitor's statement has five lines, with the dates knocked out. There are seven dates to put back, so two are left over: 1855 and about 1880, the two that part 3 found nothing behind.
2. **How do we know?** Two lines are added that no date can finish: whether the tape was still there behind the market, and who was responsible. The visitor stamps all seven lines as seen, reported or not known.
3. **Case closed.** The finished statement, with its stamps and the records each line rests on. The question about a building near the visitor follows, and then the story.

Each half is checked together, with a hint at the first refusal and the line to look at again at the second, as in the other parts. It can be skipped, and the statement can be read again from the case file.

## How it works

- `src/story/case.ts` holds the lines, dates and stamps. `src/visit/Close.tsx` is the screen.
- The answers are saved with the others. A saved case that no longer holds up opens again at the step that fails.
- The visitor's note is the same one the story ends with, kept in the browser only.

## Statements to review

The lines restate clues already in the file and bring in no new source. A test checks that each line's records belong to the clues it restates. The project owner has not reviewed the wording.

| Line | Stamp | Rests on |
|---|---|---|
| The building as a whole was made between 1903 and 1914 | Reported | T-thesis, T-deeds |
| Red and white tape ran across its ground floor on 17 July 2016 | Seen | C-10, C-11 |
| A market stood in front and hid its ground floor on 1 August 2016 | Seen | C-12, C-13 |
| Whether the tape was still there behind the market | Not known | C-12, C-13 |
| It was demolished on 11 September 2016 | Reported | W-2016, T-thesis |
| No building stood on the plot, only broken brick, earth, timber and sheet metal, on 18 September 2016 | Seen | W-2016 |
| Who was responsible for the demolition | Not known | W-2016, T-thesis |

**Look hardest at the last line.** It says the records do not settle who was responsible, and names no one. The date of the demolition is stamped "reported" though two records agree on it, because no photograph here shows it.

## To find out by playing it

- Does it feel like an ending, or like a test on what came before?
- Is stamping "not known" satisfying, or a let-down?
- Does the story still earn its place after the case is closed, or does it now repeat it?

## Verification

Run on 28 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, with a limit of 60 seconds a test.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass |
| Unit tests | 559 pass |
| Visitor browser tests | 37 pass, 2 of them new |
| Developer's version, `/?lab` | 53 pass, 2 skipped, 3 fail |

The three failures were known before: `discovery.spec.ts:191` and `time-shift.spec.ts:150` and `:226`. `time-shift.spec.ts:169`, which comes and goes on this machine, passed this time.

**Not verified:** a real phone, a real graphics card, any browser but Chromium, a screen reader, and whether it is fun.
