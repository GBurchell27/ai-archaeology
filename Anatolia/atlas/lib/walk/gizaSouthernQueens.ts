/**
 * The three small pyramids south of the Third Pyramid (G III-a, G III-b and G III-c from east to west; Vyse's Fifth,
 * Fourth and Sixth), as plain solids of the sizes Perring measured in 1837: the eastern one a pyramid cut off at its
 * broken top, the other two four steps each. Figures and plan maths only: `components/walk/GizaSurroundings.tsx`
 * draws them.
 *
 * They are in the standing model (docs/philosophy.md, principles 3 and 9): they stand, and these are measurements of
 * what stood. They can be drawn as standing, unlike the three east of the Great Pyramid (`gizaQueensPyramids.ts`),
 * because the walk's ground no longer carries them: the build levels a circle round each main pyramid, and the one
 * round the Third reaches past all three. The check fails if a later ground brings their mounds back, since a ruin on
 * its own mound would stand twice as high. The satellite picture showed them too, so the build paints them and their
 * shadows out of it (`scripts/build_giza_terrain.py`, which reads the sizes and places from this file).
 *
 * SHARE-ALIKE SOURCE. The places are read off a map in a work under Creative Commons Attribution-ShareAlike 4.0
 * International; see the header of `gizaSphinx.ts`. This file stays apart for that reason.
 *
 * [V]   = Vyse 1840, vol. II, appendix, Perring's tables of dimensions of 1837, as in `gizaLayout.ts`: pp. 124 to
 *         127, read in the text of the Internet Archive's scan in 2026-11. Feet and inches, kept here.
 * [LF]  = read by eye off Lehner 1991, Fig. 1.5, the map of the plateau on a 100 m grid, and therefore also [EST].
 *         The map draws the three as squares in a row. Their middles were read against the grid lines and against
 *         the middle of the Third Pyramid on the same map, which lies within 2 m of where Petrie's survey puts it.
 *         The reading is good to about 5 m; the place is given out as good to about 10 m.
 * [R]   = Reisner 1931, Mycerinus, p. 62, as recorded in `gizaLayout.ts`: III-b "stands 10.15 m west of III-a".
 *         Not read again; only the check compares it.
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * [EST] in the solids: each is a true square with cardinal sides; the eastern one's faces run straight from the base
 * to the top as they stood, where the real ones are broken; and the two stepped ones narrow by the same amount at
 * each step, from the printed base to the printed top, because [V] gives the height of each step and not its width.
 *
 * Disagreements, kept and not settled:
 * - The map draws all three about 34 m square. [V] gives the eastern one a base of 138 ft as it stood (42.1 m) and
 *   145 ft 9 in at first (44.4 m), and the other two 102 ft 6 in (31.2 m). [V]'s are drawn.
 * - With [V]'s bases the eastern and middle ones as placed stand about 13 m apart, against [R]'s 10.15 m: inside
 *   what a reading off a map at that scale can give.
 */

import type { ModelSource, PlanPoint } from "./enclosureModel";
import type { LandmarkPlace } from "./landmarks";

const FOOT_M = 0.3048;
type FeetAndInches = readonly [feetCount: number, inchCount: number];
const feet = ([feetCount, inchCount]: FeetAndInches) => (feetCount + inchCount / 12) * FOOT_M;

export type SouthernQueenFigures = {
  id: string;
  /** [LF] [EST] Its middle from the middle of the Third Pyramid, on true axes. */
  fromMenkaure: { southM: number; eastM: number };
  /** [V] The side of the base and of the top as they stood in 1837. */
  baseFt: FeetAndInches;
  topFt: FeetAndInches;
  /** [V] The height of each stage as it stood in 1837, the lowest first: one for a pyramid, four for a stepped one. */
  stageHeightsFt: readonly FeetAndInches[];
};

/** [V] pp. 124 and 126 to 127: the four steps of the Fourth and of the Sixth, the same figures for both, "Total height" 69 ft 6 in. */
const FOUR_STEPS_FT: readonly FeetAndInches[] = [[17, 3], [19, 6], [19, 6], [13, 3]];

/** [V] p. 125, the Fifth: "Former square of base" 145 ft 9 in, "Former perpendicular height" 93 ft 3 in, "Angle 52° 15′". Quoted by its card, not drawn. */
export const EASTERN_QUEEN_FORMER_FT = { base: [145, 9], height: [93, 3] } as const;

export const GIZA_SOUTHERN_QUEENS: readonly SouthernQueenFigures[] = [
  // [V] p. 125, the Fifth, "the eastern south of the Third": "Present square of base" 138 ft 0 in, "Present perpendicular height" 83 ft 4 in, "Square of the summit, about" 14 ft.
  { id: "menkaure-queen-a", fromMenkaure: { southM: 97, eastM: 4 }, baseFt: [138, 0], topFt: [14, 0], stageHeightsFt: [[83, 4]] },
  // [V] p. 124, the Fourth, "the central south of the Third": "Square of base" 102 ft 6 in, "Square of the summit, about" 23 ft 4 in.
  { id: "menkaure-queen-b", fromMenkaure: { southM: 97, eastM: -46 }, baseFt: [102, 6], topFt: [23, 4], stageHeightsFt: FOUR_STEPS_FT },
  // [V] pp. 126 to 127, the Sixth, "the western south of the Third": the same base, steps and summit.
  { id: "menkaure-queen-c", fromMenkaure: { southM: 97, eastM: -91 }, baseFt: [102, 6], topFt: [23, 4], stageHeightsFt: FOUR_STEPS_FT },
];

/** [R] The clear distance between the eastern and the middle one. */
export const REISNER_GAP_A_TO_B_M = 10.15;

/** One stage of a small pyramid: a square solid between two heights above its base, as wide at each as given. */
export type QueenStage = { bottomM: number; topM: number; bottomSideM: number; topSideM: number };

export type PlacedSouthernQueen = { id: string; centre: PlanPoint; baseM: number; heightM: number; stages: readonly QueenStage[] };

/**
 * The stages of one small pyramid. A single stage is a pyramid cut off at its top. [EST] Several are steps with
 * upright sides, each narrower than the one below by the same amount, the highest as wide as the printed top.
 */
export function queenStages({ baseFt, topFt, stageHeightsFt }: SouthernQueenFigures): QueenStage[] {
  const [baseM, topM] = [feet(baseFt), feet(topFt)];
  if (stageHeightsFt.length === 1) return [{ bottomM: 0, topM: feet(stageHeightsFt[0]), bottomSideM: baseM, topSideM: topM }];
  const narrowingM = (baseM - topM) / (stageHeightsFt.length - 1);
  let floorM = 0;
  return stageHeightsFt.map((height, step) => {
    const stage = { bottomM: floorM, topM: floorM + feet(height), bottomSideM: baseM - step * narrowingM, topSideM: baseM - step * narrowingM };
    floorM = stage.topM;
    return stage;
  });
}

/** The three in walk metres, placed from the centre of the Third Pyramid as it stands in the walk. */
export function placeSouthernQueens(menkaureCentre: PlanPoint): PlacedSouthernQueen[] {
  return GIZA_SOUTHERN_QUEENS.map((figures) => {
    const stages = queenStages(figures);
    const centre: PlanPoint = [menkaureCentre[0] + figures.fromMenkaure.eastM, menkaureCentre[1] + figures.fromMenkaure.southM];
    return { id: figures.id, centre, baseM: feet(figures.baseFt), heightM: stages[stages.length - 1].topM, stages };
  });
}

const LOOK_HEIGHT_M = 1.6;
/** [EST] The card shows this far beyond the base, and to a flyer this far above the top; the gold ring floats this far over the top. */
const CARD_BEYOND_BASE_M = 12;
const CARD_ABOVE_TOP_M = 40;
const MARKER_ABOVE_TOP_M = 8;

/** Where each card shows, on a ground of y = 0. The walk raises it by the ground at the pyramid's middle. */
export function southernQueenLandmarkPlaces(queens: readonly PlacedSouthernQueen[]): Record<string, LandmarkPlace> {
  return Object.fromEntries(
    queens.map(({ id, centre: [east, south], baseM, heightM }) => [
      id,
      { positionM: [east, LOOK_HEIGHT_M, south], markerM: [east, heightM + MARKER_ABOVE_TOP_M, south], rangeM: baseM / 2 + CARD_BEYOND_BASE_M, surrounds: true, reachHeightM: heightM + CARD_ABOVE_TOP_M },
    ]),
  );
}

export const GIZA_SOUTHERN_QUEENS_SOURCES = {
  vyseSmallPyramids: {
    label: "Vyse 1840, Operations carried on at the Pyramids of Gizeh in 1837, vol. II, appendix, Perring's tables of dimensions of the Fourth, Fifth and Sixth Pyramids, pp. 124 to 127",
    url: "https://archive.org/details/operationscarrie02howa/page/n175",
  },
} as const satisfies Record<string, ModelSource>;
