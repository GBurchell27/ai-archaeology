## What this changes

<!-- One or two sentences. Link the item in docs/todo.md if there is one. -->

## Checklist

- [ ] No precise coordinates of unpublished, candidate or undiscovered sites. A shareable location for one of those is coarse or jittered by at least 5 km. No address carries coordinates. A candidate is not called a discovery.
- [ ] A new or corrected site or news item cites a source that was opened, paraphrased in our own words. No article text, and no text from another atlas, is copied.
- [ ] Every new dataset, photograph, model or published source has its licence recorded in `docs/data-sources.md`, and the licence allows what this change does with it. EOX is CC BY-NC-SA, GEM-15 is CC BY 4.0 (credit Google), and Sentinel-2 needs its Copernicus credit.
- [ ] Nothing personal or private is added: names of private people, email addresses, local folder paths, keys or tokens.
- [ ] A reconstruction shows only what a named source states. Estimates are marked `[EST]`. Conjecture is a labelled hypothesis layer, off by default.
- [ ] A theory or reading names who proposes it, gives its sources, and lists evidence for and against (`docs/philosophy.md`).
- [ ] Files stay under 700 lines and functions under about 40.
- [ ] The docs that describe what changed are updated.
- [ ] `pytest` passes, and in `Anatolia/atlas` so do `npx tsc --noEmit` and the `scripts/check_*.mts` for the files touched.

## How it was checked

<!-- What you ran, and what you looked at. Say what you did not check. -->
