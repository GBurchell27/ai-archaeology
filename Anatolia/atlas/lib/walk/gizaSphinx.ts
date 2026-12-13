/**
 * The Great Sphinx of Giza has ten reference boxes for dimensions and collision: two forepaws, elbows, chest, trunk, haunches, rump, neck,
 * face and headdress. The visible contours and estimated face are in gizaSphinxSurface.ts.
 * Figures and plan maths only: `components/walk/GizaSurroundings.tsx` draws it.
 *
 * It is in the standing model and not in a hypothesis layer (docs/philosophy.md, principles 3 and 9): the statue
 * stands, and was measured by photogrammetry and survey between 1979 and 1983. Whom it shows and what it meant are
 * readings and are not stated here.
 *
 * SHARE-ALIKE SOURCE. Everything in this file comes from one work, which is under Creative Commons
 * Attribution-ShareAlike 4.0 International (https://creativecommons.org/licenses/by-sa/4.0/):
 *
 *   Lehner, Mark Edward. 1991. Archaeology of an Image: The Great Sphinx of Giza. PhD dissertation, Yale University.
 *   The edition with the author's later notes, deposited at Zenodo in 2018: https://doi.org/10.5281/zenodo.1203620
 *   (text volume and figures volume, read in 2026-11).
 *
 * Changes made to it: its figures are restated in new words, and positions are read off its drawings as described
 * below. Under the repository's rule for share-alike sources its figures stay in files of their own and are not
 * mixed into others: this one, `gizaSphinxPrecinct.ts`, `gizaSouthernQueens.ts` and `gizaSurroundLandmarks.ts`.
 *
 * [L]   = a figure printed in the text volume, with its page. Sizes: §5.3 Dimensions, pp. 185 to 186; §5.4 Head,
 *         pp. 186 to 190; the chest and back, pp. 200 to 202; §5.10 Forepaws, pp. 211 to 212; the space between the
 *         forepaws, pp. 334 to 335; the body from chest to tail, p. 403, note 3.
 * [LF]  = read by eye off a drawing in the figures volume, and therefore also [EST]. Three drawings carry the survey
 *         grid of the ARCE Sphinx Project, a line every 10 m, numbered 2950 to 3100 across the site (the numbers grow
 *         southward) and 400 to 600 along it (they grow westward): Fig. 4.1 (the grid with the Sphinx and both
 *         temples), Fig. 5.1 (the master plan of the statue) and Fig. 5.5 (the photogrammetric south elevation, with
 *         the same numbers along its foot and heights up its side). Fig. 1.5 is a map of the whole plateau on a 100 m
 *         grid whose origin, N 100,000 E 500,000, falls on the centre of the Great Pyramid.
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * How the place was found. The text places the Sphinx only as "about 500 m east of the Khafre Pyramid, and 400 m
 * southeast of the Khufu Pyramid" ([L] p. 25). Its outline is drawn to scale on Fig. 1.5, where it was read against
 * the grid lines beside it: its long axis 436 m south of the Great Pyramid's centre and its middle 322 m east of it.
 * Two controls on that reading: the same map puts the centres of the Second and Third pyramids within 2 m of where
 * Petrie's survey puts them (`gizaLayout.ts`), and it draws the Sphinx 71 m long against the 72.55 m printed. The
 * reading is therefore good to about 5 m, most of it the thickness of the lines on a map at that scale, and the place
 * is given out as good to about 10 m, because nothing else checks it: the walk's own satellite picture, at 10 m to a
 * pixel, shows a pale bar with dark edges some 8 m north of the axis as placed, which may or may not be the statue.
 * `SPHINX_GRID_TIE` carries the reading over to the ARCE grid, on which everything else here and in
 * `gizaSphinxPrecinct.ts` is read to about a metre. [EST] the ARCE grid is taken to run true north and east: Fig. 4.1 draws the east front of the Sphinx
 * Temple square with it, and Nell and Ruggles measured that wall within 1′ of true north (`gizaSphinxPrecinct.ts`).
 *
 * [EST] in the massing, each said again at its figure: where the head stands along the body, how long the elbows,
 * chest and haunches are, how high the elbows, haunches and rump are, the width of the neck, and that every part is a
 * box. The real back is 3.6 m wide at the waist and 9.5 m behind the head ([L] p. 202); the box is the 10 m of the
 * waist at its base all the way up.
 *
 * Limits. The Sphinx sits in a quarried hollow about 2.5 m above the terrace of the temples in front of it and up to
 * 11.5 m below the causeway beside it ([L] pp. 22 and 155). The walk's ground is a 15 m surface model, which shows
 * none of that. gizaSphinxFloor.ts levels the display grid beneath the statue. The quarry walls are unknown here.
 */

import type { Block, ModelSource, PlanPoint } from "./enclosureModel";
import type { LayerViewpoint } from "./hypothesisLayers";
import type { LandmarkPlace } from "./landmarks";

export const SPHINX_ID = "great-sphinx";

/** A distance south and east of the centre of the Great Pyramid's casing base, on true axes. */
export type FromKhufuCentre = { southM: number; eastM: number };

/** A point on the ARCE Sphinx Project's grid, as its numbers are printed on [LF] Figs 4.1, 5.1 and 5.5. */
export type SphinxGridPoint = { southing: number; westing: number };

/**
 * [LF] [EST] The numbers the centre of the Great Pyramid would have on that grid. The Sphinx's outline on Fig. 4.1
 * has its long axis at 2993.5 and its middle at 537.9; on Fig. 1.5 the same outline lies 436.0 m south and 322.4 m
 * east of the Great Pyramid's centre.
 */
const SPHINX_GRID_TIE = { southing: 2993.5 - 436, westing: 537.9 + 322.4 } as const;

/** A point of the ARCE grid as metres from the Great Pyramid's centre. */
export function fromSphinxGrid({ southing, westing }: SphinxGridPoint): FromKhufuCentre {
  return { southM: southing - SPHINX_GRID_TIE.southing, eastM: SPHINX_GRID_TIE.westing - westing };
}

/** A distance from the Great Pyramid's centre as a point of the walk. */
export function inWalkFromKhufu(khufuCentre: PlanPoint, { southM, eastM }: FromKhufuCentre): PlanPoint {
  return [khufuCentre[0] + eastM, khufuCentre[1] + southM];
}

/** [L] The sizes the text prints, in metres. */
export const SPHINX_PRINTED_M = {
  /** p. 185: "from the tip of the masonry-covered forepaw ... to the masonry-covered tail at the rump is 72.55 m". */
  length: 72.55,
  /** p. 186: "from its bedrock floor to the tip of the cobra on the forehead (as now preserved), is about 20.22 m". */
  height: 20.22,
  /** p. 186: "The top of the back, at its highest point, is 12.38 m above the level of the floor." */
  backHeight: 12.38,
  /** p. 185: "19.10 m across the haunches, its widest part". */
  acrossHaunches: 19.1,
  /** p. 185: "thinnest across the waist, measuring 10.00 m at its masonry-covered base". */
  waistAtBase: 10,
  /** pp. 185 to 186: "From front elbow to elbow the Sphinx is 18.50 m wide. It measures 12.70 m across the chest." */
  acrossElbows: 18.5,
  acrossChest: 12.7,
  /** p. 403, note 3: the body "is 55 m from the base of the chest to the end of the tail as measured off the Sphinx plan". */
  chestToTail: 55,
  /** p. 202: the top of the back "is 28.85 m long from the back of the head to the end of bed 6ii at the rump" and "about 8.5 m across the top of the rump". */
  backTopLength: 28.85,
  acrossRumpTop: 8.5,
  /** p. 187: the head with its headdress "is 10.30 m north-south and 9.78 m from the front of the mouth to the break at the tail of the headdress"; "from the base of the chin to the top of the remains of the cobra, is 5.88 m"; "The face alone is 4.45 m wide across the temples." */
  headWidth: 10.3,
  headLength: 9.78,
  headHeight: 5.88,
  faceWidth: 4.45,
  /** p. 190: "The top of the nemes follows the contours of the forehead back 3 m from the plane of the face on both sides." */
  headdressBehindFace: 3,
  /** p. 200: the upper corners of the shoulders are "about 3.15 m below the chin". */
  shouldersBelowChin: 3.15,
  /** p. 211: the south forepaw "is 5.70 m wide across the front four toes" and "17.05 m from the toes to the masonry casing the lower part of the chest"; p. 212: "3.37 m at the west end by the chest ... and about 2.30 m at the toes". */
  southPaw: { length: 17.05, width: 5.7, heightAtChest: 3.37, heightAtToes: 2.3 },
  /** p. 212: the north forepaw is "about 5.50 m wide across the paw at the rear outer toe", 17.40 m long, "3.50 m at the far west end ... and 2.34-.40 m at the toes". p. 185: the south one "extends .26 m further east". */
  northPaw: { length: 17.4, width: 5.5, heightAtChest: 3.5, heightAtToes: 2.34, shortOfSouthPaw: 0.26 },
  /** p. 334: "The distance between the forepaws in the chapel area ... is 3.50 m." (p. 335: 2.50 m toward the front; not drawn.) */
  betweenPaws: 3.5,
} as const;

/** [LF] [EST] What the text does not print, read off Figs 4.1 and 5.5 or chosen so that the boxes read as a lion lying down. */
const SPHINX_ESTIMATED_M = {
  /** Fig. 5.5: the mouth is at about 523.9 on the scale along the foot of the drawing and the paw tips at 502.9. */
  mouthFromPawTips: 21,
  /** Fig. 4.1: the outline swells for the elbows from about 12 m to 26 m behind the paw tips. The height is a guess, a little above the paws. */
  elbows: { fromPawTips: 12, length: 14, height: 4.5 },
  /** How far back the chest keeps its printed width before the waist. */
  chestLength: 9.5,
  /** Fig. 4.1: the outline swells for the haunches over the last 26 m. Fig. 5.5 shows the hind leg well below the back; the height is a guess. */
  haunches: { length: 25.5, shortOfRump: 0.55, height: 6 },
  /** Fig. 5.5: the back falls from its full height to the floor over the last 13 m. One box of a middling height stands for the slope. */
  rumpHeight: 8,
  neckWidth: 6.5,
} as const;

/** [LF] [EST] The tip of the south forepaw on the ARCE grid: the axis from Fig. 4.1, the tip from Fig. 5.5. */
export const SPHINX_PAW_TIPS_ON_GRID: SphinxGridPoint = { southing: 2993.5, westing: 502.9 };

/**
 * [L] p. 155: the south side of the hollow "strikes an angle of 13°41′ to the east-west orientation of the Sphinx".
 * The long axis is drawn due east and west, the head toward the east. No source read gives it to the minute.
 */
export const SPHINX_FACES_DEG_FROM_NORTH = 90;

/** [L] p. 185: the head "is of a much darker color than the neck and body", from a natural patina. [EST] by how much. */
const HEAD_SHADE = 0.8;

/** One box of the massing: from how far behind the paw tips to how far, how wide, how far south of the long axis its middle lies, and between which heights above the floor. */
export type SphinxPart = { id: string; fromPawTipsM: readonly [number, number]; widthM: number; southOfAxisM: number; bottomM: number; topM: number; shade: number };

const mean = (first: number, second: number) => (first + second) / 2;

function sphinxParts(): SphinxPart[] {
  const printed = SPHINX_PRINTED_M;
  const guess = SPHINX_ESTIMATED_M;
  const chestAt = printed.length - printed.chestToTail;
  const chinM = printed.height - printed.headHeight;
  const headdressAt = guess.mouthFromPawTips + printed.headdressBehindFace;
  const headEnds = guess.mouthFromPawTips + printed.headLength;
  const backEnds = headEnds + printed.backTopLength;
  const pawOffsetM = (paw: { width: number }) => (printed.betweenPaws + paw.width) / 2;
  const body = { southOfAxisM: 0, bottomM: 0, shade: 1 };
  return [
    { id: "south-paw", fromPawTipsM: [0, printed.southPaw.length], widthM: printed.southPaw.width, southOfAxisM: pawOffsetM(printed.southPaw), bottomM: 0, topM: mean(printed.southPaw.heightAtChest, printed.southPaw.heightAtToes), shade: 1 },
    { id: "north-paw", fromPawTipsM: [printed.northPaw.shortOfSouthPaw, printed.northPaw.shortOfSouthPaw + printed.northPaw.length], widthM: printed.northPaw.width, southOfAxisM: -pawOffsetM(printed.northPaw), bottomM: 0, topM: mean(printed.northPaw.heightAtChest, printed.northPaw.heightAtToes), shade: 1 },
    { ...body, id: "elbows", fromPawTipsM: [guess.elbows.fromPawTips, guess.elbows.fromPawTips + guess.elbows.length], widthM: printed.acrossElbows, topM: guess.elbows.height },
    { ...body, id: "chest", fromPawTipsM: [chestAt, chestAt + guess.chestLength], widthM: printed.acrossChest, topM: chinM - printed.shouldersBelowChin },
    { ...body, id: "trunk", fromPawTipsM: [chestAt + guess.chestLength, backEnds], widthM: printed.waistAtBase, topM: printed.backHeight },
    { ...body, id: "haunches", fromPawTipsM: [printed.length - guess.haunches.shortOfRump - guess.haunches.length, printed.length - guess.haunches.shortOfRump], widthM: printed.acrossHaunches, topM: guess.haunches.height },
    { ...body, id: "rump", fromPawTipsM: [backEnds, printed.length], widthM: printed.acrossRumpTop, topM: guess.rumpHeight },
    { ...body, id: "neck", fromPawTipsM: [guess.mouthFromPawTips + 1, headEnds], widthM: guess.neckWidth, bottomM: chinM - printed.shouldersBelowChin, topM: chinM },
    { id: "face", fromPawTipsM: [guess.mouthFromPawTips, headdressAt], widthM: printed.faceWidth, southOfAxisM: 0, bottomM: chinM, topM: printed.height, shade: HEAD_SHADE },
    { id: "headdress", fromPawTipsM: [headdressAt, headEnds], widthM: printed.headWidth, southOfAxisM: 0, bottomM: chinM, topM: printed.height, shade: HEAD_SHADE },
  ];
}

/** The ten boxes of the massing, measured from the paw tips along a long axis that runs due west. */
export const SPHINX_PARTS: readonly SphinxPart[] = sphinxParts();

/** The Sphinx in walk metres: the tip of the south forepaw, on the long axis, and the boxes behind it. */
export type PlacedSphinx = { pawTips: PlanPoint; parts: readonly SphinxPart[] };

/** The Sphinx placed from the centre of the Great Pyramid as it stands in the walk. */
export function placeSphinx(khufuCentre: PlanPoint): PlacedSphinx {
  return { pawTips: inWalkFromKhufu(khufuCentre, fromSphinxGrid(SPHINX_PAW_TIPS_ON_GRID)), parts: SPHINX_PARTS };
}

/** A point of the statue's plan in walk metres: so far behind the paw tips and so far south of the long axis. */
export function sphinxPlanPoint({ pawTips }: PlacedSphinx, behindPawTipsM: number, southOfAxisM = 0): PlanPoint {
  return [pawTips[0] - behindPawTipsM, pawTips[1] + southOfAxisM];
}

const middleOf = ({ fromPawTipsM: [from, to] }: SphinxPart) => (from + to) / 2;

/** The boxes as blocks for the scene, standing on a floor at `floorM`. */
export function sphinxBlocks(sphinx: PlacedSphinx, floorM: number): Block[] {
  return sphinx.parts.map((part) => {
    const [east, south] = sphinxPlanPoint(sphinx, middleOf(part), part.southOfAxisM);
    return { centre: [east, floorM + (part.bottomM + part.topM) / 2, south], size: [part.fromPawTipsM[1] - part.fromPawTipsM[0], part.topM - part.bottomM, part.widthM], yawRad: 0, shade: part.shade };
  });
}

/** The four corners and the middle of one box on the plan. */
function partPlanPoints(sphinx: PlacedSphinx, part: SphinxPart): PlanPoint[] {
  const across = [part.southOfAxisM - part.widthM / 2, part.southOfAxisM + part.widthM / 2];
  return [sphinxPlanPoint(sphinx, middleOf(part), part.southOfAxisM), ...part.fromPawTipsM.flatMap((behind) => across.map((south) => sphinxPlanPoint(sphinx, behind, south)))];
}

/**
 * The level the boxes stand on: the lowest ground under any corner or middle of a box, so that none hangs in the air
 * on a ground that slopes. The 15 m ground does not show the hollow the statue sits in.
 */
export function sphinxFloorLevelM(sphinx: PlacedSphinx, groundAt: (east: number, south: number) => number): number {
  return Math.min(...sphinx.parts.flatMap((part) => partPlanPoints(sphinx, part)).map(([east, south]) => groundAt(east, south)));
}

const LOOK_HEIGHT_M = 1.6;
/** [EST] The card shows this far beyond each end, and to a flyer this far above the floor; the gold ring floats this far over the head. */
const CARD_BEYOND_END_M = 10;
const CARD_REACH_HEIGHT_M = 60;
const MARKER_ABOVE_HEAD_M = 8;

/** Where the Sphinx's card shows, on a floor of y = 0: round its middle, with the ring over its head. */
export function sphinxLandmarkPlace(sphinx: PlacedSphinx): LandmarkPlace {
  const [east, south] = sphinxPlanPoint(sphinx, SPHINX_PRINTED_M.length / 2);
  const [headEast] = sphinxPlanPoint(sphinx, middleOf(sphinx.parts.find((part) => part.id === "headdress")!));
  return {
    positionM: [east, LOOK_HEIGHT_M, south],
    markerM: [headEast, SPHINX_PRINTED_M.height + MARKER_ABOVE_HEAD_M, south],
    rangeM: SPHINX_PRINTED_M.length / 2 + CARD_BEYOND_END_M,
    surrounds: true,
    reachHeightM: CARD_REACH_HEIGHT_M,
  };
}

/** [EST] Where a "Show me" would stand the walker: this far east of the paw tips and north of the long axis, looking at the head this high above the floor. */
const VIEW_FROM = { eastOfPawTipsM: 7, northOfAxisM: 21, lookAboveFloorM: 10 } as const;

/**
 * A place to see the Sphinx from, three-quarters on from the north-east, clear of both temples' outlines. A camera
 * position chosen by eye, never a find. `floorM` is the level the boxes stand on.
 */
export function sphinxViewpoint(sphinx: PlacedSphinx, floorM: number): LayerViewpoint {
  const [standEast, standSouth] = sphinxPlanPoint(sphinx, -VIEW_FROM.eastOfPawTipsM, -VIEW_FROM.northOfAxisM);
  const [headEast, headSouth] = sphinxPlanPoint(sphinx, SPHINX_ESTIMATED_M.mouthFromPawTips + SPHINX_PRINTED_M.headLength / 2);
  return { standAt: [standEast, standSouth], lookAt: [headEast, floorM + VIEW_FROM.lookAboveFloorM, headSouth] };
}

export const SPHINX_LICENCE_URL = "https://creativecommons.org/licenses/by-sa/4.0/";
const LEHNER = "Lehner 1991, Archaeology of an Image: The Great Sphinx of Giza (PhD dissertation, Yale University; Zenodo edition of 2018, CC BY-SA 4.0)";
export const LEHNER_ONLINE = "https://doi.org/10.5281/zenodo.1203620";

export const GIZA_SPHINX_SOURCES = {
  lehnerSphinx: { label: `${LEHNER}, §5.3 to §5.10, pp. 185 to 212, with Figs 1.5, 4.1 and 5.5`, url: LEHNER_ONLINE, licenceUrl: SPHINX_LICENCE_URL },
  lehnerSetting: { label: `${LEHNER}, §1.4 and chapter 4, pp. 25 and 147 to 156, with Figs 1.5 and 4.1`, url: LEHNER_ONLINE, licenceUrl: SPHINX_LICENCE_URL },
} as const satisfies Record<string, ModelSource>;
