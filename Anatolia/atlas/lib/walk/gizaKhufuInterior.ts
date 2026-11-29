/**
 * The passages and chambers inside the Great Pyramid, as Petrie measured them in 1880 to 1882, with Perring's figures
 * of 1837 where Petrie prints none. A diagram from published figures, not a survey.
 *
 * [P]   = Petrie 1883, chapter 7, "The inside of the Great Pyramid", in the scan `gizaLayout.ts` names (a page of the
 *         book is leaf `n` + 38). Each figure was read on the printed page in 2026-11; the section and page are given
 *         with it. His table of §64 (p. 95) lists each place three ways: "From N. Base" or north or south "From
 *         Centre", "E. from Centre", and "Above Pavement". His footnote on p. 55 says east of the centre means east of
 *         an upright plane through the centre, parallel to the mean of the pyramid's east and west sides: that is the
 *         frame used here, so the whole interior turns with the pyramid. Inches are kept; `inches` makes metres.
 * [V]   = Vyse 1840, vol. II, appendix, Perring's table of the Great Pyramid, pp. 111 to 112 (leaves n162 and n163 of
 *         the scan `gizaLayout.ts` names). Feet and inches, kept.
 * [EST] = estimated for this model. Not a published figure. Each void that has one says so in `estimated`.
 *
 * One figure of the table of §64 is not used: it prints the beginning of the ascending passage at 179.9 above the
 * pavement, where §39 (p. 65) reckons the same point as 172.9 + 679.7 = 852.6. 172.9 is drawn: it is the level the
 * entrance passage floor has reached there by Petrie's own angle.
 *
 * Simplifications: every void is one cross-section carried straight from end to end with upright ends. Left out,
 * because no source read gives both size and place, or because a void here cannot be upright or bent: the well shaft
 * and grotto, the side chamber and the pit of the subterranean chamber, the niche and the two channels of the Queen's
 * Chamber, the ramps, the great step and the sloping ends of the gallery, the granite leaf and wainscots of the
 * antechamber, the coffer, the forced passages (Mamun's hole, Vyse's shafts), the plug blocks, and the passage from
 * the top of the gallery to the lowest relieving chamber. The rock is drawn from the pavement down; how high it
 * rises inside the masonry is not drawn.
 */

import type { ModelSource } from "./enclosureModel";
import { PETRIE_ONLINE } from "./gizaLayout";
import { boxProfile, corbelledProfile, gabledProfile, type InteriorPoint, type InteriorVoid, type PyramidInterior } from "./pyramidInterior";

const INCH_M = 0.0254;
const DEGREE = Math.PI / 180;
const inches = (count: number) => count * INCH_M;
const feet = (feetCount: number, inchCount = 0) => inches(feetCount * 12 + inchCount);
const degrees = (whole: number, minutes = 0, seconds = 0) => whole + minutes / 60 + seconds / 3600;

/** A place from Petrie's table: inches east of the centre, above the pavement, and south of the centre (north is negative). */
const at = (eastIn: number, aboveIn: number, southIn: number): InteriorPoint => [inches(eastIn), inches(aboveIn), inches(southIn)];
const north = (northIn: number) => -northIn;

/** A sloping passage is measured square to its floor; a void's height here is upright. */
const upright = (squareIn: number, slopeDeg: number) => squareIn / Math.cos(slopeDeg * DEGREE);

/** [P] the angles the check script compares the drawn floors with. */
export const KHUFU_PASSAGE_ANGLES_DEG = {
  /** §36, p. 58: mean axis of the whole length of the entrance passage, 26°31′23″ ± 5″, going down. */
  descending: -degrees(26, 31, 23),
  /** §38, p. 61 and §39, p. 65: mean angle of the ascending passage, 26°2′30″. */
  ascending: degrees(26, 2, 30),
  /** §45, p. 71: the gallery's offsets are stated from a mean axis of 26°16′40″. */
  gallery: degrees(26, 16, 40),
} as const;

/** [P] §36, p. 58: the entrance passage is 21.1 + 20.5 inches wide and 23.2 + 24.1 high square to the floor, at 460 from the door. §38, p. 64 gives the ascending passage the same: 41.6 and 47.3. */
const SLOPING_PASSAGE_IN = { width: 41.6, squareHeight: 47.3 };
/** [V] p. 111: the passage to the King's Chamber is 3 ft 8 in high and 3 ft 5½ in broad. p. 112: the passage to the Queen's Chamber is as broad. Petrie prints neither. */
const LEVEL_PASSAGE_IN = { width: 41.5, height: 44 };

/**
 * [P] §64, p. 95, and §55, p. 83: the King's Chamber. North wall 330.6 ± 0.8 south of the centre and east wall
 * 305.1 ± 3.0 east of it; floor 1691.4 to 1693.7 above the pavement, drawn at the 1692.8 of §64; ceiling 1921.6 to
 * 1923.7, drawn at their mean. §52, p. 80: the mean lengths of its sides, 412.40 and 412.11 (north and south), 206.29
 * and 205.97 (east and west). The other two walls are drawn those lengths away, which puts them 536.7 south and
 * 107.2 west, inside the 537.0 ± 0.8 and 107.7 ± 3.0 Petrie prints.
 */
const KINGS_SIDES = { eastWest: (412.4 + 412.11) / 2, northSouth: (206.29 + 205.97) / 2 };
const KINGS = { northWall: 330.6, southWall: 330.6 + KINGS_SIDES.northSouth, eastWall: 305.1, westWall: 305.1 - KINGS_SIDES.eastWest, floor: 1692.8, ceiling: (1921.6 + 1923.7) / 2 };
const KINGS_MIDDLE_SOUTH = (KINGS.northWall + KINGS.southWall) / 2;

const passages: readonly InteriorVoid[] = [
  {
    id: "descending-passage",
    name: "Entrance passage",
    // [P] §35, p. 55, and §64: the first doorway on the casing, 668.2 above the pavement, 4010.0 north and 287.0 east of
    // the centre. §36, p. 59: the south end of its floor, -1181, 306 north, 286.4 east, 4140 down the slope.
    from: at(287.0, 668.2, north(4010.0)),
    to: at(286.4, -1181, north(306)),
    profile: boxProfile(inches(SLOPING_PASSAGE_IN.width), inches(upright(SLOPING_PASSAGE_IN.squareHeight, KHUFU_PASSAGE_ANGLES_DEG.descending))),
    stone: "limestone",
    estimated: "One tone is drawn all the way down: the passage is built of masonry above and cut in the rock below, and where one gives way to the other is not drawn. Its mouth is drawn on the casing line, which is gone.",
  },
  {
    id: "subterranean-north-passage",
    name: "Passage to the subterranean chamber",
    // [P] §37, p. 59: from the end of the entrance passage, 306 north, to the north door of the large chamber, 40
    // south and 286.3 east, where the roof is -1142 and the passage 35.5 to 36.0 high, so the floor is about -1178
    // (the level §64 prints). Widths 31.6 to 33.3 along it, drawn 32.5; heights 35.5 to 38.3, drawn 37.
    from: at(286.4, -1181, north(306)),
    to: at(286.3, -1178, 40),
    profile: boxProfile(inches(32.5), inches(37)),
    stone: "rock",
  },
  {
    id: "subterranean-south-passage",
    name: "Blind passage south of the subterranean chamber",
    // [P] §37, p. 59, and §64: from the south door of the large chamber, 366 south, 284.9 east, -1219, to its end,
    // 1012 south, 277.1 east, -1213. Widths 26.0 to 30.1, drawn 28; heights 26.0 to 31, drawn 29. "Very rough,
    // apparently merely a first drift-way" (p. 61).
    from: at(284.9, -1219, 366),
    to: at(277.1, -1213, 1012),
    profile: boxProfile(inches(28), inches(29)),
    stone: "rock",
  },
  {
    id: "ascending-passage",
    name: "Ascending passage",
    // [P] §39, p. 65: its floor begins on the entrance passage floor, 1517.8 from the north base (3016.3 north of the
    // centre), 172.9 above the pavement, and runs 1546.8 on the slope: 1389.5 level and 679.7 up, to 852.6 at 1626.8
    // north and 287 east. §64 has its beginning 286.6 east.
    from: at(286.6, 172.9, north(3016.3)),
    to: at(287, 852.6, north(1626.8)),
    profile: boxProfile(inches(SLOPING_PASSAGE_IN.width), inches(upright(SLOPING_PASSAGE_IN.squareHeight, KHUFU_PASSAGE_ANGLES_DEG.ascending))),
    stone: "limestone",
  },
  {
    id: "queens-passage",
    name: "Passage to the Queen's Chamber",
    // [P] §40, pp. 65 to 66: from the gallery's door, 1626.8 north, floor 852.6, to a step in the floor at 319.8
    // north, where the floor is 854.6 and the roof 901.0. Along it the roof is 46.2 above the floor (902.3 over
    // 856.1); [V] p. 112 has 3 ft 10 in. "287 ± 3" east at both ends.
    from: at(287, 852.6, north(1626.8)),
    to: at(287, 854.6, north(319.8)),
    profile: boxProfile(inches(LEVEL_PASSAGE_IN.width), inches(46.2)),
    stone: "limestone",
  },
  {
    id: "queens-passage-beyond-step",
    name: "Passage to the Queen's Chamber, beyond the step",
    // [P] §40, p. 66: beyond the step the floor is 834.9, falling to the chamber's 834.4 at its north wall, 102.0
    // north; the roof stays at 901.0, so 66.1 high. [V] p. 112 has 5 ft 8 in.
    from: at(287, 834.9, north(319.8)),
    to: at(287, 834.4, north(102.0)),
    profile: boxProfile(inches(LEVEL_PASSAGE_IN.width), inches(901.0 - 834.9)),
    stone: "limestone",
  },
  {
    id: "grand-gallery",
    name: "Grand Gallery",
    // [P] §45, pp. 71 to 72: from its north wall, 1626.8 north, where the ascending passage ends, 1883.6 on the slope
    // to its south wall, which the line of its floor meets 1689.0 above the pavement, 61.7 south and 284.4 east.
    // §46, pp. 73 to 74: 40.9 and 41.3 wide at the top, and the roof overhangs the foot of each wall by 20.55, "the
    // sum of the seven projections of the laps", so 82.2 at the foot. The third lap is 166.2 above the floor,
    // upright, and the five laps measured at the south end are 33.0 to 34.0 high, mean 33.6.
    from: at(287, 852.6, north(1626.8)),
    to: at(284.4, 1689.0, 61.7),
    profile: corbelledProfile(inches(41.1 + 2 * 20.55), inches(166.2 - 2 * 33.6), 7, inches(20.55 / 7), inches(33.6)),
    stone: "limestone",
    estimated: "The seven laps are drawn alike, 33.6 inches high and a seventh of 20.55 inches deep, and the lowest is put two laps below the third, which Petrie measured: 334 inches to the roof, where he says half the height varies from 167 to 172. The floor is drawn the full width; the two ramps along it, the great step at its head and the laps of its end walls are not drawn.",
  },
  {
    id: "antechamber-passage",
    name: "Passage from the gallery to the antechamber",
    // [P] §47, p. 75: from the gallery's south wall, 61.7 south, floor 1693.2, to the north end of the antechamber,
    // 113.7 south, floor 1692.6. §64 says of its distance east only "same?" as the gallery's 284.4.
    from: at(284.4, 1693.2, 61.7),
    to: at(284.4, 1692.6, 113.7),
    profile: boxProfile(inches(LEVEL_PASSAGE_IN.width), inches(LEVEL_PASSAGE_IN.height)),
    stone: "limestone",
  },
  {
    id: "antechamber",
    name: "Antechamber",
    // [P] §47, pp. 75 to 76: from 113.7 to 229.8 south. §48, p. 77: mean length 116.30, breadth 65.00, height 149.35.
    from: at(284.4, 1692.6, 113.7),
    to: at(284.4, 1692.2, 229.8),
    profile: boxProfile(inches(65.0), inches(149.35)),
    stone: "granite",
    estimated: "It is drawn with the passage through its middle, which Petrie does not state, and in one tone: its north wall and part of its floor are limestone.",
  },
  {
    id: "kings-passage",
    name: "Passage from the antechamber to the King's Chamber",
    // [P] §47, p. 76: from the south end of the antechamber, 229.8 south, to the base of the King's Chamber wall,
    // 330.6 south, where the passage floor ends at 1692.0.
    from: at(284.4, 1692.2, 229.8),
    to: at(284.4, 1692.0, KINGS.northWall),
    profile: boxProfile(inches(LEVEL_PASSAGE_IN.width), inches(LEVEL_PASSAGE_IN.height)),
    stone: "granite",
  },
];

const chambers: readonly InteriorVoid[] = [
  {
    id: "subterranean-chamber",
    name: "Subterranean Chamber",
    // [P] §37, p. 59: its walls stand 302.9 and 299.6 east of the centre (north and south ends), 250.6 and 254.5 west,
    // and 40 and 366 south. Roof -1056. The means are drawn.
    from: at((302.9 + 299.6) / 2, -1219, (40 + 366) / 2),
    to: at(-(250.6 + 254.5) / 2, -1219, (40 + 366) / 2),
    profile: boxProfile(inches(366 - 40), inches(1219 - 1056)),
    stone: "rock",
    estimated: "The floor was never finished and has no one level: Petrie has it 140 inches below the roof over the lower, eastern part, 198 round the pit, and within 10 inches of the roof at the west end. One level is drawn, that of the south passage's floor at its door, 163 inches below the roof.",
  },
  {
    id: "queens-chamber",
    name: "Queen's Chamber",
    // [P] §64 and §40, p. 66: north-east corner 102.0 north and 308 ± 3 east, floor 834.4. §41, p. 66: 205.85 wide
    // (north to south), 226.47 long, 184.47 high on the north and south walls, 245.1 to the ridge, which runs east
    // and west. §64 puts the ridge 0.3 ± 0.8 north of the centre; by the wall and width it is drawn 0.9 south.
    from: at(308, 834.4, north(102.0 - 205.85 / 2)),
    to: at(308 - 226.47, 834.4, north(102.0 - 205.85 / 2)),
    profile: gabledProfile(inches(205.85), inches(184.47), inches(245.1)),
    stone: "limestone",
    estimated: "The west wall is drawn 226.47 inches from the east wall, 81.5 inches east of the centre, where the table of §64 has 72 ± 3 at the roof.",
  },
  {
    id: "kings-chamber",
    name: "King's Chamber",
    from: at(KINGS.eastWall, KINGS.floor, KINGS_MIDDLE_SOUTH),
    to: at(KINGS.westWall, KINGS.floor, KINGS_MIDDLE_SOUTH),
    profile: boxProfile(inches(KINGS.southWall - KINGS.northWall), inches(KINGS.ceiling - KINGS.floor)),
    stone: "granite",
  },
];

/**
 * [V] p. 112: the five spaces over the King's Chamber, lowest first, as Perring measured them: east and west, north
 * and south, and the least and greatest height. The roof of the highest is 69 ft 3 in above the King's Chamber floor.
 * [P] §62, p. 91, measured their rough sides too (460.8 to 481 by 196 to 247 inches) and no level.
 */
const RELIEVING_CHAMBERS = [
  { id: "davisons-chamber", name: "Davison's Chamber", eastWest: feet(38, 4), northSouth: feet(17, 1), least: feet(2, 6), greatest: feet(3, 6) },
  { id: "wellingtons-chamber", name: "Wellington's Chamber", eastWest: feet(38, 6), northSouth: feet(17, 0), least: feet(2, 2), greatest: feet(3, 8) },
  { id: "nelsons-chamber", name: "Nelson's Chamber", eastWest: feet(38, 9), northSouth: feet(16, 8), least: feet(2, 0), greatest: feet(4, 10) },
  { id: "lady-arbuthnots-chamber", name: "Lady Arbuthnot's Chamber", eastWest: feet(37, 4), northSouth: feet(16, 4), least: feet(1, 4), greatest: feet(4, 5) },
  { id: "campbells-chamber", name: "Campbell's Chamber", eastWest: feet(37, 10), northSouth: feet(20, 6), least: feet(5, 10), greatest: feet(8, 7) },
] as const;
const TOP_OF_RELIEVING_CHAMBERS_M = inches(KINGS.floor) + feet(69, 3);
const RELIEVING_ESTIMATE =
  "Perring gives each space's size and the height of the highest roof, 69 ft 3 in above the King's Chamber floor, and no source read gives the level of any floor between. " +
  "Each is drawn at the mean of its least and greatest height, with the stone between them shared out evenly, and centred over the King's Chamber: all three are this model's own.";

/** The five spaces stacked between the King's Chamber ceiling and Perring's highest roof, with the stone between them shared evenly. [EST] */
function relievingChambers(): InteriorVoid[] {
  const heights = RELIEVING_CHAMBERS.map((chamber) => (chamber.least + chamber.greatest) / 2);
  const stoneM = (TOP_OF_RELIEVING_CHAMBERS_M - inches(KINGS.ceiling) - heights.reduce((sum, heightM) => sum + heightM, 0)) / heights.length;
  const middleEastM = inches((KINGS.eastWall + KINGS.westWall) / 2);
  let floorM = inches(KINGS.ceiling);
  return RELIEVING_CHAMBERS.map((chamber, index) => {
    floorM += stoneM;
    const isTop = index === RELIEVING_CHAMBERS.length - 1;
    // [P] §63, p. 94: the top space is roofed with sloping slabs that meet in an apex, and its width "is quite undefined".
    const profile = isTop ? gabledProfile(chamber.northSouth, 0, heights[index]) : boxProfile(chamber.northSouth, heights[index]);
    const room: InteriorVoid = {
      id: chamber.id,
      name: chamber.name,
      from: [middleEastM + chamber.eastWest / 2, floorM, inches(KINGS_MIDDLE_SOUTH)],
      to: [middleEastM - chamber.eastWest / 2, floorM, inches(KINGS_MIDDLE_SOUTH)],
      profile,
      stone: isTop ? "limestone" : "granite",
      estimated: RELIEVING_ESTIMATE,
    };
    floorM += heights[index];
    return room;
  });
}

/**
 * [V] p. 111: the two air channels leave the King's Chamber 8 ft 1 in from its eastern side and 3 ft above the
 * floor, and are 233 ft (northern) and 174 ft 3 in (southern) long "to the outward part". [P] §56, pp. 83 to 84: the
 * northern is 9.0 wide and 8.72 to 8.74 high, the southern 8.35 to 8.65 wide and 8.7 to 8.9 high; their slopes
 * change along them and "probably on the whole length the means would not be greater angles than 31° and 44½°".
 */
const AIR_CHANNELS = [
  { id: "kings-north-channel", name: "Northern air channel of the King's Chamber", heads: -1, wall: KINGS.northWall, lengthM: feet(233), slopeDeg: 31, widthIn: 9.0, squareHeightIn: 8.73 },
  { id: "kings-south-channel", name: "Southern air channel of the King's Chamber", heads: 1, wall: KINGS.southWall, lengthM: feet(174, 3), slopeDeg: 44.5, widthIn: 8.5, squareHeightIn: 8.8 },
] as const;
const AIR_CHANNEL_ESTIMATE =
  "Drawn as one straight line of Perring's length at the slope Petrie thought the mean would not exceed. " +
  "The real channel leaves the chamber level, bends, and changes slope along its length; that course is not in a source read.";

function airChannels(): InteriorVoid[] {
  const eastM = inches(KINGS.eastWall) - feet(8, 1);
  const mouthM = inches(KINGS.floor) + feet(3);
  return AIR_CHANNELS.map((channel) => ({
    id: channel.id,
    name: channel.name,
    from: [eastM, mouthM, inches(channel.wall)],
    to: [eastM, mouthM + channel.lengthM * Math.sin(channel.slopeDeg * DEGREE), inches(channel.wall) + channel.heads * channel.lengthM * Math.cos(channel.slopeDeg * DEGREE)],
    profile: boxProfile(inches(channel.widthIn), inches(upright(channel.squareHeightIn, channel.slopeDeg))),
    stone: "limestone",
    estimated: AIR_CHANNEL_ESTIMATE,
  }));
}

/** Petrie's figures for the lengths the check script compares with the drawn runs, in metres. */
export const KHUFU_PUBLISHED_RUNS_M = {
  /** [P] §36, p. 59: the entrance passage floor is 4140 inches on the slope. */
  descendingOnSlope: inches(4140),
  /** [P] §39, p. 65: the ascending passage is 1546.8 on the slope. */
  ascendingOnSlope: inches(1546.8),
  /** [P] §45, p. 71: the gallery is 1883.6 on the slope from wall to wall. */
  galleryOnSlope: inches(1883.6),
} as const;

/** [P] §35, p. 55, and §64: the middle of the entrance passage is 287.0 ± 0.8 inches east of the centre, about 7.29 m. */
export const KHUFU_PASSAGE_PLANE_EAST_M = inches(287.0);

const CHAPTER = "Petrie 1883, The Pyramids and Temples of Gizeh, chapter 7";

export const KHUFU_INTERIOR_SOURCES = {
  summary: { label: `${CHAPTER}, §64, the summary of interior positions, p. 95`, url: `${PETRIE_ONLINE}/n133` },
  entrance: { label: `${CHAPTER}, §35 to §36, the entrance passage, pp. 55 to 59`, url: `${PETRIE_ONLINE}/n93` },
  subterranean: { label: `${CHAPTER}, §37, the subterranean chambers, pp. 59 to 61`, url: `${PETRIE_ONLINE}/n97` },
  ascending: { label: `${CHAPTER}, §38 to §39, the ascending passage, pp. 61 to 65`, url: `${PETRIE_ONLINE}/n103` },
  queens: { label: `${CHAPTER}, §40 to §43, the Queen's Chamber and its passage, pp. 65 to 71`, url: `${PETRIE_ONLINE}/n104` },
  gallery: { label: `${CHAPTER}, §45 to §46, the gallery, pp. 71 to 74`, url: `${PETRIE_ONLINE}/n110` },
  antechamber: { label: `${CHAPTER}, §47 to §48, the antechamber, pp. 75 to 77`, url: `${PETRIE_ONLINE}/n113` },
  kings: { label: `${CHAPTER}, §51 to §56, the King's Chamber and its air channels, pp. 79 to 84`, url: `${PETRIE_ONLINE}/n121` },
  perring: {
    label: "Vyse 1840, Operations carried on at the Pyramids of Gizeh in 1837, vol. II, appendix, Perring's table of the Great Pyramid, pp. 111 to 112",
    url: "https://archive.org/details/operationscarrie02howa/page/n162",
  },
} as const satisfies Record<string, ModelSource>;

/** The ids of the landmark cards inside the Great Pyramid (`gizaInteriorLandmarks.ts`), and the voids each describes. */
export const KHUFU_INTERIOR_CARDS = {
  "khufu-kings-chamber": ["kings-chamber", ...RELIEVING_CHAMBERS.map((chamber) => chamber.id)],
  "khufu-queens-chamber": ["queens-chamber"],
  "khufu-grand-gallery": ["grand-gallery"],
  "khufu-subterranean-chamber": ["subterranean-chamber"],
} as const;

export const KHUFU_INTERIOR: PyramidInterior = {
  pyramidId: "khufu",
  voids: [...passages, ...chambers, ...relievingChambers(), ...airChannels()],
  cutEastM: KHUFU_PASSAGE_PLANE_EAST_M,
  cards: KHUFU_INTERIOR_CARDS,
};

/** What the footer says of the interior and of the cut. */
export const KHUFU_INTERIOR_NOTE =
  "Inside the Great Pyramid the passages and chambers are drawn from Petrie's measurements of 1880 to 1882, each a plain straight void: the entrance passage, the subterranean chamber and its two passages, " +
  "the ascending passage, the Queen's Chamber and its passage, the Grand Gallery, the antechamber and the King's Chamber. The breadth of the level passages, the five spaces over the King's Chamber and the lengths of its two air channels are Perring's of 1837. " +
  "Approximate and this model's own: the levels of those five spaces, the straight run of the air channels, the even laps of the gallery's walls and the one level of the unfinished subterranean floor. " +
  "Not drawn: the well shaft, the ramps and great step of the gallery, the niche and channels of the Queen's Chamber, the granite leaf, the coffer and the forced passages. " +
  "The rooms are dark in reality; the tones they are drawn in, and the flat tones of the cut face and of the pit below it, are a way of drawing.";
