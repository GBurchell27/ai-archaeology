/**
 * The passages and chambers inside the Second Pyramid (Khafre's), from Petrie's measurements of 1880 to 1882 and
 * Perring's of 1837. A diagram from published figures, not a survey.
 *
 * [P]   = Petrie 1883, chapter 9, "The inside of the Second Pyramid", §73 to §78, pp. 104 to 108, in the scan
 *         `gizaLayout.ts` names (a page of the book is leaf `n` + 38). Inches, kept. Petrie measured the rooms and
 *         the plane of the passage; he printed no level, slope or length of a passage.
 * [V]   = Vyse 1840, vol. II, appendix, Perring's table of the Second Pyramid, pp. 117 to 119 (leaves n168 to n170 of
 *         the scan `gizaLayout.ts` names). Feet and inches, kept. Every slope and passage length is his.
 * [R]   = reckoned for this model from printed figures, by the geometry stated beside it. Not itself printed.
 * [EST] = estimated for this model. Not a published figure. Each void that has one says so in `estimated`.
 *
 * Neither source prints the level of any floor inside this pyramid, nor how far north or south anything lies but for
 * one figure of Perring's. So every level and every place from north to south here is [R]:
 * - Levels. [V] p. 117: the bottom of the upper entrance passage is 37 ft 8 in above the base, at 25°55′. p. 118: it
 *   is 104 ft 10 in "from first covering-stone to horizontal passage". Taking both from one point, the horizontal
 *   passage is 37 ft 8 in less 104 ft 10 in × sin 25°55′, about 8 ft 2 in (2.49 m), below the base. The great chamber
 *   is drawn with its floor at that level, which no source states. The lower passages are chained on from there by
 *   Perring's 21°40′, 22°15′ and 20°50′.
 * - North and south. [V] p. 118: "Centre of pyramid south of chamber", 3 ft 10 in. It does not say from which wall.
 *   The south wall is taken, as his "Centre of pyramid west of chamber" is from the west wall, which [P] §73 bears
 *   out ("the chamber lies altogether E. of the Pyramid centre"). The passages are chained north from the chamber's
 *   north wall by the seven lengths of [V] p. 118, which add up to 188 ft 10½ in.
 * - East and west. [P] §73, p. 104: the axis of the passage is 490.3 inches east of the middle of the north face, and
 *   the chamber lies east of the centre "by about 47 inches". Both are drawn. [V] differs: 43 ft 10 in (526 inches)
 *   for the passage, p. 117, and 8 ft (96 inches) for the chamber, p. 118. Petrie fixed his by triangulation.
 *
 * Two misfits come out of the reckoning, and the check script works both out. The upper passage, drawn Perring's
 * length from the foot of its slope, ends 5.7 m inside the face of the core as this model draws it: he says the
 * passage "has lost much of its original length", and the model's core face is itself an estimate. And the lower
 * entrance passage comes out 8.8 m north of the base, inside the 36 ft of pavement [V] p. 119 gives, but 1.8 m below
 * the base level, where [P] §77 to §78, p. 108 says it would come out on the pavement: the three slopes chained together
 * carry an error of that size, or the pavement there lies lower than the base, and no figure read settles which.
 *
 * Simplifications: every void is one cross-section carried straight from end to end with upright ends. Left out,
 * because a void here cannot be upright or bent, or because no figure read places it or gives its height: the two
 * portcullises, Caviglia's forced descent and passage, the "depth from floor to lower inclined passage" of 4 ft 4 in
 * that [V] p. 118 lists among them (what it is measured to is not clear, and the lower passage is drawn leaving the
 * floor), the recess opposite the lower chamber's entrance, and the coffer. The rock is drawn from the base down; how
 * high it rises inside the masonry is not drawn.
 */

import type { ModelSource } from "./enclosureModel";
import { GIZA_PYRAMIDS, PETRIE_ONLINE } from "./gizaLayout";
import { boxProfile, gabledProfile, type InteriorPoint, type InteriorVoid, type PyramidInterior } from "./pyramidInterior";
import { casingSideAtM } from "./pyramidModel";

const INCH_M = 0.0254;
const DEGREE = Math.PI / 180;
const inches = (count: number) => count * INCH_M;
const feet = (feetCount: number, inchCount = 0) => inches(feetCount * 12 + inchCount);
const sin = (deg: number) => Math.sin(deg * DEGREE);
const cos = (deg: number) => Math.cos(deg * DEGREE);
const mean = (...figures: number[]) => figures.reduce((sum, figure) => sum + figure, 0) / figures.length;
/** A sloping passage is measured square to its floor; a void's height here is upright. */
const upright = (squareM: number, slopeDeg: number) => squareM / cos(slopeDeg);

/** [V] the angles the check script compares the drawn floors with, in degrees. Petrie prints none for this pyramid. */
export const KHAFRE_PASSAGE_ANGLES_DEG = {
  /** p. 117: the upper entrance passage, 25°55′. */
  upper: 25 + 55 / 60,
  /** p. 118: the lower inclined passage, 21°40′. */
  lowerInclined: 21 + 40 / 60,
  /** p. 119: the lower entrance passage, from the portcullis to its mouth, 22°15′. */
  lowerEntrance: 22 + 15 / 60,
  /** p. 119: the inclined entrance to the lower chamber, 20°50′. */
  toLowerChamber: 20 + 50 / 60,
} as const;

/** [V] the printed lengths and heights everything is reckoned from, in metres. The check script compares the drawn runs with them. */
export const KHAFRE_PUBLISHED_M = {
  /** p. 117: height of the bottom of the upper entrance passage above the base, 37 ft 8 in. */
  upperMouthAboveBase: feet(37, 8),
  /** p. 118: from the first covering-stone to the horizontal passage, 104 ft 10 in. */
  upperOnSlope: feet(104, 10),
  /** p. 118: horizontal passage to the portcullis 3 ft 3½ in, the portcullis 1 ft 3½ in, on to the end of the granite 3 ft 5½ in. */
  graniteLevel: feet(3, 3.5) + feet(1, 3.5) + feet(3, 5.5),
  /** p. 118: end of granite to first descent 14 ft 2 in, on to the second 8 ft 7 in, on to the lower inclined passage 29 ft 9 in. */
  graniteToLowerPassage: feet(14, 2) + feet(8, 7) + feet(29, 9),
  /** p. 118: from the lower inclined passage to Belzoni's Chamber, 128 ft 4 in. */
  lowerPassageToChamber: feet(128, 4),
  /** p. 118: "Centre of pyramid south of chamber", 3 ft 10 in. */
  centreSouthOfChamber: feet(3, 10),
  /** p. 118: the lower inclined passage, "length to horizontal passage", 96 ft 4 in. */
  lowerInclinedOnSlope: feet(96, 4),
  /** p. 119: the lower horizontal passage, 23 ft 11 in to the inclined entrance of the lower chamber, 26 ft 5 in on to the portcullis, which is 1 ft 1 in thick. */
  lowerLevelToChamberEntrance: feet(23, 11),
  lowerLevel: feet(23, 11) + feet(26, 5) + feet(1, 1),
  /** p. 119: from the portcullis to the mouth of the lower entrance on the exterior, 100 ft. */
  lowerEntranceOnSlope: feet(100),
  /** p. 119: the inclined entrance to the lower chamber, 22 ft. */
  toLowerChamberOnSlope: feet(22),
  /** p. 119: the pavement is 36 ft wide from the base in the centre of the northern front. */
  pavementWidth: feet(36),
} as const;

/** [P] §73, p. 104: the axis of the passage is 490.3 inches east of the middle of the north face, about 12.45 m. [V] p. 117 has 43 ft 10 in. */
export const KHAFRE_PASSAGE_PLANE_EAST_M = inches(490.3);

/**
 * The great chamber, which Perring calls Belzoni's. [P] §74 to §75, p. 105: 557.9 and 557.4 long (north and south sides),
 * 195.8 and 195.9 broad, the walls 206.4 high. §75, p. 106: the gable ends 244.4 high. [V] p. 118 has 46 ft 2 in by
 * 16 ft 2 in. West wall 47 inches east of the centre, [P] §73. [R] the south wall and the floor: see the header.
 */
const CHAMBER = { westWallM: inches(47), eastWestM: inches(mean(557.9, 557.4)), northSouthM: inches(mean(195.8, 195.9)), wallM: inches(206.4), ridgeM: inches(244.4), southWallSouthM: -KHAFRE_PUBLISHED_M.centreSouthOfChamber };
const CHAMBER_NORTH_WALL_SOUTH_M = CHAMBER.southWallSouthM - CHAMBER.northSouthM;

/** [R] The level of the horizontal passage, about 2.49 m below the base. */
const UPPER_FLOOR_M = KHAFRE_PUBLISHED_M.upperMouthAboveBase - KHAFRE_PUBLISHED_M.upperOnSlope * sin(KHAFRE_PASSAGE_ANGLES_DEG.upper);

/** A point on the passage plane: metres above the base and south of the centre (north is negative). */
const onPlane = (upM: number, southM: number): InteriorPoint => [KHAFRE_PASSAGE_PLANE_EAST_M, upM, southM];

/** [R] The chain north from the chamber's north wall, as metres south of the centre, with the level of each lower floor. */
const CHAIN = (() => {
  const lowerPassageTop = CHAMBER_NORTH_WALL_SOUTH_M - KHAFRE_PUBLISHED_M.lowerPassageToChamber;
  const granitesEnd = lowerPassageTop - KHAFRE_PUBLISHED_M.graniteToLowerPassage;
  const upperFoot = granitesEnd - KHAFRE_PUBLISHED_M.graniteLevel;
  const upperTop = upperFoot - KHAFRE_PUBLISHED_M.upperOnSlope * cos(KHAFRE_PASSAGE_ANGLES_DEG.upper);
  const lowerFoot = lowerPassageTop - KHAFRE_PUBLISHED_M.lowerInclinedOnSlope * cos(KHAFRE_PASSAGE_ANGLES_DEG.lowerInclined);
  const lowerFloor = UPPER_FLOOR_M - KHAFRE_PUBLISHED_M.lowerInclinedOnSlope * sin(KHAFRE_PASSAGE_ANGLES_DEG.lowerInclined);
  const portcullis = lowerFoot - KHAFRE_PUBLISHED_M.lowerLevel;
  const lowerMouth = portcullis - KHAFRE_PUBLISHED_M.lowerEntranceOnSlope * cos(KHAFRE_PASSAGE_ANGLES_DEG.lowerEntrance);
  const lowerMouthLevel = lowerFloor + KHAFRE_PUBLISHED_M.lowerEntranceOnSlope * sin(KHAFRE_PASSAGE_ANGLES_DEG.lowerEntrance);
  return { lowerPassageTop, granitesEnd, upperFoot, upperTop, lowerFoot, lowerFloor, portcullis, lowerMouth, lowerMouthLevel };
})();

const RECKONED = "Neither its level nor its place from north to south is printed: both are reckoned from Perring's 37 ft 8 in, his angles and lengths, and his 3 ft 10 in from the centre to the great chamber.";

/** Where the upper passage's floor, carried on up its own slope, meets the casing line: [north of the top drawn, above it]. */
function carriedToCasing(): { northM: number; upM: number } {
  const khafre = GIZA_PYRAMIDS.find((pyramid) => pyramid.id === "khafre")!;
  const rise = Math.tan(KHAFRE_PASSAGE_ANGLES_DEG.upper * DEGREE);
  // The casing's half side draws in by this much for each metre of height.
  const drawsIn = khafre.casingBaseM / 2 / khafre.originalHeightM;
  const northM = (casingSideAtM(khafre, KHAFRE_PUBLISHED_M.upperMouthAboveBase) / 2 + CHAIN.upperTop) / (1 + drawsIn * rise);
  return { northM, upM: northM * rise };
}

function upperVoids(): InteriorVoid[] {
  const angle = KHAFRE_PASSAGE_ANGLES_DEG.upper;
  // [P] §73, p. 104: mean height 47.29 ± .03 and width 41.29 ± .05, "entirely of rough dressed granite". [V] p. 118: 3 ft 11 in by 3 ft 5½ in.
  const sloping = boxProfile(inches(41.29), upright(inches(47.29), angle));
  const top = onPlane(KHAFRE_PUBLISHED_M.upperMouthAboveBase, CHAIN.upperTop);
  const outer = carriedToCasing();
  return [
    {
      id: "khafre-upper-passage-lost",
      name: "Upper entrance passage, the part that is lost",
      from: onPlane(top[1] + outer.upM, CHAIN.upperTop - outer.northM),
      to: top,
      profile: sloping,
      stone: "granite",
      estimated: "[EST] Not a measured stretch. Perring's length, drawn from the reckoned foot of the slope, ends 5.7 m inside the face of the core as this model draws it; he says the passage has lost much of its length, and prints no figure for what is lost. The passage is carried on at his angle to the casing line, which is gone.",
    },
    { id: "khafre-upper-passage", name: "Upper entrance passage", from: top, to: onPlane(UPPER_FLOOR_M, CHAIN.upperFoot), profile: sloping, stone: "granite", estimated: RECKONED },
    {
      id: "khafre-horizontal-passage-granite",
      name: "Horizontal passage, lined with granite",
      // [V] p. 118: 3 ft 5½ in broad, 3 ft 11 in high. [P] §74 to §75, p. 105: 41.38 wide at the portcullis.
      from: onPlane(UPPER_FLOOR_M, CHAIN.upperFoot),
      to: onPlane(UPPER_FLOOR_M, CHAIN.granitesEnd),
      profile: boxProfile(inches(41.38), feet(3, 11)),
      stone: "granite",
      estimated: `${RECKONED} The portcullis and its grooves are not drawn.`,
    },
    {
      id: "khafre-horizontal-passage",
      name: "Horizontal passage",
      // [P] §74 to §75, p. 105: beyond the granite, mean height 71.06 ± .13 and width 41.59 ± .04. [V] p. 118: 5 ft 10 in by 3 ft 5½ in.
      from: onPlane(UPPER_FLOOR_M, CHAIN.granitesEnd),
      to: onPlane(UPPER_FLOOR_M, CHAMBER_NORTH_WALL_SOUTH_M),
      profile: boxProfile(inches(41.59), inches(71.06)),
      stone: "rock",
      estimated: `${RECKONED} It is drawn level and whole: Caviglia's forced cuttings in its floor are not drawn.`,
    },
  ];
}

const greatChamber: InteriorVoid = {
  id: "khafre-great-chamber",
  name: "Great chamber (Belzoni's Chamber)",
  from: [CHAMBER.westWallM + CHAMBER.eastWestM, UPPER_FLOOR_M, CHAMBER.southWallSouthM - CHAMBER.northSouthM / 2],
  to: [CHAMBER.westWallM, UPPER_FLOOR_M, CHAMBER.southWallSouthM - CHAMBER.northSouthM / 2],
  profile: gabledProfile(CHAMBER.northSouthM, CHAMBER.wallM, CHAMBER.ridgeM),
  stone: "rock",
  estimated:
    "No source read prints its floor level: it is drawn at the reckoned level of the passage, about 2.5 m below the base. Its place from north to south rests on Perring's 3 ft 10 in, read as from its south wall. " +
    "Its west wall is put at Petrie's 47 inches east of the centre, where his own figure for the doorway would make it 57 and Perring has 96. One tone is drawn: the chamber is cut in the rock and roofed with limestone beams.",
};

function lowerVoids(): InteriorVoid[] {
  const { lowerInclined, lowerEntrance, toLowerChamber } = KHAFRE_PASSAGE_ANGLES_DEG;
  // [V] pp. 118 to 119: each lower passage 3 ft 5½ in broad; the sloping ones 3 ft 11 in high, the level one 5 ft 11 in. [P] §77 to §78, p. 108: 41.2 and 41.6 wide.
  const width = feet(3, 5.5);
  const entranceSouth = CHAIN.lowerFoot - KHAFRE_PUBLISHED_M.lowerLevelToChamberEntrance;
  const doorEast = KHAFRE_PASSAGE_PLANE_EAST_M - width / 2;
  const run = KHAFRE_PUBLISHED_M.toLowerChamberOnSlope;
  const chamberFloor = CHAIN.lowerFloor - run * sin(toLowerChamber);
  const chamberEastWall = doorEast - run * cos(toLowerChamber);
  const LOWER = "Its level is reckoned, not printed: Perring's slopes and lengths chained down from the reckoned level of the horizontal passage.";
  return [
    {
      id: "khafre-lower-inclined-passage",
      name: "Lower inclined passage",
      from: onPlane(UPPER_FLOOR_M, CHAIN.lowerPassageTop),
      to: onPlane(CHAIN.lowerFloor, CHAIN.lowerFoot),
      profile: boxProfile(width, upright(feet(3, 11), lowerInclined)),
      stone: "rock",
      estimated: `${LOWER} It is drawn leaving the floor of the horizontal passage; Perring lists a depth of 4 ft 4 in "from floor to lower inclined passage" that is not drawn.`,
    },
    { id: "khafre-lower-horizontal-passage", name: "Lower horizontal passage", from: onPlane(CHAIN.lowerFloor, CHAIN.lowerFoot), to: onPlane(CHAIN.lowerFloor, CHAIN.portcullis), profile: boxProfile(width, feet(5, 11)), stone: "rock", estimated: LOWER },
    {
      id: "khafre-lower-entrance-passage",
      name: "Lower entrance passage",
      from: onPlane(CHAIN.lowerFloor, CHAIN.portcullis),
      to: onPlane(CHAIN.lowerMouthLevel, CHAIN.lowerMouth),
      profile: boxProfile(width, upright(feet(3, 11), lowerEntrance)),
      stone: "rock",
      estimated: `${LOWER} By that reckoning its mouth is 8.8 m north of the base and 1.8 m below it, where Petrie says it would come out on the pavement: a misfit of the chain that no figure read settles. It was blocked when he saw it.`,
    },
    {
      id: "khafre-lower-chamber-entrance",
      name: "Inclined entrance to the lower chamber",
      // [V] p. 119: 22 ft long, 3 ft 5 in broad, 3 ft 8 in high. [P] §77 to §78, p. 108: the chamber is on the west side.
      from: [doorEast, CHAIN.lowerFloor, entranceSouth],
      to: [chamberEastWall, chamberFloor, entranceSouth],
      profile: boxProfile(feet(3, 5), upright(feet(3, 8), toLowerChamber)),
      stone: "rock",
      estimated: `${LOWER} Perring's 23 ft 11 in along the passage is taken to its middle.`,
    },
    {
      id: "khafre-lower-chamber",
      name: "Lower chamber",
      // [P] §77 to §78, p. 108: 411.9 and 411.2 long, 123.1 and 123.6 broad, its door in the middle of the east side.
      // [V] p. 119: 6 ft high at the sides and 8 ft 5 in in the centre.
      from: [chamberEastWall, chamberFloor, entranceSouth],
      to: [chamberEastWall - inches(mean(411.9, 411.2)), chamberFloor, entranceSouth],
      profile: gabledProfile(inches(mean(123.1, 123.6)), feet(6), feet(8, 5)),
      stone: "rock",
      estimated: `${LOWER} Its floor is drawn at the foot of its inclined entrance, about 15.7 m below the base, and its roof as a ridge from Perring's two heights.`,
    },
  ];
}

const CHAPTER = "Petrie 1883, The Pyramids and Temples of Gizeh, chapter 9";

export const KHAFRE_INTERIOR_SOURCES = {
  petrie: { label: `${CHAPTER}, §73 to §78, the inside of the Second Pyramid, pp. 104 to 108`, url: `${PETRIE_ONLINE}/n142` },
  perring: {
    label: "Vyse 1840, Operations carried on at the Pyramids of Gizeh in 1837, vol. II, appendix, Perring's table of the Second Pyramid, pp. 117 to 119",
    url: "https://archive.org/details/operationscarrie02howa/page/n169",
  },
} as const satisfies Record<string, ModelSource>;

/** The ids of the landmark cards inside the Second Pyramid (`gizaInteriorLandmarks.ts`), and the voids each describes. */
export const KHAFRE_INTERIOR_CARDS = {
  "khafre-great-chamber": ["khafre-great-chamber"],
  "khafre-lower-chamber": ["khafre-lower-chamber", "khafre-lower-chamber-entrance"],
} as const;

export const KHAFRE_INTERIOR: PyramidInterior = {
  pyramidId: "khafre",
  // A card's name floats beside the first of its voids in this list, so the lower chamber comes before its entrance.
  voids: [...upperVoids(), greatChamber, ...lowerVoids().reverse()],
  cutEastM: KHAFRE_PASSAGE_PLANE_EAST_M,
  cards: KHAFRE_INTERIOR_CARDS,
};

/** What the footer says of the inside of the Second Pyramid. */
export const KHAFRE_INTERIOR_NOTE =
  "Inside the second pyramid the rooms are sized from Petrie's measurements, and the passages run at the slopes and lengths Perring measured in 1837: the upper entrance passage, the horizontal passage, the great chamber, and the lower passages with the lower chamber. " +
  "No source read prints a floor level or a place from north to south for any of them: every level here is reckoned from Perring's height of the upper entrance, 37 ft 8 in, by his angles and lengths, and every place from his 3 ft 10 in between the centre and the great chamber. " +
  "The reckoning leaves the lower entrance 1.8 m below the base, where Petrie says it came out on the pavement, and the upper passage 5.7 m short of the core's face; the outer end drawn beyond that is this model's own. The lower chamber lies west of the cut and does not show in it.";
