# Milestone 11: "How old was it?" and "Seven weeks"

Parts 3 and 4 of [the game plan](../GAME-PLAN.md).

## The play

**How old was it?**

1. People give three dates: 1846, 1855 and about 1880. The visitor follows each one back, a step at a time, to where it ends, and says what it rests on. None of them rests on a paper from the time.
2. So the visitor reads five land papers and marks whether each one shows a single building yet. The span between them is drawn as they go. The paper of 1903 is the hard one: one owner holds all the ground, but the sketch still shows a yard.
3. What is left is 1903 to 1914, with no exact year.

**Seven weeks**

1. On the model, the visitor drags the edge between 1 August and 18 September 2016 and presses the marks it uncovers: the building, the cleared plot, the fence and the signboard.
2. For each, they read what the photographs show and what someone reports, then judge a sentence: the photographs show it, someone reports it, or we cannot tell.

Each part fills the case file and opens a page of three sentences. As before, answers are checked together, the first refusal gives a hint, and the second names what to look at again. Everything can be skipped. The story comes after the case, as before.

## How it works

- `src/story/case.ts` holds the content of every part. `src/visit/casework.ts` does the checking and says what comes next.
- `src/visit/Age.tsx` and `src/visit/Weeks.tsx` are the screens.
- "Seven weeks" uses the same model, edge and markers as the story, on the yellow ground of the opening.
- A page finished in Milestone 10 is still finished.

## Statements to review

These are new and have not been reviewed by the project owner. Those on its age come from [the project's notes on the thesis](../research/milestone-05/thesis-findings.md), pages 22 to 28 and 38. The thesis itself was not read again, and the land papers have never been seen.

| Where | Statement |
|---|---|
| 1846 | A doctoral thesis of 1994 gives this date. Another thesis, of 2017, repeats it. The 1994 thesis had it from two interviews, both with the same person, from a family that later owned the building |
| 1855 | Press reports called the building 161 years old, which is the same date. It seems to come from Wikipedia, which named a 2002 book on tourism. The author of the 2021 thesis could not find that book |
| About 1880 | A book of photographs published in 2015 gives this date, and does not say where it comes from |
| 1890 | A trader buys a plot on the square. It covers only part of the ground the building later stood on |
| 1895 | Someone else buys the plot next to it, at the corner. The sketch shows a house with a yard behind |
| 1897 | The two sides agree who will look after the wall between their plots. The sketch marks a storey house on each |
| 1903 | The owner of the first plot buys the second. The sketch still shows the yard |
| 1914 | All of it is sold together. The sketch shows a single built outline, and no yard |
| The span | From these the thesis concludes that the building as a whole was made between 1903 and 1914, and says that whether the joining began before 1903 may never be known |
| The day | An account of 18 September 2016 and the thesis both give 11 September as the day of the demolition. No photograph here shows it |
| The signboard | It does not settle who was responsible for the demolition. The records disagree |

**Look hardest at the signboard.** It is headed "Lagos State Government" and it stands beside the question of who was responsible. The game says a board put up a week later proves nothing about that, and names no one.

What the photographs of 18 September show is described in words, because they may not be shown. The visitor has to take the description on trust, or follow the link.

## To find out by playing it

- Is following a date back satisfying, or only clicking?
- Does the paper of 1903 catch people out, and does the hint put them right?
- Is it fair to judge photographs that cannot be shown?
- Are three pages of sentences too many?

## Verification

Run on 27 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, with a limit of 60 seconds a test.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass |
| Unit tests | 556 pass |
| Visitor browser tests | 35 pass, 4 of them new |
| Developer's version, `/?lab` | 52 pass, 2 skipped, 4 fail |

The failures are `discovery.spec.ts:191` and `time-shift.spec.ts:150`, `:169` and `:226`. Three were known before. The fourth, `:169`, reads an effect that lasts 0.48 seconds. Run in turn on the same machine, it failed 12 times in 12 on the code from before Milestone 10 and 9 in 12 on this code, so it depends on how slow the machine is and not on these changes.

One fault found on the way: on a phone, the model vanished behind the words once they were long enough to scroll. It is fixed, and has a test.

**Not verified:** a real phone, a real graphics card, any browser but Chromium, a screen reader, and whether it is fun.
