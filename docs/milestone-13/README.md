# Milestone 13: The story in yellow

The story, the walk and the version for reading now look like the case. The dark green of Milestone 08 is gone from the visitor's version. `/?lab` is unchanged.

## What changed

- **The story** sits on pale paper beside a model on yellow, under a yellow bar with the stripes of a Lagos minibus.
- **How a thing is known** is marked with the stamps the case was closed with: seen, reported, not known. "Worked out from the records" is a fourth, with a broken line.
- **The map** is black with yellow rivers and a red pin. **The edge** between the two days is red everywhere.
- **The version for reading** (`/?read`) matches, with its three pictures of the model taken again.
- Noto Serif Display is no longer used and has been removed.

The words of the story are the same but for three that described the old colours: "The lit point on the coast" is now "The red pin on the coast", and "the yellow edge" is now "the red edge" in the story, the help and one caption.

## Kept off yellow

- **Archive photographs** faded over the model have a plain sky behind them, because yellow would tint them.
- **The evidence colours** are shown on pale paper, because the amber for "estimated" is close to the yellow.

## Fixed on the way

On a phone held sideways, the key to the evidence colours covered the slider, and the caption bar covered the foot of a photograph being compared.

## To look at

- Does the story still earn its place after the case, or does it repeat it? The words were not shortened here.
- Is so much yellow comfortable for a whole visit?

## Verification

Run on 29 December 2026 in a cloud container with Playwright's Chromium and **no graphics card**, with a limit of 60 seconds a test.

| Check | Result |
|---|---|
| Type check, lint, production build | Pass |
| Unit tests | 559 pass |
| Visitor browser tests | 37 pass |
| Developer's version, `/?lab` | 52 pass, 2 skipped, 4 fail |

The four failures were known before: `discovery.spec.ts:191` and `time-shift.spec.ts:150`, `:169` and `:226`. See [Milestone 11](../milestone-11/).

Every step of the story was also looked at on a desktop, a phone, and in part on a phone held sideways.

**Not verified:** a real phone, a real graphics card, any browser but Chromium, and a screen reader.
