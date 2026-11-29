/**
 * Text for the landmark cards of what the Giza walk shows around the pyramids: the Sphinx (`gizaSphinx.ts`), the two
 * temples before it and the causeway beside it (`gizaSphinxPrecinct.ts`), and the three small pyramids south of the
 * Third (`gizaSouthernQueens.ts`). Each figure has its page in those files. Measurements are stated as their
 * authors'; `placeId` names a place of `gizaSurroundLandmarkPlaces` in `gizaSurroundings.ts`. There are no
 * photographs, so no positions for them.
 *
 * SHARE-ALIKE SOURCE. Most figures here are restated from, or read off the drawings of, a work under CC BY-SA 4.0;
 * see the header of `gizaSphinx.ts`. That is why these cards are not in `gizaLandmarks.ts`.
 */

import { GIZA_SOUTHERN_QUEENS_SOURCES } from "./gizaSouthernQueens";
import { GIZA_SPHINX_SOURCES, SPHINX_ID } from "./gizaSphinx";
import { GIZA_PRECINCT_SOURCES, KHAFRE_CAUSEWAY_ID, KHAFRE_VALLEY_TEMPLE_ID, SPHINX_TEMPLE_ID } from "./gizaSphinxPrecinct";
import type { Landmark } from "./landmarks";

const READ_OFF_THE_MAP = "read off Lehner's map of the plateau and is good to about 10 m";

export const GIZA_SURROUND_LANDMARKS: readonly Landmark[] = [
  {
    id: SPHINX_ID,
    name: "The Great Sphinx",
    enclosureId: SPHINX_ID,
    placeId: SPHINX_ID,
    description:
      "A lion's body with a king's head, carved from the living rock and facing east; Lehner, who surveyed it between 1979 and 1983, concludes that it was made under Khafre, the builder of the Second Pyramid. " +
      "He gives it as 72.55 m long from the paw tips to the tail, about 20.22 m high from its floor to what is left of the cobra on the brow, and 19.10 m across the haunches; the head is 10.30 m wide with its headdress and 5.88 m high from the chin. " +
      "It sits in a hollow quarried round it, which the 15 m ground of this walk does not show, so its western end is sunk in ground that was in fact cut away. " +
      "The ten boxes are those sizes and no more: no face is drawn, where the head stands along the body and the heights of the elbows, haunches and rump are estimates, and its place is read off Lehner's plans to about 10 m.",
    source: GIZA_SPHINX_SOURCES.lehnerSphinx,
  },
  {
    id: SPHINX_TEMPLE_ID,
    name: "Sphinx Temple",
    enclosureId: SPHINX_TEMPLE_ID,
    placeId: SPHINX_TEMPLE_ID,
    description:
      "The temple directly in front of the Sphinx, on a terrace cut about 2.5 m lower, built of core blocks of many tons that Lehner traces to the quarrying round the statue; he writes that it was never finished. " +
      "On his plan it is about 44.7 m from east to west and 48.5 to 51.8 m from north to south, wider at its east front because its south wall is skewed; he gives the two temples together as 45 by 120 m. " +
      "Its axis runs east and west a little south of the Sphinx's: 7.35 m by Ricke's figure, which Lehner quotes, and about 6.5 m as read off the plan. " +
      "The shape on the ground is that plan as a rectangle of the mean width, read by eye and good to about 10 m in place; no wall, pillar or court is drawn.",
    source: GIZA_SPHINX_SOURCES.lehnerSetting,
  },
  {
    id: KHAFRE_VALLEY_TEMPLE_ID,
    name: "Valley temple of Khafre, Petrie's Granite Temple",
    enclosureId: KHAFRE_VALLEY_TEMPLE_ID,
    placeId: KHAFRE_VALLEY_TEMPLE_ID,
    description:
      "The lower temple of the Second Pyramid: limestone core blocks cased in granite, where the statues of Khafre were found thrown into a well. " +
      "Petrie reckoned it a mass of masonry about 140 ft in each direction, about 42.7 m, and 40 ft high as built; on Lehner's plan the temple proper is about 45.1 m from east to west and 45.9 to 48.5 m from north to south. " +
      "The causeway enters at its north-west corner. " +
      "The shape on the ground is Lehner's plan as a rectangle of the mean width, read by eye and good to about 10 m in place; the terrace and ramps before its front and the enclosure along its south side are not drawn, and nothing is given a height.",
    source: GIZA_SPHINX_SOURCES.lehnerSetting,
  },
  {
    id: KHAFRE_CAUSEWAY_ID,
    name: "Causeway of Khafre",
    enclosureId: KHAFRE_CAUSEWAY_ID,
    placeId: KHAFRE_CAUSEWAY_ID,
    description:
      "The rock-cut foundation of the way that led from the valley temple up to the temple before the Second Pyramid. " +
      "Nell and Ruggles surveyed its edges: 495 m long, a mean of 8.29 m wide, and climbing at 13°26′ north of due west by its better-kept northern edge; Lehner prints 13°41′, and Petrie, who saw it soon after it was found, calls it about 15 ft wide and over a quarter of a mile long. " +
      "Its last 100 m form the south side of the hollow the Sphinx sits in. " +
      "The strip on the ground starts where Lehner's plan has it meet the valley temple and runs straight for 495 m at Nell and Ruggles's bearing, so its upper end may be 15 m out; the temple it reached is not drawn, because no source read gives its size.",
    source: GIZA_PRECINCT_SOURCES.nellRuggles,
  },
  {
    id: "menkaure-queen-a",
    name: "Pyramid G III-a, the eastern small pyramid",
    enclosureId: "menkaure-queen-a",
    placeId: "menkaure-queen-a",
    description:
      "The easternmost of three small pyramids south of the Third Pyramid, which Vyse numbers the Fifth. " +
      "Perring, measuring for Vyse in 1837, found its base 138 ft square as it stood, about 42.1 m, its height 83 ft 4 in, about 25.4 m, and its broken top about 14 ft square; he reckoned it 145 ft 9 in square and 93 ft 3 in high at first, at 52°15′. " +
      `The solid drawn is the pyramid as it stood in 1837, with straight faces that are this model's own; its place is ${READ_OFF_THE_MAP}.`,
    source: GIZA_SOUTHERN_QUEENS_SOURCES.vyseSmallPyramids,
  },
  {
    id: "menkaure-queen-b",
    name: "Pyramid G III-b, the middle small pyramid",
    enclosureId: "menkaure-queen-b",
    placeId: "menkaure-queen-b",
    description:
      "The middle one of the three small pyramids south of the Third Pyramid, Vyse's Fourth, built in steps. " +
      "Perring found a base 102 ft 6 in square, about 31.2 m, and four steps of 17 ft 3 in, 19 ft 6 in, 19 ft 6 in and 13 ft 3 in, 69 ft 6 in in all, about 21.2 m, with a top about 23 ft 4 in square. " +
      `He gives no width for the steps, so the solid narrows by the same amount at each, which is this model's own; its place is ${READ_OFF_THE_MAP}.`,
    source: GIZA_SOUTHERN_QUEENS_SOURCES.vyseSmallPyramids,
  },
  {
    id: "menkaure-queen-c",
    name: "Pyramid G III-c, the western small pyramid",
    enclosureId: "menkaure-queen-c",
    placeId: "menkaure-queen-c",
    description:
      "The westernmost of the three small pyramids south of the Third Pyramid, Vyse's Sixth, built in steps like its neighbour. " +
      "Perring gives it the same figures: a base 102 ft 6 in square, four steps of 17 ft 3 in, 19 ft 6 in, 19 ft 6 in and 13 ft 3 in, and a top about 23 ft 4 in square; he remarks that it is in ruins, and that it is the one the French tried to enter by means of artillery during their occupation of Egypt. " +
      `The solid narrows by the same amount at each step, which is this model's own; its place is ${READ_OFF_THE_MAP}.`,
    source: GIZA_SOUTHERN_QUEENS_SOURCES.vyseSmallPyramids,
  },
];
