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

## Statements reviewed by the project owner

The project owner approved these on 26 December 2026, from a shortened list. These sentences are new in this milestone. Each cites a source already in the registry, except the plan, which is newly registered.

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

The notes on what each record shows and cannot tell are in `src/content/records.ts`. They were written from the Milestone 05 research, and the project owner approved them on the same day, from a shortened list.

## Where more research is needed

- The gazette notice of 1956 has been read only through the thesis. The notice itself should be seen.
- The land deeds have been read only through the thesis.
- The measured drawings of 2012 have not been used. They would settle most of the estimated sizes.
- The Duckworth Collection print has no date. Its archive may have one.
- No record used here shows the rooms well enough to reconstruct them.

## The archive pictures

Eight Creative Commons photographs and the public-domain plan of 1913 are shown, each credited. The licences were confirmed on Wikimedia Commons on 25 December 2026. The project owner downloaded the files by hand that day, because Wikimedia refused the requests that `scripts/fetch-archive.sh` made from the cloud container.

- **The files** in `src/archive/` come from the copies attached to the work, which may already have been scaled down. C-10, C-11 and C-12 were scaled down again to fit. The other photographs are as received. Nothing was retouched or cropped, except the plan.
- **Which file is which** was settled by eye, and the project owner confirmed C-10 and C-11. C-10 and C-11 were taken within a minute of each other: C-10 is the one with the lean-to roofs, and C-11 the closer one.
- **The plan** is cropped to a square round Tinubu Square. The copy received is 2,000 pixels wide for the whole town, so the crop is 220 pixels enlarged to 880, and its lettering is soft. A sharper one can replace it: crop the same square, which starts 29.9% across and 65.1% down the full sheet and is 11% of its width, and set `frame` in `pictures.ts`. The ring stays where it is.
- **The camera positions** for C-12, C-13 and C-01 are estimates. The parapet piers, arches and balconies were read off each photograph by eye, and the position that best fits the model was calculated from them. On average they fall within 1% of the picture's width of the model, and 2.4% at worst. The model's own sizes are partly estimates, so these are not measurements of where anyone stood.
- **Lining up always shows 1 August**, whichever day was on the table, because the building is standing in all three photographs. C-01 was taken later, and its notice is not in the model.

## The model

The minibuses and umbrellas have better shapes and there is soft shade where things meet the ground. The building's own model file is unchanged: it already shows what the photographs support, and finer detail would have to be guessed.

## Verification

What was run, and what was not, is in [verification.md](verification.md).
