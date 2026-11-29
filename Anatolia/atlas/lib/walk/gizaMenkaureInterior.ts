/**
 * The passages and chambers inside the Third Pyramid (Menkaure's), from Petrie's measurements of 1880 to 1882 and
 * Perring's of 1837. A diagram from published figures, not a survey.
 *
 * [P]   = Petrie 1883, chapter 11, "The inside of the Third Pyramid", §84 to §88, pp. 117 to 119, in the scan
 *         `gizaLayout.ts` names (a page of the book is leaf `n` + 38). Inches, kept. Petrie measured the rooms and
 *         printed no level, slope or length of a passage here.
 * [V]   = Vyse 1840, vol. II, appendix, Perring's table of the Third Pyramid, pp. 121 to 124 (leaves n172 to n175 of
 *         the scan `gizaLayout.ts` names). Feet and inches, kept. Every level, slope and passage length is his.
 * [R]   = reckoned for this model from printed figures, by the geometry stated beside it. Not itself printed.
 * [EST] = estimated for this model. Not a published figure. Each void that has one says so in `estimated`.
 *
 * How the rooms are placed. [V] p. 124 prints four figures that fix the large apartment: its floor 34 ft 8 in below
 * the base, its northern side 3 ft 3 in south of the centre, its eastern end 10 ft 4 in east of the centre, and the
 * sepulchral chamber's floor 51 ft below the base. Everything north of the apartment is chained back from its north
 * wall along the lengths [V] p. 121 prints, and the levels come down from the entrance, which [P] §84 to §85, p. 117 puts
 * 165.3 inches above the base, by Perring's angle and length [R]. Two things show the chain holds: the mouth comes
 * out within a few centimetres of the casing face, and the floor at the foot of the entrance passage comes out 0.85 m
 * above the apartment's, which a passage of 41 ft 3 in sloping at Perring's 4° takes up to within 3 cm. The check
 * script works both out.
 *
 * Not printed, and so [R] or [EST] here: the slope of the passage down to the granite chamber (reckoned from the two
 * floor levels and three lengths), which way the 4° passage slopes (reckoned from the levels), where the steps to
 * the loculus chamber leave that passage, and how high they are.
 *
 * Simplifications: every void is one cross-section carried straight from end to end with upright ends. Left out,
 * because a void here cannot be upright, bent or wider above than below, or because no figure read places it: the
 * panelled walls of the first chamber, the three portcullises, the pilasters and the sunk place for a sarcophagus in
 * the large apartment, the ramps along the passage to the granite chamber, the barrel curve of the granite roof (a
 * ridge is drawn), the hole from the west end of the large apartment to the top of that roof, the six loculi, the
 * coffer, and the forced passages at the upper end of the upper passage. The rock is drawn from the base down; how
 * high it rises inside the masonry is not drawn ([V] p. 123 has it 9 ft 2 in above the base at the upper passage).
 */

import type { ModelSource } from "./enclosureModel";
import { PETRIE_ONLINE } from "./gizaLayout";
import { boxProfile, gabledProfile, type InteriorPoint, type InteriorVoid, type PyramidInterior } from "./pyramidInterior";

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
export const MENKAURE_PASSAGE_ANGLES_DEG = {
  /** p. 121: the entrance passage, 26°2′. */
  entrance: 26 + 2 / 60,
  /** p. 121: the passage from the portcullises to the large apartment, "Angle of passage 4°". */
  toApartment: 4,
  /** p. 124: the inclined part of the upper passage. The table prints 27°34″; [P] p. 120 quotes it as 27°34′, which is drawn. */
  upper: 27 + 34 / 60,
} as const;

/** [V] the printed lengths and levels the rooms are chained from, in metres. The check script compares the drawn runs with them. */
export const MENKAURE_PUBLISHED_M = {
  /** p. 121: the entrance passage, from the entrance to the bottom of the incline, 104 ft. */
  entranceOnSlope: feet(104),
  /** p. 121: granite sides and floor for the first 28 ft 2 in of it; rock beyond. */
  entranceGranite: feet(28, 2),
  /** p. 121: from the bottom of the incline to the anteroom, 4 ft 3 in. */
  footToAnteroom: feet(4, 3),
  /** p. 121: from the portcullises to the large apartment, 41 ft 3 in. */
  toApartment: feet(41, 3),
  /** p. 124: the upper passage, horizontal part 16 ft 9 in and inclined part 63 ft 7 in. */
  upperLevel: feet(16, 9),
  upperOnSlope: feet(63, 7),
  /** p. 124: depth from the base to the floor of the large apartment, 34 ft 8 in, and of the apartment of the sarcophagus, 51 ft. */
  apartmentFloorBelowBase: feet(34, 8),
  graniteFloorBelowBase: feet(51),
  /** p. 123: the highest rock at the upper end of the upper passage is 9 ft 2 in above the base. */
  rockAtUpperEnd: feet(9, 2),
  /** [P] §84 to §85, p. 117: the entrance is 165.3 to 202.1 inches above the base. [V] p. 121 has its bottom 13 ft up. */
  mouthAboveBase: inches(165.3),
} as const;

/** [V] p. 121: the passages are 3 ft 5½ in broad, and the entrance passage 3 ft 11½ in high square to its incline. */
const PASSAGE_WIDTH_M = feet(3, 5.5);
const SLOPING_SQUARE_HEIGHT_M = feet(3, 11.5);

/**
 * The large apartment, [P]'s second chamber. [V] p. 124 for its place and level (see the header). [P] §86, p. 118:
 * 560.2 and 559.5 long (north and south sides), 151.6 to 152.5 broad, ceiling 191.8 over the floor at the door.
 */
const APARTMENT = { northWallSouthM: feet(3, 3), eastWallM: feet(10, 4), eastWestM: inches(mean(560.2, 559.5)), northSouthM: inches(mean(151.6, 152.5)), heightM: inches(191.8), floorM: -MENKAURE_PUBLISHED_M.apartmentFloorBelowBase };
const APARTMENT_MIDDLE_SOUTH_M = APARTMENT.northWallSouthM + APARTMENT.northSouthM / 2;
const GRANITE_FLOOR_M = -MENKAURE_PUBLISHED_M.graniteFloorBelowBase;

/** A point on the passage plane, which is the middle plane of the pyramid: metres above the base and south of the centre. */
const onPlane = (upM: number, southM: number): InteriorPoint => [0, upM, southM];

/** [R] The chain north from the apartment's north wall, as metres south of the centre (north is negative), and the level of the floor at the foot of the entrance passage. */
const CHAIN = (() => {
  const portcullisEnd = APARTMENT.northWallSouthM - MENKAURE_PUBLISHED_M.toApartment * cos(MENKAURE_PASSAGE_ANGLES_DEG.toApartment);
  // [P] §85, p. 118: the last of three portcullis sites ends 161.5 beyond the first chamber's doorway. [V] p. 121 has 13 ft 5 in.
  const anteroomSouth = portcullisEnd - inches(161.5);
  // [P] §84 to §85, p. 117: the first chamber is 153.7 and 153.9 from north to south. [V] p. 121 has 12 ft.
  const anteroomNorth = anteroomSouth - inches(mean(153.7, 153.9));
  const foot = anteroomNorth - MENKAURE_PUBLISHED_M.footToAnteroom;
  const mouth = foot - MENKAURE_PUBLISHED_M.entranceOnSlope * cos(MENKAURE_PASSAGE_ANGLES_DEG.entrance);
  const footLevel = MENKAURE_PUBLISHED_M.mouthAboveBase - MENKAURE_PUBLISHED_M.entranceOnSlope * sin(MENKAURE_PASSAGE_ANGLES_DEG.entrance);
  return { portcullisEnd, anteroomSouth, anteroomNorth, foot, mouth, footLevel };
})();

const RECKONED_LEVEL = "Its level is not printed: it is reckoned down from Petrie's entrance, 165.3 inches above the base, by Perring's 104 ft at 26°2′.";

function entranceVoids(): InteriorVoid[] {
  const angle = MENKAURE_PASSAGE_ANGLES_DEG.entrance;
  const mouth = onPlane(MENKAURE_PUBLISHED_M.mouthAboveBase, CHAIN.mouth);
  const granite = MENKAURE_PUBLISHED_M.entranceGranite;
  const granitesEnd = onPlane(mouth[1] - granite * sin(angle), CHAIN.mouth + granite * cos(angle));
  const profile = boxProfile(PASSAGE_WIDTH_M, upright(SLOPING_SQUARE_HEIGHT_M, angle));
  return [
    // [V] p. 121: "in centre of northern front"; [P] §84 to §85, p. 117: in the middle of the face.
    { id: "menkaure-entrance-passage", name: "Entrance passage, lined with granite", from: mouth, to: granitesEnd, profile, stone: "granite", estimated: "Its mouth is placed by chaining Perring's lengths north from the large apartment, which brings it to the casing face within a few centimetres; no source read prints its distance from the centre." },
    { id: "menkaure-entrance-passage-rock", name: "Entrance passage, cut in the rock", from: granitesEnd, to: onPlane(CHAIN.footLevel, CHAIN.foot), profile, stone: "rock" },
  ];
}

function levelVoids(): InteriorVoid[] {
  const level = CHAIN.footLevel;
  return [
    {
      id: "menkaure-passage-to-anteroom",
      name: "Passage from the foot of the incline to the first chamber",
      from: onPlane(level, CHAIN.foot),
      to: onPlane(level, CHAIN.anteroomNorth),
      profile: boxProfile(PASSAGE_WIDTH_M, SLOPING_SQUARE_HEIGHT_M),
      stone: "rock",
      estimated: `${RECKONED_LEVEL} Its height is not in a figure read: the entrance passage's 3 ft 11½ in is drawn.`,
    },
    {
      id: "menkaure-first-chamber",
      name: "First chamber",
      // [P] §84 to §85, p. 117: 125.5 and 124.2 from east to west, the same on either side of the passage. [V] p. 121: 7 ft high.
      from: onPlane(level, CHAIN.anteroomNorth),
      to: onPlane(level, CHAIN.anteroomSouth),
      profile: boxProfile(inches(mean(125.5, 124.2)), feet(7)),
      stone: "rock",
      estimated: `${RECKONED_LEVEL} Its walls are drawn plain: they are carved in panels.`,
    },
    {
      id: "menkaure-portcullis-passage",
      name: "Passage of the three portcullises",
      // [P] §85, p. 118: 49.0 high as far as the last portcullis.
      from: onPlane(level, CHAIN.anteroomSouth),
      to: onPlane(level, CHAIN.portcullisEnd),
      profile: boxProfile(PASSAGE_WIDTH_M, inches(49.0)),
      stone: "rock",
      estimated: `${RECKONED_LEVEL} The slots of the three portcullises are not drawn.`,
    },
    {
      id: "menkaure-passage-to-apartment",
      name: "Passage to the large apartment",
      // [V] p. 121: 5 ft 10 in high. [P] §85, p. 118: 71.1 at the entry into the second chamber.
      from: onPlane(level, CHAIN.portcullisEnd),
      to: onPlane(APARTMENT.floorM, APARTMENT.northWallSouthM),
      profile: boxProfile(PASSAGE_WIDTH_M, inches(71.1)),
      stone: "rock",
      estimated: "Perring prints its angle, 4°, and not which way it slopes. It is drawn falling to the large apartment's floor from the reckoned level of the first chamber, a fall of 0.85 m that makes 3°53′.",
    },
  ];
}

/** The first passage cut, which opens high in the apartment's north wall and ends blind in the masonry. */
function upperPassageVoids(): InteriorVoid[] {
  const angle = MENKAURE_PASSAGE_ANGLES_DEG.upper;
  // [P] §86, p. 118: it opens at 117.7 to 172.1 over the floor, at 105.2 to 144.2 from the east wall.
  const mouthM = APARTMENT.floorM + inches(117.7);
  const bend = onPlane(mouthM, APARTMENT.northWallSouthM - MENKAURE_PUBLISHED_M.upperLevel);
  const run = MENKAURE_PUBLISHED_M.upperOnSlope;
  return [
    { id: "menkaure-upper-passage-level", name: "Upper passage, level part", from: onPlane(mouthM, APARTMENT.northWallSouthM), to: bend, profile: boxProfile(PASSAGE_WIDTH_M, inches(172.1 - 117.7)), stone: "rock" },
    {
      id: "menkaure-upper-passage",
      name: "Upper passage, an earlier entrance left blind",
      // [V] p. 124: 63 ft 7 in, 3 ft 11½ in high. p. 123, note 5: it "leads from the large apartment through the rock to the masonry".
      from: bend,
      to: onPlane(mouthM + run * sin(angle), bend[2] - run * cos(angle)),
      profile: boxProfile(PASSAGE_WIDTH_M, upright(SLOPING_SQUARE_HEIGHT_M, angle)),
      stone: "rock",
      estimated: "One tone is drawn: its upper end is in the masonry. The forced passages that leave that end are not drawn.",
    },
  ];
}

/**
 * [R] The passage down to the granite chamber. [P] §86, p. 118: "out of the middle of its floor a sloping passage
 * descends westwards, turns horizontal, and then comes into the E. side" of the granite chamber; its floor begins
 * 203.2 from the east side of the second chamber. [V] p. 122: 30 ft to the portcullis, which was 10 in thick, 2 ft
 * 5 in more to the bottom of the incline, then 10 ft level. No angle is printed. The three lengths are taken as one
 * slope of 33 ft 3 in falling the 16 ft 4 in between Perring's two floors, which makes 29°25′ and a run of 8.83 m.
 */
const GRANITE_PASSAGE = (() => {
  const onSlope = feet(30) + feet(0, 10) + feet(2, 5);
  const fall = APARTMENT.floorM - GRANITE_FLOOR_M;
  const startEast = APARTMENT.eastWallM - inches(203.2);
  const footEast = startEast - Math.sqrt(onSlope ** 2 - fall ** 2);
  return { startEast, footEast, chamberEastWall: footEast - feet(10) };
})();
const GRANITE_PLACE = "Where it lies is reckoned, not printed: no source read gives the slope of the passage down to it, which is worked out from Perring's two floor levels and three lengths as 29°25′, [EST]. That puts its east wall 13.9 m west of the centre.";

function granitePassageVoids(): InteriorVoid[] {
  const { startEast, footEast, chamberEastWall } = GRANITE_PASSAGE;
  const middle = APARTMENT_MIDDLE_SOUTH_M;
  return [
    {
      id: "menkaure-granite-passage",
      name: "Passage down to the granite chamber",
      // [V] p. 122: total height 4 ft 9 in; 2 ft 11½ in between two ramps each 11 in broad. [P] §86: 35.4 to 35.6 wide.
      from: [startEast, APARTMENT.floorM, middle],
      to: [footEast, GRANITE_FLOOR_M, middle],
      profile: boxProfile(feet(2, 11.5) + 2 * feet(0, 11), feet(4, 9)),
      stone: "rock",
      estimated: "Its slope is not printed: [EST] 29°25′, one straight slope of Perring's 33 ft 3 in between his two floor levels, which assumes that the level part below is at the granite chamber's floor. Petrie says it leaves the middle of the floor; the middle from north to south is drawn. It is drawn the full width above the two ramps, which are left out, and Perring's 4 ft 9 in is drawn upright.",
    },
    {
      id: "menkaure-granite-passage-level",
      name: "Level passage to the granite chamber",
      // [V] p. 122: 10 ft long, 4 ft 6 in broad, 6 ft 9 in high.
      from: [footEast, GRANITE_FLOOR_M, middle],
      to: [chamberEastWall, GRANITE_FLOOR_M, middle],
      profile: boxProfile(feet(4, 6), feet(6, 9)),
      stone: "rock",
      estimated: GRANITE_PLACE,
    },
  ];
}

function lowerChamberVoids(): InteriorVoid[] {
  const { footEast, chamberEastWall } = GRANITE_PASSAGE;
  // [P] §87, p. 119: east and west walls 260.75 and 258.83, breadth 104.06 to 103.25, 105.4 to 105.9 high at the
  // corners and 134.6 to 135.5 in the middle. The doorway is 54.52 wide with one side in the plane of the south wall.
  const granite = { length: inches(mean(260.75, 258.83)), breadth: inches(mean(104.06, 103.25)), sides: inches(mean(105.8, 105.7, 105.4, 105.9)), middle: inches(mean(134.6, 134.6, 135.5)) };
  const graniteSouthWall = APARTMENT_MIDDLE_SOUTH_M + inches(54.52) / 2;
  const graniteEast = chamberEastWall - granite.breadth / 2;
  // [P] §88, p. 119: 74.0 and 77.0 broad, 211 and 205.1 long, 78.2 to 80.0 high; doorway in the south wall at 38.0 to
  // 73.9 from the east side. [V] p. 123: its floor is 3 ft 3 in below the passage, by steps 6 ft long and 3 ft 3 in wide.
  const loculus = { length: inches(mean(211, 205.1)), breadth: inches(mean(74.0, 77.0)), height: inches(mean(78.2, 80.0, 78.2)) };
  const stepsEast = (footEast + chamberEastWall) / 2;
  const stepsTopSouth = APARTMENT_MIDDLE_SOUTH_M - feet(4, 6) / 2;
  const loculusFloor = GRANITE_FLOOR_M - feet(3, 3);
  const loculusEast = stepsEast + inches(mean(38.0, 73.9)) - loculus.breadth / 2;
  const LOCULUS_PLACE = "[EST] Where the steps leave the passage is not printed: the middle of its level part is drawn, and the chamber could lie up to a metre east or west of this.";
  return [
    {
      id: "menkaure-granite-chamber",
      name: "Granite chamber",
      from: [graniteEast, GRANITE_FLOOR_M, graniteSouthWall - granite.length],
      to: [graniteEast, GRANITE_FLOOR_M, graniteSouthWall],
      profile: gabledProfile(granite.breadth, granite.sides, granite.middle),
      stone: "granite",
      estimated: `${GRANITE_PLACE} Its roof is drawn as a ridge: the undersides of the roof blocks are cut to a round barrel.`,
    },
    {
      id: "menkaure-loculus-steps",
      name: "Steps down to the loculus chamber",
      from: [stepsEast, GRANITE_FLOOR_M, stepsTopSouth],
      to: [stepsEast, loculusFloor, stepsTopSouth - feet(6)],
      profile: boxProfile(feet(3, 3), loculus.height),
      stone: "rock",
      estimated: `${LOCULUS_PLACE} The flight is drawn as a slope, and its height is not in a figure read: the chamber's is drawn.`,
    },
    {
      id: "menkaure-loculus-chamber",
      name: "Loculus chamber",
      from: [loculusEast, loculusFloor, stepsTopSouth - feet(6)],
      to: [loculusEast, loculusFloor, stepsTopSouth - feet(6) - loculus.length],
      profile: boxProfile(loculus.breadth, loculus.height),
      stone: "rock",
      estimated: `${LOCULUS_PLACE} It is drawn square to the pyramid, where Perring has it 25′ east of north, and its six loculi are not drawn.`,
    },
  ];
}

const apartment: InteriorVoid = {
  id: "menkaure-large-apartment",
  name: "Large apartment",
  from: [APARTMENT.eastWallM, APARTMENT.floorM, APARTMENT_MIDDLE_SOUTH_M],
  to: [APARTMENT.eastWallM - APARTMENT.eastWestM, APARTMENT.floorM, APARTMENT_MIDDLE_SOUTH_M],
  profile: boxProfile(APARTMENT.northSouthM, APARTMENT.heightM),
  stone: "rock",
  estimated: "One ceiling and one floor are drawn, Petrie's 191.8 inches apart at the door: Perring has 15 ft 10 in east of the pilasters and 12 ft 11 in to 13 ft 4 in west of them, over a rough floor. The pilasters are not drawn.",
};

const CHAPTER = "Petrie 1883, The Pyramids and Temples of Gizeh, chapter 11";

export const MENKAURE_INTERIOR_SOURCES = {
  petrie: { label: `${CHAPTER}, §84 to §88, the inside of the Third Pyramid, pp. 117 to 119`, url: `${PETRIE_ONLINE}/n155` },
  perring: {
    label: "Vyse 1840, Operations carried on at the Pyramids of Gizeh in 1837, vol. II, appendix, Perring's table of the Third Pyramid, pp. 121 to 124",
    url: "https://archive.org/details/operationscarrie02howa/page/n172",
  },
} as const satisfies Record<string, ModelSource>;

/** The ids of the landmark cards inside the Third Pyramid (`gizaInteriorLandmarks.ts`), and the voids each describes. */
export const MENKAURE_INTERIOR_CARDS = {
  "menkaure-large-apartment": ["menkaure-large-apartment"],
  "menkaure-granite-chamber": ["menkaure-granite-chamber", "menkaure-loculus-chamber", "menkaure-loculus-steps"],
} as const;

export const MENKAURE_INTERIOR: PyramidInterior = {
  pyramidId: "menkaure",
  // A card's name floats beside the first of its voids in this list, so the granite chamber comes before its passage.
  voids: [...entranceVoids(), ...levelVoids(), apartment, ...upperPassageVoids(), ...lowerChamberVoids(), ...granitePassageVoids()],
  // The entrance is in the middle of the north face, so the passages lie in the pyramid's middle plane.
  cutEastM: 0,
  cards: MENKAURE_INTERIOR_CARDS,
};

/** What the footer says of the inside of the Third Pyramid. */
export const MENKAURE_INTERIOR_NOTE =
  "Inside the third pyramid the rooms are sized from Petrie's measurements and placed by Perring's of 1837, who alone gives levels, slopes and lengths: the entrance passage, the first chamber, the large apartment with the blind upper passage above its door, " +
  "and below it the granite chamber and the loculus chamber. Reckoned by this model and not printed: the level of the first chamber, the slope of the passage down to the granite chamber and so that chamber's place, and where the steps to the loculus chamber begin. " +
  "The granite chamber and the loculus chamber lie west of the cut and do not show in it. Not drawn: the portcullises, the pilasters, the ramps, the loculi and the coffer.";
