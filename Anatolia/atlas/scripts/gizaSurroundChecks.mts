/**
 * Checks of what the Giza walk shows around the pyramids: the Sphinx as a massing, the Sphinx Temple, the valley
 * temple of the Second Pyramid and its causeway as outlines, and the three small pyramids south of the Third as
 * solids. Each size against its printed figure, each place inside the walk radius and clear of the pyramids, each
 * card sourced, and what stops a walker. They read the committed ground window from disk.
 * `gizaWalkChecks.mts` can run them; alone, from Anatolia/atlas: node --experimental-strip-types scripts/gizaSurroundChecks.mts
 */

import { readFileSync } from "node:fs";
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import type { PlanPoint } from "../lib/walk/enclosureModel.ts";
import type { GroundStrip } from "../lib/walk/gizaBoatPits.ts";
import type { GizaTerrain } from "../lib/walk/gizaTerrain.ts";
import type { Vec3 } from "../lib/walk/walkMovement.ts";

// The walk library files import each other without an extension; teach Node to add it. Harmless when already taught.
register(`data:text/javascript,${encodeURIComponent(`
  export function resolve(specifier, context, next) {
    const bare = specifier.startsWith(".") && !specifier.slice(specifier.lastIndexOf("/")).includes(".");
    return next(bare ? specifier + ".ts" : specifier, context);
  }
`)}`);
const { sphinxSurface } = await import("../lib/walk/gizaSphinxSurface.ts");
const { withSphinxFloor } = await import("../lib/walk/gizaSphinxFloor.ts");
const { pitCrossSections, pitLengthM, pitOutline } = await import("../lib/walk/gizaBoatPits.ts");
const { GIZA_MODEL, gizaPyramids } = await import("../lib/walk/gizaModel.ts");
const { GIZA_SOUTHERN_QUEENS, REISNER_GAP_A_TO_B_M } = await import("../lib/walk/gizaSouthernQueens.ts");
const { SPHINX_ID, SPHINX_LICENCE_URL, SPHINX_PARTS, SPHINX_PRINTED_M, sphinxBlocks, sphinxFloorLevelM, sphinxPlanPoint, sphinxViewpoint } = await import("../lib/walk/gizaSphinx.ts");
const { KHAFRE_CAUSEWAY_FIGURES, KHAFRE_CAUSEWAY_ID, KHAFRE_VALLEY_TEMPLE_ID, SPHINX_PRECINCT_PUBLISHED, SPHINX_TEMPLE_ID } = await import("../lib/walk/gizaSphinxPrecinct.ts");
const { GIZA_SURROUND_LANDMARKS } = await import("../lib/walk/gizaSurroundLandmarks.ts");
const { GIZA_SURROUND_NOTE, GIZA_SURROUND_SOURCES, gizaSurroundGroundLevelsM, gizaSurroundLandmarkPlaces, gizaSurroundings } = await import("../lib/walk/gizaSurroundings.ts");
const { decodeGizaHeight, heightAt, readGizaTerrainRecord } = await import("../lib/walk/gizaTerrain.ts");
const { nearestLandmark, placeOnModel } = await import("../lib/walk/landmarks.ts");
const { modelObstacles } = await import("../lib/walk/modelObstacles.ts");
const { moveLimits, standingAt } = await import("../lib/walk/walkMovement.ts");
const { WALKER_RADIUS_M, obstructedBy } = await import("../lib/walk/walkObstacles.ts");
const { walkScaleOf } = await import("../lib/walk/walkScale.ts");
const { endOf, isClearOf, journey } = await import("./walkCheckKit.mts");

type Outcome = readonly [label: string, passed: boolean];

const EYE_M = 1.65;
const LOOK_NORTH: Vec3 = [0, 0, -1];
const FOOT_M = 0.3048;
/** A shape is clear of a pyramid when it is this far outside its square, and inside the walk when this far from the edge. */
const CLEAR_OF_FOOTPRINT_M = 1;
const INSIDE_RADIUS_BY_M = 10;

const near = (a: number, b: number, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;
const apart = (first: PlanPoint, second: PlanPoint) => Math.hypot(first[0] - second[0], first[1] - second[1]);
const field = GIZA_MODEL.pyramidField!;
const footprints = [...field.pyramids, ...(field.firstBuiltOnly ?? [])];
const pyramidOf = (id: string) => field.pyramids.find((pyramid) => pyramid.id === id)!;
const outsideFootprints = ([east, south]: PlanPoint) => footprints.every(({ centre, casingBaseM }) => Math.max(Math.abs(east - centre[0]), Math.abs(south - centre[1])) > casingBaseM / 2 + CLEAR_OF_FOOTPRINT_M);
const insideWalk = (point: PlanPoint) => Math.hypot(...point) + INSIDE_RADIUS_BY_M < GIZA_MODEL.walkRadiusM;
const middleOf = ({ axis: [from, to] }: GroundStrip): PlanPoint => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
const sentences = (text: string) => text.split(/(?<=[.″])\s+(?=[A-Z])/).length;

const all = gizaSurroundings(gizaPyramids());
const khufu = pyramidOf("khufu");
const stripOf = (id: string) => all.outlines.find(({ strip }) => strip.id === id)!.strip;
const cardOf = (id: string) => GIZA_SURROUND_LANDMARKS.find((landmark) => landmark.id === id);
/** The model with these places among its own, as the walk will have it once they are wired in. */
const modelWithPlaces = { ...GIZA_MODEL, pyramidField: { ...field, landmarkPlaces: { ...field.landmarkPlaces, ...gizaSurroundLandmarkPlaces(all) } } };
const placed = placeOnModel(GIZA_SURROUND_LANDMARKS, modelWithPlaces);
const cardAt = ([east, south]: PlanPoint, heightM = EYE_M) => nearestLandmark(placed, [east, heightM, south], LOOK_NORTH)?.landmark.id ?? null;

function committedTerrain(): GizaTerrain {
  const file = (name: string) => readFileSync(new URL(`../public/walk/giza/${name}`, import.meta.url));
  const record = readGizaTerrainRecord(JSON.parse(file("terrain.json").toString("utf8")));
  const bytes = file("height.u16");
  return { ...record, metres: decodeGizaHeight(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, record) };
}

/** True when the point lies inside a four-cornered outline whose corners go round it one way. */
function insideOutline(corners: readonly PlanPoint[], [east, south]: PlanPoint): boolean {
  const turns = corners.map(([fromEast, fromSouth], index) => {
    const [toEast, toSouth] = corners[(index + 1) % corners.length];
    return (toEast - fromEast) * (south - fromSouth) - (toSouth - fromSouth) * (east - fromEast);
  });
  return turns.every((turn) => turn >= 0) || turns.every((turn) => turn <= 0);
}

/** The four corners of each box of the Sphinx on the plan. */
function sphinxCorners(): PlanPoint[] {
  return SPHINX_PARTS.flatMap(({ fromPawTipsM: [from, to], widthM, southOfAxisM }) =>
    [from, to].flatMap((behind) => [-widthM / 2, widthM / 2].map((across) => sphinxPlanPoint(all.sphinx, behind, southOfAxisM + across))),
  );
}

/** The boxes against the sizes Lehner prints. */
function sphinxFigureChecks(): Outcome[] {
  const printed = SPHINX_PRINTED_M;
  const part = (id: string) => SPHINX_PARTS.find((candidate) => candidate.id === id)!;
  const lengthOf = (id: string) => part(id).fromPawTipsM[1] - part(id).fromPawTipsM[0];
  const ends = SPHINX_PARTS.flatMap((candidate) => candidate.fromPawTipsM);
  const chinM = printed.height - printed.headHeight;
  return [
    ["the Sphinx has ten reference boxes, 72.55 m from the paw tips to the tail and 20.22 m high, as Lehner prints", SPHINX_PARTS.length === 10 && near(Math.min(...ends), 0) && near(Math.max(...ends), 72.55) && near(Math.max(...SPHINX_PARTS.map((candidate) => candidate.topM)), 20.22)],
    ["widest across the haunches, 19.10 m; 18.50 m across the elbows, 12.70 m across the chest, 10 m at the waist", near(Math.max(...SPHINX_PARTS.map((candidate) => candidate.widthM)), 19.1) && part("haunches").widthM === 19.1 && part("elbows").widthM === 18.5 && part("chest").widthM === 12.7 && part("trunk").widthM === 10],
    ["the back is 12.38 m high and ends 28.85 m behind the head; the body runs 55 m from chest to tail", near(part("trunk").topM, 12.38) && near(part("trunk").fromPawTipsM[1] - part("headdress").fromPawTipsM[1], 28.85) && near(72.55 - part("chest").fromPawTipsM[0], 55)],
    ["the chest begins between the printed ends of the paws and the 18 m to its bare rock", part("chest").fromPawTipsM[0] > printed.southPaw.length && part("chest").fromPawTipsM[0] < 18],
    ["the forepaws are 17.05 m and 17.40 m long, 5.70 m and 5.50 m wide, 3.50 m apart, the south one 0.26 m further east", near(lengthOf("south-paw"), 17.05) && near(lengthOf("north-paw"), 17.4) && part("south-paw").widthM === 5.7 && part("north-paw").widthM === 5.5 && near(part("south-paw").southOfAxisM - 5.7 / 2 - (part("north-paw").southOfAxisM + 5.5 / 2), 3.5) && near(part("north-paw").fromPawTipsM[0], 0.26)],
    ["each paw is as high as the mean of its two printed heights, and lower than the elbows behind it", near(part("south-paw").topM, (3.37 + 2.3) / 2) && near(part("north-paw").topM, (3.5 + 2.34) / 2) && part("elbows").topM > part("north-paw").topM],
    ["the head is 10.30 m wide with its headdress, 4.45 m across the face, 9.78 m long and 5.88 m high from the chin", part("headdress").widthM === 10.3 && part("face").widthM === 4.45 && near(part("headdress").fromPawTipsM[1] - part("face").fromPawTipsM[0], 9.78) && near(part("face").topM - part("face").bottomM, 5.88) && near(lengthOf("face"), 3)],
    ["the shoulders are 3.15 m below the chin, and nothing hangs in the air: neck on chest, head on neck", near(chinM - part("chest").topM, 3.15) && near(part("neck").bottomM, part("chest").topM) && near(part("neck").topM, chinM) && near(part("face").bottomM, chinM) && SPHINX_PARTS.filter((candidate) => candidate.bottomM === 0).length === 7],
    ["only the head is darker than the body, and every box has a size", SPHINX_PARTS.every((candidate) => (candidate.shade < 1) === ["face", "headdress"].includes(candidate.id) && candidate.topM > candidate.bottomM && candidate.fromPawTipsM[1] > candidate.fromPawTipsM[0] && candidate.widthM > 0)],
  ];
}

/** Where the Sphinx stands among the pyramids and on the ground. */
function sphinxPlaceChecks(terrain: GizaTerrain): Outcome[] {
  const ground = (east: number, south: number) => heightAt(terrain, east, south);
  const corners = sphinxCorners();
  const floorM = sphinxFloorLevelM(all.sphinx, ground);
  const blocks = sphinxBlocks(all.sphinx, floorM);
  const middle = sphinxPlanPoint(all.sphinx, 72.55 / 2);
  const khafre = pyramidOf("khafre");
  const khufuSouthEastCorner: PlanPoint = [khufu.centre[0] + khufu.casingBaseM / 2, khufu.centre[1] + khufu.casingBaseM / 2];
  const sunkM = corners.map(([east, south]) => ground(east, south) - floorM);
  return [
    ["the paw tips are 436 m south and 357.4 m east of the Great Pyramid's centre, the reading off Lehner's plans", near(all.sphinx.pawTips[1] - khufu.centre[1], 436, 1e-6) && near(all.sphinx.pawTips[0] - khufu.centre[0], 357.4, 1e-6)],
    ["which is about 500 m east of the Second Pyramid and about 400 m south-east of the Great Pyramid, as his text says", near(middle[0] - (khafre.centre[0] + khafre.casingBaseM / 2), 500, 60) && near(apart(middle, khufuSouthEastCorner), 400, 40)],
    ["it lies due east and west, the head toward the east", blocks.every((block) => block.yawRad === 0) && blocks[8].centre[0] > blocks[4].centre[0] && blocks[6].centre[0] < blocks[4].centre[0]],
    ["every corner is inside the walk radius and clear of every pyramid", corners.every((corner) => insideWalk(corner) && outsideFootprints(corner))],
    ["it stands on the lowest ground under it, so no box hangs in the air", sunkM.every((sunk) => sunk > -1e-6) && blocks.every((block) => block.centre[1] - block.size[1] / 2 >= floorM - 1e-9)],
    ["in the unmodified grid the slope would bury the western end by 4 to 9 m, less than the back's 12.38 m", Math.max(...sunkM) > 4 && Math.max(...sunkM) < 9],
    ["its floor is 35 to 45 m below the Great Pyramid's base, as the plateau falls to the east", near(terrain.baseOffsetM.khufu - floorM, 40, 5)],
  ];
}

/** The two temples against Lehner's and Petrie's figures. */
function templeChecks(): Outcome[] {
  const published = SPHINX_PRECINCT_PUBLISHED;
  const [sphinxTemple, valleyTemple] = [stripOf(SPHINX_TEMPLE_ID), stripOf(KHAFRE_VALLEY_TEMPLE_ID)];
  const depthOf = (strip: GroundStrip) => strip.endWidthsM[0];
  const axisSouthOfSphinxM = middleOf(sphinxTemple)[1] - all.sphinx.pawTips[1];
  const westWallEast = middleOf(sphinxTemple)[0] - depthOf(sphinxTemple) / 2;
  return [
    ["each temple is within a metre of Lehner's 45 m from east to west", [sphinxTemple, valleyTemple].every((strip) => near(depthOf(strip), published.templesTogetherM.eastToWest, 1))],
    ["together they span about 102 m from north to south, inside his 120 m, with a passage 3 to 7 m wide between them", near(valleyTemple.axis[1][1] - sphinxTemple.axis[0][1], 102.1, 0.5) && valleyTemple.axis[1][1] - sphinxTemple.axis[0][1] < published.templesTogetherM.northToSouth && valleyTemple.axis[0][1] - sphinxTemple.axis[1][1] > 3 && valleyTemple.axis[0][1] - sphinxTemple.axis[1][1] < 7],
    ["the Sphinx Temple is about 50.2 m from north to south, its axis 6.6 m south of the Sphinx's: within a metre of the printed 7.35 m", near(pitLengthM(sphinxTemple), 50.15, 0.05) && near(axisSouthOfSphinxM, 6.6, 0.1) && near(axisSouthOfSphinxM, published.templeAxisSouthOfSphinxM, 1)],
    ["it stands in front of the Sphinx, its back wall 5 to 12 m east of the paw tips", westWallEast - all.sphinx.pawTips[0] > 5 && westWallEast - all.sphinx.pawTips[0] < 12],
    ["the valley temple is about 45.1 m by 47.2 m, each within 5 m of Petrie's 140 ft, and south of the Sphinx Temple in line with it", near(depthOf(valleyTemple), 45.1, 0.05) && near(pitLengthM(valleyTemple), 47.2, 0.05) && [depthOf(valleyTemple), pitLengthM(valleyTemple)].every((side) => near(side, 140 * FOOT_M, 5)) && near(published.valleyTempleSideM, 42.67, 0.01) && near(middleOf(valleyTemple)[0], middleOf(sphinxTemple)[0], 0.5)],
    ["each outline is four square corners", [sphinxTemple, valleyTemple].every((strip) => pitOutline(strip).length === 4 && near(apart(pitOutline(strip)[0], pitOutline(strip)[2]), Math.hypot(depthOf(strip), pitLengthM(strip)), 1e-6))],
  ];
}

/** The causeway against Nell and Ruggles's figures, and where it runs. */
function causewayChecks(): Outcome[] {
  const published = SPHINX_PRECINCT_PUBLISHED;
  const causeway = stripOf(KHAFRE_CAUSEWAY_ID);
  const valleyTemple = stripOf(KHAFRE_VALLEY_TEMPLE_ID);
  const [[lowerEast, lowerSouth], [upperEast, upperSouth]] = causeway.axis;
  const climbsDeg = (Math.atan2(lowerSouth - upperSouth, lowerEast - upperEast) * 180) / Math.PI;
  const khafre = pyramidOf("khafre");
  const northWestCorner: PlanPoint = [middleOf(valleyTemple)[0] - valleyTemple.endWidthsM[0] / 2, valleyTemple.axis[0][1]];
  const [edgeFrom, edgeTo] = [pitCrossSections(causeway, 600)[0], pitCrossSections(causeway, 600)[1]].map((cut) => (cut[0][1] < cut[1][1] ? cut[0] : cut[1]));
  const northOfEdgeM = ([east, south]: PlanPoint) => ((edgeTo[0] - edgeFrom[0]) * (south - edgeFrom[1]) - (edgeTo[1] - edgeFrom[1]) * (east - edgeFrom[0])) / 495;
  return [
    ["the causeway is 495 m long and 8.29 m wide, as Nell and Ruggles print, and longer than Petrie's quarter of a mile", near(pitLengthM(causeway), 495, 1e-6) && causeway.endWidthsM.every((width) => width === 8.29) && KHAFRE_CAUSEWAY_FIGURES.lengthM > published.causewayOverM && near(published.causewayOverM, 402.3, 0.1)],
    ["it climbs 13°26′ north of due west, within a quarter of a degree of Lehner's 13°41′ and of the southern edge's 13°33′", near(climbsDeg, 13 + 26 / 60, 1e-6) && Object.values(published.causewayOtherDirectionsDeg).every((other) => near(climbsDeg, other, 0.26))],
    ["its lower end is on the valley temple's west wall, within 10 m of the north-west corner", near(lowerEast, northWestCorner[0], 0.2) && lowerSouth > northWestCorner[1] && apart([lowerEast, lowerSouth], northWestCorner) < 10],
    ["its upper end is 80 to 160 m east of the Second Pyramid's base and within 30 m of that pyramid's east-west axis", upperEast - (khafre.centre[0] + khafre.casingBaseM / 2) > 80 && upperEast - (khafre.centre[0] + khafre.casingBaseM / 2) < 160 && near(upperSouth, khafre.centre[1], 30)],
    ["it passes south of the Sphinx, 5 to 25 m from its nearest corner", Math.abs(Math.min(...sphinxCorners().map(northOfEdgeM).map(Math.abs)) - 15) < 10 && sphinxCorners().every((corner) => Math.sign(northOfEdgeM(corner)) === Math.sign(northOfEdgeM(sphinxCorners()[0])))],
  ];
}

/** The three flat shapes on the walk's ground, and their cards. */
function outlinePlaceChecks(terrain: GizaTerrain): Outcome[] {
  const strips = all.outlines.map(({ strip }) => strip);
  const cuts = strips.flatMap((strip) => pitCrossSections(strip, 3).flat());
  const levels = gizaSurroundGroundLevelsM(all, (east, south) => heightAt(terrain, east, south));
  return [
    ["three flat shapes are drawn: two temples and a causeway", all.outlines.map(({ strip, kind }) => `${strip.id}:${kind}`).join() === `${SPHINX_TEMPLE_ID}:temple,${KHAFRE_VALLEY_TEMPLE_ID}:temple,${KHAFRE_CAUSEWAY_ID}:causeway`],
    ["every part of each is inside the walk radius and clear of every pyramid", cuts.every((point) => insideWalk(point) && outsideFootprints(point))],
    ["each lies on the committed ground, the temples lower than the causeway's middle", strips.every((strip) => Number.isFinite(levels[strip.id])) && levels[SPHINX_TEMPLE_ID] < levels[KHAFRE_CAUSEWAY_ID] && levels[KHAFRE_VALLEY_TEMPLE_ID] < levels[KHAFRE_CAUSEWAY_ID]],
    ["neither temple's outline touches the Sphinx", sphinxCorners().every((corner) => strips.slice(0, 2).every((strip) => !insideOutline(pitOutline(strip), corner)))],
    ["standing in the middle of each shows its card, and a flyer 300 m up gets none", strips.every((strip) => cardAt(middleOf(strip)) === strip.id && cardAt(middleOf(strip), 300) === null)],
    ["the temples' cards say what is not drawn, and the causeway's gives all three printed directions and widths", ["no wall, pillar or court is drawn", "44.7 m", "7.35 m"].every((words) => cardOf(SPHINX_TEMPLE_ID)?.description.includes(words)) && ["140 ft", "45.1 m", "nothing is given a height"].every((words) => cardOf(KHAFRE_VALLEY_TEMPLE_ID)?.description.includes(words)) && ["495 m", "8.29 m", "13°26′", "13°41′", "15 ft", "15 m out"].every((words) => cardOf(KHAFRE_CAUSEWAY_ID)?.description.includes(words))],
  ];
}

/** The three small pyramids south of the Third against Perring's figures. */
function queenFigureChecks(): Outcome[] {
  const [eastern, middle, western] = all.southernQueens;
  const stacked = all.southernQueens.every(({ stages }) => stages.every((stage, index) => near(stage.bottomM, index === 0 ? 0 : stages[index - 1].topM) && stage.topM > stage.bottomM && (index === 0 || stage.bottomSideM < stages[index - 1].topSideM)));
  const easternSlopeDeg = (Math.atan2(eastern.heightM, (eastern.stages[0].bottomSideM - eastern.stages[0].topSideM) / 2) * 180) / Math.PI;
  return [
    ["three small pyramids are drawn: the eastern 138 ft square and 83 ft 4 in high, the other two 102 ft 6 in and 69 ft 6 in", all.southernQueens.length === 3 && near(eastern.baseM, 138 * FOOT_M) && near(eastern.heightM, (83 + 4 / 12) * FOOT_M) && [middle, western].every((queen) => near(queen.baseM, 102.5 * FOOT_M) && near(queen.heightM, 69.5 * FOOT_M))],
    ["the eastern is one solid narrowing to a top 14 ft square, within 2° of Perring's 52°15′", eastern.stages.length === 1 && near(eastern.stages[0].topSideM, 14 * FOOT_M) && near(easternSlopeDeg, 52.25, 2)],
    ["the other two are four steps of 17 ft 3 in, 19 ft 6 in, 19 ft 6 in and 13 ft 3 in, the highest 23 ft 4 in square", [middle, western].every(({ stages }) => stages.map((stage) => (stage.topM - stage.bottomM) / FOOT_M).every((feet, step) => near(feet, [17.25, 19.5, 19.5, 13.25][step], 1e-9)) && near(stages[3].topSideM, (23 + 4 / 12) * FOOT_M) && stages.every((stage) => stage.bottomSideM === stage.topSideM))],
    ["the stages of each stack without a gap, each narrower than the one below", stacked],
    ["the figures file gives the same three in the same order", GIZA_SOUTHERN_QUEENS.map((queen) => queen.id).join() === all.southernQueens.map((queen) => queen.id).join()],
  ];
}

/** Where the three small pyramids stand, and that the ground under them carries no mound. */
function queenPlaceChecks(terrain: GizaTerrain): Outcome[] {
  const [eastern, middle, western] = all.southernQueens;
  const menkaure = pyramidOf("menkaure");
  const cornersOf = ({ centre, baseM }: (typeof all.southernQueens)[number]): PlanPoint[] => [-1, 1].flatMap((east) => [-1, 1].map((south): PlanPoint => [centre[0] + (east * baseM) / 2, centre[1] + (south * baseM) / 2]));
  const groundSpreadM = (queen: (typeof all.southernQueens)[number]) => { const levels = [queen.centre, ...cornersOf(queen)].map(([east, south]) => heightAt(terrain, east, south)); return Math.max(...levels) - Math.min(...levels); };
  const gapM = eastern.centre[0] - eastern.baseM / 2 - (middle.centre[0] + middle.baseM / 2);
  return [
    ["they stand in a row south of the Third Pyramid, the eastern first, 15 m and more from its base", [eastern, middle, western].every((queen) => queen.centre[1] - queen.baseM / 2 - (menkaure.centre[1] + menkaure.casingBaseM / 2) > 15 && queen.centre[1] === eastern.centre[1]) && eastern.centre[0] > middle.centre[0] && middle.centre[0] > western.centre[0]],
    ["no two overlap, and the eastern two are within 4 m of Reisner's 10.15 m apart", gapM > 0 && middle.centre[0] - western.centre[0] > middle.baseM && near(gapM, REISNER_GAP_A_TO_B_M, 4)],
    ["every corner is inside the walk radius and clear of every pyramid", all.southernQueens.flatMap(cornersOf).every((corner) => insideWalk(corner) && outsideFootprints(corner))],
    ["the committed ground carries no mound under any of them: it varies by less than 3 m across each base", all.southernQueens.every((queen) => groundSpreadM(queen) < 3)],
    ["standing at the foot of each shows its card, and not the Third Pyramid's", all.southernQueens.every((queen) => cardAt([queen.centre[0], queen.centre[1] + queen.baseM / 2 + 3]) === queen.id)],
  ];
}

/** The cards, the sources and the place to see the Sphinx from. */
function cardChecks(terrain: GizaTerrain): Outcome[] {
  const ground = (east: number, south: number) => heightAt(terrain, east, south);
  const floorM = sphinxFloorLevelM(all.sphinx, ground);
  const { standAt, lookAt } = sphinxViewpoint(all.sphinx, floorM);
  const stand: PlanPoint = [standAt[0], standAt[1]];
  const eye = standingAt(moveLimits(EYE_M, GIZA_MODEL.walkRadiusM, ground), stand[0], stand[1]);
  const sphinxCard = cardOf(SPHINX_ID);
  const beside = sphinxPlanPoint(all.sphinx, 40, 15);
  return [
    ["seven cards, each with a source on the web, a place, and two to four sentences", GIZA_SURROUND_LANDMARKS.length === 7 && placed.length === 7 && GIZA_SURROUND_LANDMARKS.every((landmark) => landmark.source.url.startsWith("https://") && landmark.source.label.length > 10 && landmark.placeId === landmark.id && [2, 3, 4].includes(sentences(landmark.description)))],
    ["every card that rests on Lehner names the share-alike licence, and the note says what is approximate", GIZA_SURROUND_LANDMARKS.filter((landmark) => landmark.source.label.includes("Lehner")).length === 3 && GIZA_SURROUND_LANDMARKS.filter((landmark) => landmark.source.label.includes("Lehner")).every((landmark) => landmark.source.label.includes("CC BY-SA 4.0") && landmark.source.licenceUrl === SPHINX_LICENCE_URL) && GIZA_SURROUND_SOURCES.length === 5 && GIZA_SURROUND_NOTE.includes("approximate")],
    ["the Sphinx's card gives its printed sizes and says what is estimated and what is omitted", sphinxCard !== undefined && ["72.55 m", "20.22 m", "19.10 m", "facial relief", "estimates", "hollow"].every((words) => sphinxCard.description.includes(words))],
    ["standing beside the Sphinx shows its card; a flyer just over its head still gets it; one 300 m up does not", cardAt(beside) === SPHINX_ID && cardAt(sphinxPlanPoint(all.sphinx, 26), 40) === SPHINX_ID && cardAt(beside, 300) === null],
    ["no card of these shows at the walker's start", cardAt([0, 0]) === null],
    ["the place to see the Sphinx from is on the committed ground, inside the walk radius and outside every outline and pyramid", near(eye[1], ground(stand[0], stand[1]) + EYE_M) && insideWalk(stand) && outsideFootprints(stand) && all.outlines.every(({ strip }) => !insideOutline(pitOutline(strip), stand))],
    ["from there the head is 30 to 40 m off to the south-west, and the view centres on the shoulders", lookAt[0] < stand[0] && lookAt[2] > stand[1] && apart(stand, [lookAt[0], lookAt[2]]) > 30 && apart(stand, [lookAt[0], lookAt[2]]) < 40 && lookAt[1] - floorM > 9 && lookAt[1] - floorM < 12.38],
  ];
}

/** What stops a walker: the Sphinx's boxes that stand on its floor and the bases of the three small pyramids. */
function obstacleChecks(terrain: GizaTerrain): Outcome[] {
  const ground = (east: number, south: number) => heightAt(terrain, east, south);
  const obstacles = modelObstacles(GIZA_MODEL);
  const limits = moveLimits(EYE_M, GIZA_MODEL.walkRadiusM, ground, obstructedBy(obstacles, ground), walkScaleOf(GIZA_MODEL));
  const trunk = SPHINX_PARTS.find((part) => part.id === "trunk")!;
  // Beside the waist, where the trunk is the only box: its south face is half the waist's 10 m from the long axis.
  const besideWaist = sphinxPlanPoint(all.sphinx, 37, 40);
  const waistFaceSouth = all.sphinx.pawTips[1] + trunk.widthM / 2;
  const southOf = ({ centre, baseM }: (typeof all.southernQueens)[number]): PlanPoint => [centre[0], centre[1] + baseM / 2 + 30];
  const { standAt } = sphinxViewpoint(all.sphinx, sphinxFloorLevelM(all.sphinx, ground));
  return [
    ["thirteen footprints stop a walker: the three pyramids, the seven boxes of the Sphinx that stand on its floor, and the three small pyramids", obstacles.length === 13 && field.obstacles.length === 13],
    ["a walker heading north at each small pyramid is stopped at its base, and stays clear of every footprint on the way", all.southernQueens.every((queen) => { const path = journey(limits, southOf(queen), LOOK_NORTH, 20); return path.every((point) => isClearOf(obstacles, point)) && near(endOf(path)[1], queen.centre[1] + queen.baseM / 2 + WALKER_RADIUS_M, 0.3); })],
    ["a flyer on the same course passes over each", all.southernQueens.every((queen) => endOf(journey(limits, southOf(queen), LOOK_NORTH, 20, "fly"))[1] < queen.centre[1] - queen.baseM / 2)],
    ["a walker heading north at the Sphinx's waist is stopped at its south side, and a flyer passes over its back", near(endOf(journey(limits, besideWaist, LOOK_NORTH, 20))[1], waistFaceSouth + WALKER_RADIUS_M, 0.3) && endOf(journey(limits, besideWaist, LOOK_NORTH, 20, "fly"))[1] < all.sphinx.pawTips[1] - trunk.widthM / 2],
    ["the place to see the Sphinx from and the walker's start are free", isClearOf(obstacles, [standAt[0], standAt[1]]) && isClearOf(obstacles, [0, 0])],
  ];
}

function surfaceChecks(original: GizaTerrain, level: GizaTerrain): Outcome[] {
  const { positions, triangles, colours } = sphinxSurface();
  const axis = (k: number) => positions.filter((_, i) => i % 3 === k);
  const x = axis(0), y = axis(1), z = axis(2);
  const floor = sphinxFloorLevelM(all.sphinx, (a, b) => heightAt(original, a, b));
  const [east, south] = all.sphinx.pawTips;
  return [
    ["the visible statue spans the published length and height", near(Math.min(...x), -72.55) && near(Math.max(...x), 0) && near(Math.min(...y), 0) && near(Math.max(...y), 20.22)],
    ...[-1, 1].map((side): Outcome => {
      const paw = side > 0 ? SPHINX_PRINTED_M.southPaw : SPHINX_PRINTED_M.northPaw;
      const front = side > 0 ? 0 : SPHINX_PRINTED_M.northPaw.shortOfSouthPaw;
      const toes = x.flatMap((v, i) => v > -3 && z[i] * side > 0 ? [i] : []);
      const edges = toes.map(i => z[i] * side);
      return [`paw on side ${side} retains its reach, width, toe height and clear gap`,
        near(Math.max(...toes.map(i => x[i])), -front) && near(Math.min(...edges), SPHINX_PRINTED_M.betweenPaws / 2)
        && near(Math.max(...edges) - Math.min(...edges), paw.width) && near(Math.max(...toes.map(i => y[i])), paw.heightAtToes, 0.02)];
    }),
    ["the statue lies within the haunch width", z.every(v => Math.abs(v) <= 19.1 / 2)],
    ["the surface has finite shaded vertices and valid indices", positions.every(Number.isFinite) && colours.length === positions.length && colours.every(Number.isFinite) && triangles.length % 3 === 0 && triangles.every(i => Number.isInteger(i) && i >= 0 && i < x.length)],
    ["the displayed ground supports both ends of the Sphinx", x.every((v, i) => y[i] > 0 || near(heightAt(level, east + v, south + z[i]), floor, 0.001))],
    ["levelling leaves the start and original grid alone", near(heightAt(level, 0, 0), heightAt(original, 0, 0)) && heightAt(original, east - 70, south) > floor + 4],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function gizaSurroundChecks(): Outcome[] {
  const original = committedTerrain();
  const terrain = withSphinxFloor(original, all.sphinx);
  return [...surfaceChecks(original, terrain), ...sphinxFigureChecks(), ...sphinxPlaceChecks(original), ...templeChecks(), ...causewayChecks(), ...outlinePlaceChecks(terrain), ...queenFigureChecks(), ...queenPlaceChecks(terrain), ...cardChecks(terrain), ...obstacleChecks(terrain)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outcomes = gizaSurroundChecks();
  const failures = outcomes.filter(([, passed]) => !passed);
  for (const [label] of failures) console.error("FAIL", label);
  console.log(JSON.stringify({ ok: failures.length === 0, checks: outcomes.length, failed: failures.length }));
  process.exit(failures.length === 0 ? 0 : 1);
}
