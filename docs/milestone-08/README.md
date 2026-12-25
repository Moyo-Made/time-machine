# Milestone 08: a place, a question and its evidence

The visitor's version of Time Machine: `/` in the browser. The game as it was is kept at `/?lab`.

## What a visitor does

| Part | What happens |
|---|---|
| Opening | One question over the model of the corner, with both days on it |
| The place | The country in low relief with one lit point, then a name on a plan of 1913 |
| The world | 1 August 2016 on the table; open a marker, or go down and walk the street |
| The discovery | The openings on the left and right of the front do not match |
| The evidence | Every record behind the model: what it shows, and what it cannot tell |
| The connection | Drag an edge between 1 August and 18 September |
| Looking back | Place three sentences by how each is known, then one open question |

Nothing is scored. The record of a visit, the answers and the note stay in the browser's own storage and are sent nowhere.

## Direction

- **Three distances**: country, table, street. The model's edge is the edge of the evidence.
- **The dividing edge** replaces the veil for visitors. It never stages a collapse, and a building it cuts shows a plain face, because its rooms are not reconstructed.
- **Yellow means one thing**: something to press, or the edge. The colours for kinds of evidence are separate, and are always named in words as well.
- **Motion has three uses**: moving between table and street, the edge, and bringing a record forward. With reduced motion asked for, all three are instant.
- **On a phone the table is the main experience.** The street is there, with a stick, but the story can be finished without it.

## Statements to review before this is shared

These sentences are new in this milestone. Each cites a source already in the registry, except the plan, which is newly registered.

| Where | Statement | Source |
|---|---|---|
| The place | A survey plan revised to January 1913 prints the name Fernandez at the inland point of Tinubu Square | M-1913 |
| The place | Not known: whether the building in the photographs is the one that stood here then | |
| The evidence | A thesis traced three often-given dates, 1846, 1855 and about 1880, and what each rested on | T-thesis |
| The evidence | The same thesis concludes from land deeds that the building as later known was made between 1903 and 1914 | T-thesis |
| The evidence | Not known: who designed the building | |
| The connection | The thesis reports a gazette notice of 5 April 1956 declaring the building a monument, Legal Notice 31 | T-thesis |
| The connection | If the dates are right, the plot was cleared sixty years after that | T-thesis, W-2016 |
| Looking back | The three sentences to weigh, and the reason given for each | W-2016, T-thesis, C-12 |

The notes on what each record shows and cannot tell are in `src/content/records.ts`. They were written from the Milestone 05 research and need the same reading.

## Where more research is needed

- The gazette notice of 1956 has been read only through the thesis. The notice itself should be seen.
- The land deeds have been read only through the thesis.
- The measured drawings of 2012 have not been used. They would settle most of the estimated sizes.
- The Duckworth Collection print has no date. Its archive may have one.
- No record used here shows the rooms well enough to reconstruct them.

## The archive pictures are not here yet

Eight Creative Commons photographs and the public-domain plan may be shown, unaltered and credited. The licences were confirmed on Wikimedia Commons on 25 December 2026. The files could not be downloaded: Commons asks automated clients for contact details, and none were given.

Until they are added, each record is described in words with a link to the original, and the plan step shows the map of the country instead. To add them:

1. Run `scripts/fetch-archive.sh` with `COMMONS_CONTACT` set, or download the originals by hand. Save each to `src/archive/` under the name in `src/content/pictures.ts`, scaled down but not otherwise changed. The plan is the one exception to the whole frame: crop it to a square round Tinubu Square.
2. Set `frame` in `pictures.ts` to the size of each file. `npm test` checks it.
3. Set `NAME_AT` in `src/visit/stage/Plan.tsx` to where the name Fernandez falls on the cropped plan.
4. For C-12, C-13 and C-01, set `stood` in `pictures.ts` to where the camera was, by eye. That turns on "Line it up with the model".

The code for the plan on the table and for lining a photograph up is written but **has not been seen working**, because it needs the pictures.

## The model

The minibuses and umbrellas have better shapes and there is soft shade where things meet the ground. The building's own model file is unchanged: it already shows what the photographs support, and finer detail would have to be guessed.

## Verification

What was run, and what was not, is in [verification.md](verification.md).
