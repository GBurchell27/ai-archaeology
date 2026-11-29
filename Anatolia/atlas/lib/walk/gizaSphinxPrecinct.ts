/**
 * What stands in front of and beside the Sphinx, as plain outlines on the ground: the Sphinx Temple, the valley temple
 * of the Second Pyramid (Petrie's Granite Temple) and the causeway that climbs from it toward that pyramid. Figures and
 * plan maths only: `components/walk/GizaSurroundings.tsx` draws them, flat, like the trenches of `gizaBoatPits.ts`.
 *
 * They are in the standing model and not in a hypothesis layer (docs/philosophy.md, principles 3 and 9): each is an
 * excavated building or a rock-cut foundation that a visitor can see. No wall, pillar, room or roof is drawn, and no
 * height: the sources read give a height only for the valley temple as Petrie thought it was built.
 *
 * SHARE-ALIKE SOURCE. The places here, and the sizes of the two temples, are read off drawings in a work under
 * Creative Commons Attribution-ShareAlike 4.0 International; see the header of `gizaSphinx.ts`, which also explains
 * the survey grid those drawings carry and how it is tied to the Great Pyramid. This file stays apart for that reason.
 *
 * [L]   = Lehner 1991, text volume, as in `gizaSphinx.ts`. p. 25: "Together the two temples occupy an area of 45 X
 *         120 m". p. 22: the causeway foundation "enters the northwest corner of the Valley Temple". p. 100: the
 *         centre axis of the Sphinx Temple "does not align with the Sphinx, but is 7.35 south of this alignment"
 *         (after Ricke 1970). p. 155: the south side of the Sphinx's hollow, which is the last 100 m of the causeway
 *         foundation, lies at 13°41′ to the east-west line of the Sphinx, "the angle, south of east, of the Khafre
 *         Pyramid causeway"; p. 178 says the same. p. 147: on the side toward the Sphinx the west walls of the Sphinx
 *         Temple "are cut out of the natural rock for a height of 2.62 m".
 * [LF]  = read by eye off Lehner's Fig. 4.1 against its 10 m grid, and therefore also [EST]. Each wall was read at
 *         two or more places, to about half a metre.
 * [NR]  = Nell & Ruggles 2013, The orientations of the Giza pyramids and associated structures, arXiv:1302.5622, as
 *         in `gizaQueensPyramids.ts`, read again in 2026-11. §3.4: eight points on the northern edge of the causeway
 *         give "azimuth 103° 26′/283° 26′", their best estimate, and four on the poorer southern edge 103°33′; "the
 *         entire length of the causeway (495m)"; "a mean width of 8.29m over the section surveyed". The east wall of
 *         the Sphinx Temple lies 0°01′ from true north and its south wall 4°33′ from true east.
 * [P]   = Petrie 1883, The Pyramids and Temples of Gizeh, as in `gizaLayout.ts`, read in the text of the Internet
 *         Archive's scan in 2026-11. §95, p. 128 (leaf n166): the causeway "was a grand work, about 15 feet wide and
 *         over quarter of a mile long". §98, p. 133 (leaf n171): the Granite Temple "appears to have been a mass of
 *         masonry ... measuring about 140 feet in each direction, and 40 feet high". His plate of the survey says of
 *         this temple and the Sphinx that they "are approximate", so nothing is placed from it.
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * [EST] for both temples: each is drawn as a rectangle with square corners. The plan is not square: the south wall of
 * the Sphinx Temple and the north wall of the valley temple, which face each other across a passage, are skewed about
 * 4° ([L] p. 178; [NR] 4°33′), so each temple is some 3 m wider at its east front than at its back. The mean width is
 * drawn. The outline of the valley temple is the temple proper; Fig. 4.1 draws a further enclosure about 10 m wide
 * along its south side and a terrace with two ramps before its front, and neither is drawn.
 *
 * [EST] for the causeway: its middle line is taken to meet the west wall of the valley temple where Fig. 4.1 draws
 * it, and to run straight from there for the whole 495 m at [NR]'s azimuth. No source read says between which two
 * points the 495 m is measured, nor fixes the upper end, so the upper end drawn may be 15 m out. It ends short of the
 * Second Pyramid, where the upper temple stood: that temple is not drawn, because no source read gives its size.
 *
 * Disagreements, kept and not settled:
 * - The causeway's direction. [NR] measured 13°26′ and 13°33′ from due east; [L] prints 13°41′; and on [L]'s own
 *   Fig. 4.1 the causeway lies about 11.8° from the grid ([LF]). [NR]'s northern edge is drawn. Over 495 m the three
 *   differ by up to 14 m at the upper end.
 * - The causeway's width. [NR] 8.29 m, drawn; [P] "about 15 feet", 4.6 m, which may be the paved way and not the
 *   foundation. Fig. 4.1 draws the foundation about 9 m wide ([LF]).
 * - The valley temple. [P] "about 140 feet in each direction", 42.7 m; Fig. 4.1 gives about 45.1 m by 47.1 m ([LF]).
 * - The Sphinx Temple's axis. Fig. 4.1 puts it 6.5 m south of the Sphinx's ([LF]); [L] p. 100 prints 7.35.
 * - [L] p. 25 gives the two temples together as 45 by 120 m. On Fig. 4.1 they span 102 m from north to south, or 112 m
 *   with the enclosure south of the valley temple ([LF]).
 */

import type { ModelSource, PlanPoint } from "./enclosureModel";
import type { GroundStrip } from "./gizaBoatPits";
import { PETRIE_ONLINE } from "./gizaLayout";
import { fromSphinxGrid, inWalkFromKhufu, type SphinxGridPoint } from "./gizaSphinx";

const DEGREE = Math.PI / 180;
const FOOT_M = 0.3048;

export const SPHINX_TEMPLE_ID = "sphinx-temple";
export const KHAFRE_VALLEY_TEMPLE_ID = "khafre-valley-temple";
export const KHAFRE_CAUSEWAY_ID = "khafre-causeway";

/** A temple's four walls on the ARCE grid: a southing for the north and south walls, a westing for the west and east. */
type TempleWalls = { id: string; north: number; south: number; west: number; east: number };

/** [LF] [EST] The walls as read on Fig. 4.1. A skewed wall is given at the middle of its length. */
export const SPHINX_PRECINCT_TEMPLES: readonly TempleWalls[] = [
  // North wall 2975.0. South wall 3023.5 at the back and 3026.8 at the front. West wall 494.4, east front 449.7.
  { id: SPHINX_TEMPLE_ID, north: 2975, south: (3023.5 + 3026.8) / 2, west: 494.4, east: 449.7 },
  // North wall 3028.6 at the back and 3031.2 at the front. South wall 3077.1. West wall 494.5, east front 449.4.
  { id: KHAFRE_VALLEY_TEMPLE_ID, north: (3028.6 + 3031.2) / 2, south: 3077.1, west: 494.5, east: 449.4 },
];

/** [LF] [EST] Where the middle line of the causeway meets the west wall of the valley temple on Fig. 4.1. */
const CAUSEWAY_LOWER_END: SphinxGridPoint = { southing: 3037.5, westing: 494.5 };

/** [NR] The causeway: its length, its mean width, and the way it climbs, in degrees north of due west. */
export const KHAFRE_CAUSEWAY_FIGURES = { lengthM: 495, widthM: 8.29, northOfWestDeg: 13 + 26 / 60 } as const;

/** Published figures the check compares the outlines with, and the cards quote. */
export const SPHINX_PRECINCT_PUBLISHED = {
  /** [L] p. 25: the two temples together, from east to west and from north to south. */
  templesTogetherM: { eastToWest: 45, northToSouth: 120 },
  /** [L] p. 100: the Sphinx Temple's axis lies this far south of the Sphinx's. */
  templeAxisSouthOfSphinxM: 7.35,
  /** [P] §98: the valley temple "about 140 feet in each direction, and 40 feet high". */
  valleyTempleSideM: 140 * FOOT_M,
  valleyTempleHeightM: 40 * FOOT_M,
  /** [P] §95: "about 15 feet wide and over quarter of a mile long". */
  causewayPetrieWidthM: 15 * FOOT_M,
  causewayOverM: 1320 * FOOT_M,
  /** [L] pp. 155 and 178, and [NR]'s southern edge: other printed directions for the causeway, in degrees from due east. */
  causewayOtherDirectionsDeg: { lehner: 13 + 41 / 60, nellRugglesSouthEdge: 13 + 33 / 60 },
} as const;

/** A flat shape of the precinct in walk metres, and what it stands for, which decides how it is drawn. */
export type PrecinctOutline = { strip: GroundStrip; kind: "temple" | "causeway" };

/** A temple as a strip from the middle of its north wall to the middle of its south wall, as wide as it is deep. */
function templeStrip(khufuCentre: PlanPoint, { id, north, south, west, east }: TempleWalls): GroundStrip {
  const westing = (west + east) / 2;
  const end = (southing: number) => inWalkFromKhufu(khufuCentre, fromSphinxGrid({ southing, westing }));
  return { id, axis: [end(north), end(south)], endWidthsM: [west - east, west - east] };
}

/** The causeway as a strip from the valley temple's west wall up toward the Second Pyramid. */
function causewayStrip(khufuCentre: PlanPoint): GroundStrip {
  const { lengthM, widthM, northOfWestDeg } = KHAFRE_CAUSEWAY_FIGURES;
  const [east, south] = inWalkFromKhufu(khufuCentre, fromSphinxGrid(CAUSEWAY_LOWER_END));
  const upperEnd: PlanPoint = [east - lengthM * Math.cos(northOfWestDeg * DEGREE), south - lengthM * Math.sin(northOfWestDeg * DEGREE)];
  return { id: KHAFRE_CAUSEWAY_ID, axis: [[east, south], upperEnd], endWidthsM: [widthM, widthM] };
}

/** The two temples and the causeway, placed from the centre of the Great Pyramid as it stands in the walk. */
export function placeSphinxPrecinct(khufuCentre: PlanPoint): PrecinctOutline[] {
  return [
    ...SPHINX_PRECINCT_TEMPLES.map((walls) => ({ strip: templeStrip(khufuCentre, walls), kind: "temple" as const })),
    { strip: causewayStrip(khufuCentre), kind: "causeway" },
  ];
}

/** [EST] The causeway's card shows within this distance of its middle: it is long, and a longer reach would reach the Sphinx. */
export const CAUSEWAY_CARD_REACH_M = 60;

const PETRIE = "Petrie 1883, The Pyramids and Temples of Gizeh";

export const GIZA_PRECINCT_SOURCES = {
  nellRuggles: { label: "Nell & Ruggles 2013, The orientations of the Giza pyramids and associated structures, arXiv:1302.5622, §3.4 and tables 4a and 4b", url: "https://arxiv.org/abs/1302.5622" },
  petrieGraniteTemple: { label: `${PETRIE}, chapter 14, §95 to §98, the Granite Temple and its causeway, pp. 128 to 133`, url: `${PETRIE_ONLINE}/n166` },
} as const satisfies Record<string, ModelSource>;
