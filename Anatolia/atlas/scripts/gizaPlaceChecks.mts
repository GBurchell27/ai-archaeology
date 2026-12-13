/**
 * Checks of what the Giza walk places on its ground besides pyramids: the three rock-cut trenches east of the Great
 * Pyramid and the bed of the basalt pavement between them, drawn as outlines, and the place "Show me" stands the
 * walker for the layer of casing as first built.
 * They read the committed ground window from disk. `gizaWalkChecks.mts` runs them.
 */

import { readFileSync } from "node:fs";
import type { PlanPoint } from "../lib/walk/enclosureModel.ts";
import { BASALT_PAVEMENT_PRINTED_CORNERS, BASALT_PAVEMENT_PUBLISHED_M } from "../lib/walk/gizaBasaltPavement.ts";
import { BOAT_PIT_PUBLISHED_LENGTHS_M, boatPitGroundLevelsM, fromEastSide, marksApartM, pitCrossSections, pitLengthM, pitOutline, type BoatPit, type GroundStrip } from "../lib/walk/gizaBoatPits.ts";
import { MORTUARY_ID, OSIRIS_ID, OSIRIS_LEVELS, OSIRIS_PARTS } from "../lib/walk/gizaCausewaySites.ts";
import { gizaSurroundings } from "../lib/walk/gizaSurroundings.ts";
import { GIZA_LANDMARKS } from "../lib/walk/gizaLandmarks.ts";
import { GIZA_MODEL, OSIRIS_CENTRE, gizaBasaltPavement, gizaBoatPits, gizaGroundOutlines } from "../lib/walk/gizaModel.ts";
import { decodeGizaHeight, heightAt, readGizaTerrainRecord, type GizaTerrain } from "../lib/walk/gizaTerrain.ts";
import { nearestLandmark, placeOnModel } from "../lib/walk/landmarks.ts";
import { modelObstacles } from "../lib/walk/modelObstacles.ts";
import { moveLimits, standingAt } from "../lib/walk/walkMovement.ts";
import { EYE_M, LOOK_NORTH, isClearOf, near, type Outcome } from "./walkCheckKit.mts";

const INCH_M = 0.0254;
/** A walker or an outline is clear of a footprint when it is this far outside it. */
const CLEAR_OF_FOOTPRINT_M = 1;
/** Petrie's survey marks stand near the trench ends, not on them: this far at most from an end as drawn. */
const MARK_FROM_END_M = 3.2;
/** Maragioglio and Rinaldi give the pair as 100 cubits, which they equate with 52.40 m: the drawn axes are this much longer at most. */
const OVER_HUNDRED_CUBITS_M = 2.5;

const field = GIZA_MODEL.pyramidField!;
const footprints = [...field.pyramids, ...(field.firstBuiltOnly ?? [])];
const khufu = field.pyramids.find((pyramid) => pyramid.id === "khufu")!;
const apart = (first: PlanPoint, second: PlanPoint) => Math.hypot(first[0] - second[0], first[1] - second[1]);
/** Outside every pyramid's square, the small ones included. The squares are turned a quarter of a degree at most. */
const outsideFootprints = ([east, south]: PlanPoint) => footprints.every(({ centre, casingBaseM }) => Math.max(Math.abs(east - centre[0]), Math.abs(south - centre[1])) > casingBaseM / 2 + CLEAR_OF_FOOTPRINT_M);

function committedTerrain(): GizaTerrain {
  const file = (name: string) => readFileSync(new URL(`../public/walk/giza/${name}`, import.meta.url));
  const record = readGizaTerrainRecord(JSON.parse(file("terrain.json").toString("utf8")));
  const bytes = file("height.u16");
  return { ...record, metres: decodeGizaHeight(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, record) };
}

function pitPlaceChecks(pits: readonly BoatPit[], terrain: GizaTerrain): Outcome[] {
  const corners = pits.flatMap(pitOutline);
  const levels = boatPitGroundLevelsM(pits, (east, south) => heightAt(terrain, east, south));
  const strips = pits.map((pit) => pitCrossSections(pit, 3));
  return [
    ["three trenches lie east of the Great Pyramid's east side: north, south and east-north-east", pits.map((pit) => pit.id).join() === "khufu-boat-pit-north,khufu-boat-pit-south,khufu-boat-pit-east-north-east" && corners.every(([east]) => east > khufu.centre[0] + khufu.casingBaseM / 2 + 20)],
    ["the north one runs north and the south one south from the middle of that side, a few metres apart in line", pits[0].axis[1][1] < pits[0].axis[0][1] && pits[0].axis[0][1] < khufu.centre[1] && pits[1].axis[1][1] > pits[1].axis[0][1] && pits[1].axis[0][1] > khufu.centre[1] && near(pits[1].axis[0][0] - pits[0].axis[0][0], (1125.4 - 1080.6) * INCH_M, 0.2)],
    ["every corner of every outline is inside the walk radius", corners.every((corner) => Math.hypot(...corner) + 10 < GIZA_MODEL.walkRadiusM)],
    ["and clear of every pyramid's footprint, the small ones included", corners.every(outsideFootprints) && pits.every((pit) => pitCrossSections(pit, 3).flat().every(outsideFootprints))],
    ["each outline is four corners, as wide at each end as the figures say: about 3.41 m and 5.22 m at the south trench", pits.every((pit) => pitOutline(pit).length === 4 && near(apart(pitOutline(pit)[0], pitOutline(pit)[1]), pit.endWidthsM[0], 1e-6) && near(apart(pitOutline(pit)[2], pitOutline(pit)[3]), pit.endWidthsM[1], 1e-6)) && near(pits[1].endWidthsM[0], 3.41, 0.01) && near(pits[1].endWidthsM[1], 5.22, 0.01)],
    ["the strip drawn is cut every 3 m or less and keeps to the outline's ends", strips.every((strip, index) => strip.length >= pitLengthM(pits[index]) / 3 + 1 && apart(strip[0][0], pitOutline(pits[index])[0]) < 1e-9 && apart(strip.at(-1)![1], pitOutline(pits[index])[2]) < 1e-9)],
    ["each lies on the committed ground, near the Great Pyramid's base level", pits.every((pit) => Number.isFinite(levels[pit.id]) && near(levels[pit.id], terrain.baseOffsetM.khufu, 3))],
    ["nothing of a trench stops a walker", modelObstacles(GIZA_MODEL).length === 13 && pits.every((pit) => pit.axis.every((end) => isClearOf(modelObstacles(GIZA_MODEL), end)))],
  ];
}

function pitFigureChecks([north, south, eastNorthEast]: readonly BoatPit[]): Outcome[] {
  const published = BOAT_PIT_PUBLISHED_LENGTHS_M;
  const bearingDeg = (Math.atan2(eastNorthEast.axis[1][0] - eastNorthEast.axis[0][0], eastNorthEast.axis[0][1] - eastNorthEast.axis[1][1]) * 180) / Math.PI;
  return [
    ["the north and south outlines are as long as Petrie's printed axes (2130.2 and 2093.7 inches), within a centimetre", near(pitLengthM(north), published.northAxis, 0.01) && near(pitLengthM(south), published.southAxis, 0.01)],
    ["and both are over Maragioglio and Rinaldi's 100 cubits (52.40 m) by 2.5 m at most", [north, south].every((pit) => pitLengthM(pit) > published.pairHundredCubits && pitLengthM(pit) < published.pairHundredCubits + OVER_HUNDRED_CUBITS_M)],
    ["Petrie's printed ends of the south trench are 54 inches short of his printed length, and his marks agree with the length", near(published.southAxis - published.southBetweenPrintedEnds, 54 * INCH_M, 1e-9) && near(marksApartM("southTrenchNorthEnd", "southTrenchSouthEnd"), published.southAxis, 0.05)],
    ["each of Petrie's six survey marks is within 3.2 m of the end it names", [north, south, eastNorthEast].every((pit) => pit.axis.every((end, index) => apart(end, pit.marks[index]) < MARK_FROM_END_M))],
    ["the third outline runs 76° east of north, as long as Petrie's two marks are apart: 40.5 m", near(bearingDeg, 76, 0.2) && near(pitLengthM(eastNorthEast), marksApartM("eastNorthEastTrenchWestEnd", "eastNorthEastTrenchEastEnd"), 1e-6) && near(pitLengthM(eastNorthEast), 40.5, 0.05)],
    ["which is shorter than the 45.50 m and the 53.7 m also in print: the three lengths disagree, and the card gives all three", pitLengthM(eastNorthEast) < published.eastNorthEastWithStair && published.eastNorthEastWithStair < published.eastNorthEastFromBasalt && near(published.eastNorthEastFromBasalt, 53.66, 0.01) && ["40.5 m", "45.50 m", "53.7 m"].every((length) => GIZA_LANDMARKS.landmarks.find((landmark) => landmark.id === eastNorthEast.id)!.description.includes(length))],
  ];
}

/** How far the nearest corner of a strip as drawn lies from a corner as printed. */
const cornerMissM = (strip: GroundStrip, printed: PlanPoint) => Math.min(...pitOutline(strip).map((corner) => apart(corner, printed)));
const middleOf = ({ axis: [from, to] }: GroundStrip): PlanPoint => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

/** The rock-cut bed of the basalt pavement against Petrie's figures of §28 and Maragioglio and Rinaldi's temple. */
function pavementFigureChecks(pavement: GroundStrip, [north, south]: readonly BoatPit[]): Outcome[] {
  const published = BASALT_PAVEMENT_PUBLISHED_M;
  const outFromBaseM = pitOutline(pavement).map(([east]) => east - khufu.centre[0] - khufu.casingBaseM / 2);
  const card = GIZA_LANDMARKS.landmarks.find((landmark) => landmark.id === pavement.id);
  return [
    ["the pavement bed is as long from north to south as Petrie prints: between his 2123.7 and 2124.7 inches", pitLengthM(pavement) > published.petrieEastSide - 1e-9 && pitLengthM(pavement) < published.petrieWestSide + 1e-9 && near(pitLengthM(pavement), 53.95, 0.01)],
    ["its east edge is 2148 to 2153 inches from the base, and it is as wide as he traced it: 1006.6 inches, about 25.6 m", Math.max(...outFromBaseM) > published.petrieEastSideFromBase[0] - 0.05 && Math.max(...outFromBaseM) < published.petrieEastSideFromBase[1] + 0.05 && pavement.endWidthsM.every((width) => near(width, 1006.6 * INCH_M) && near(width, 25.57, 0.01))],
    ["each corner drawn is within 0.25 m of the corner printed: the square ends are the model's", Object.values(BASALT_PAVEMENT_PRINTED_CORNERS).every((printed) => cornerMissM(pavement, fromEastSide(khufu, printed)) < 0.25)],
    ["it is about 1.5 m longer and 1.2 m further out than the temple of Maragioglio and Rinaldi, and the card gives both", near(pitLengthM(pavement) - published.templeNorthToSouth, 1.55, 0.05) && near(published.petrieEastSideFromBase[0] - published.templeFrontFromBase, 1.21, 0.01) && ["53.9 m", "52.40 m", "53.35 m", "Lauer"].every((words) => card?.description.includes(words))],
    ["the two long trenches begin 318.1 and 327.9 inches beyond its ends, as Petrie says, within 0.25 m", near(pavement.axis[0][1] - north.axis[0][1], (318.1 + (1061.9 - 1046) / 2) * INCH_M, 0.25) && near(south.axis[0][1] - pavement.axis[1][1], (327.9 - (1077.7 - 1062.8) / 2) * INCH_M, 0.25)],
  ];
}

/** Where the pavement bed lies among the other things drawn, and its card. */
function pavementPlaceChecks(pavement: GroundStrip, pits: readonly BoatPit[], terrain: GizaTerrain): Outcome[] {
  const cuts = pitCrossSections(pavement, 3).flat();
  const pitCuts = pits.flatMap((pit) => pitCrossSections(pit, 3).flat());
  const card = GIZA_LANDMARKS.landmarks.find((landmark) => landmark.id === pavement.id);
  const middle = middleOf(pavement);
  const level = boatPitGroundLevelsM([pavement], (east, south) => heightAt(terrain, east, south))[pavement.id];
  return [
    ["the pavement bed is clear of every pyramid's footprint, 25 m and more from the Great Pyramid's base, and inside the walk radius", cuts.every((point) => outsideFootprints(point) && point[0] - khufu.centre[0] - khufu.casingBaseM / 2 > 25 && Math.hypot(...point) + 10 < GIZA_MODEL.walkRadiusM)],
    ["and 5 m and more from every trench outline", cuts.every((point) => pitCuts.every((pitPoint) => apart(point, pitPoint) > 5))],
    ["it lies on the committed ground near the Great Pyramid's base level and stops nobody", Number.isFinite(level) && near(level, terrain.baseOffsetM.khufu, 3) && modelObstacles(GIZA_MODEL).length === 13 && isClearOf(modelObstacles(GIZA_MODEL), middle)],
    ["its card names Petrie's section, says what is the model's own, and shows to someone standing on it", card !== undefined && card.source.label.includes("§28") && card.description.includes("this model's own") && card.description.includes("no wall, pillar or room of the temple is drawn") && nearestLandmark(placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL), [middle[0], EYE_M, middle[1]], LOOK_NORTH)?.landmark.id === pavement.id],
    ["six ground features include the temple footprint and buried shaft projection", gizaGroundOutlines().map((outline) => outline.kind).join() === "cutting,cutting,cutting,pavement,temple,projection"],
  ];
}

function pitCardChecks(pits: readonly BoatPit[]): Outcome[] {
  const placed = placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL);
  const cards = pits.map((pit) => GIZA_LANDMARKS.landmarks.find((landmark) => landmark.id === pit.id));
  return [
    ["each trench has a card that names Petrie's chapter and says what in the outline is this model's own", cards.every((card) => card !== undefined && card.source.url.startsWith("https://") && card.source.label.includes("Petrie") && card.placeId === card.id && card.description.includes("dark shape on the ground"))],
    ["standing in a trench shows its card and not the Great Pyramid's, and a flyer high above gets neither", pits.every((pit) => nearestLandmark(placed, [middleOf(pit)[0], EYE_M, middleOf(pit)[1]], LOOK_NORTH)?.landmark.id === pit.id && nearestLandmark(placed, [middleOf(pit)[0], 300, middleOf(pit)[1]], LOOK_NORTH) === null)],
    ["beside the Great Pyramid, away from the trenches, its own card still shows", nearestLandmark(placed, [khufu.centre[0] + khufu.casingBaseM / 2 + 10, EYE_M, khufu.centre[1]], LOOK_NORTH)?.landmark.id === "khufu"],
  ];
}

function viewpointChecks(pits: readonly BoatPit[], terrain: GizaTerrain): Outcome[] {
  const [layer] = GIZA_MODEL.hypotheses;
  const { standAt, lookAt } = layer.viewpoint ?? { standAt: [NaN, NaN] as const, lookAt: [NaN, NaN, NaN] as const };
  const stand: PlanPoint = [standAt[0], standAt[1]];
  const ground = (east: number, south: number) => heightAt(terrain, east, south);
  const eye = standingAt(moveLimits(EYE_M, GIZA_MODEL.walkRadiusM, ground), stand[0], stand[1]);
  const small = field.firstBuiltOnly ?? [];
  const insideWindow = stand[0] > terrain.westM && stand[0] < terrain.westM + terrain.width * terrain.cellM && stand[1] > terrain.northM && stand[1] < terrain.northM + terrain.height * terrain.cellM;
  return [
    ["the casing layer says where the small pyramids are and gives a place to see them from", /east of the Great Pyramid/.test(layer.where ?? "") && layer.viewpoint !== undefined],
    ["the walker lands on the committed ground there, at eye height, inside the walk radius", insideWindow && near(eye[1], ground(stand[0], stand[1]) + EYE_M) && Math.hypot(...stand) + 10 < GIZA_MODEL.walkRadiusM],
    ["outside every footprint and trench, and free of every obstacle", outsideFootprints(stand) && isClearOf(modelObstacles(GIZA_MODEL), stand) && pits.every((pit) => apart(stand, pit.axis[0]) > pitLengthM(pit) && apart(stand, pit.axis[1]) > pitLengthM(pit))],
    ["from south-east of the small pyramids, all three within 250 m and nearer than the Great Pyramid's centre", small.length === 3 && small.every((pyramid) => stand[0] > pyramid.centre[0] && stand[1] > pyramid.centre[1] && apart(stand, pyramid.centre) < 250 && apart(stand, pyramid.centre) < apart(stand, khufu.centre))],
    ["looking north-west and up at them, between their base and their points", lookAt[0] < stand[0] && lookAt[2] < stand[1] && lookAt[1] > eye[1] && lookAt[1] > terrain.baseOffsetM.khufu && lookAt[1] < terrain.baseOffsetM.khufu + 30 && small.some((pyramid) => apart([lookAt[0], lookAt[2]], pyramid.centre) < 40)],
  ];
}

function routeChecks(terrain: GizaTerrain): Outcome[] {
  const temple = gizaGroundOutlines().find(o => o.strip.id === MORTUARY_ID)!.strip;
  const mouth = gizaGroundOutlines().find(o => o.strip.id === OSIRIS_ID)!.strip;
  const khafre = field.pyramids.find(p => p.id === "khafre")!;
  const queen = field.firstBuiltOnly!.find(p => p.id === "khufu-queen-c")!;
  const causeway = gizaSurroundings(field.pyramids).outlines.find(o => o.kind === "causeway")!.strip;
  const [start, end] = causeway.axis;
  const shafts = OSIRIS_PARTS.filter(part => part.kind === "shaft");
  const layer = GIZA_MODEL.hypotheses.find(l => l.id === "osiris")!;
  const stand = layer.viewpoint!.standAt;
  const placed = placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL);
  const cardAt = ([x, z]: PlanPoint) => nearestLandmark(placed, [x, EYE_M, z], LOOK_NORTH)?.landmark.id;
  return [
    ["the mortuary outline lies east of Khafre at the top of the route", near(pitLengthM(temple), 111.2) && temple.endWidthsM[0] === 56.2 && temple.axis[0][0] > khafre.centre[0] + khafre.casingBaseM / 2 && apart(end, temple.axis[1]) < 15],
    ["the shaft is under the causeway south of G I-c", near(OSIRIS_CENTRE[0], queen.centre[0]) && OSIRIS_CENTRE[1] > queen.centre[1] && near(apart(start, OSIRIS_CENTRE) + apart(OSIRIS_CENTRE, end), 495)],
    ["the projection follows the mouth of A", near(pitLengthM(mouth), 3) && mouth.endWidthsM[0] === 2.6],
    ["the two cards take precedence at their own centres", cardAt(OSIRIS_CENTRE) === OSIRIS_ID && cardAt([temple.axis[0][0] + 55.6, temple.axis[0][1]]) === MORTUARY_ID],
    ["three drops and the step into B give three levels", shafts.length === 3 && shafts.every((s, i) => s.size[1] === [9.62, 13.25, 7.5][i] && near(s.centre[1] - s.size[1] / 2 - (i === 1 ? 0.28 : 0), OSIRIS_LEVELS[i])) && near(OSIRIS_LEVELS[2], -30.65)],
    ["the bottom level is a floor without an invented ceiling", OSIRIS_PARTS.some(p => p.name === "I" && p.kind === "floor" && p.size[1] === 0)],
    ["the section has a clear viewpoint on the terrain", !!layer.measured && !!layer.viewpoint?.relativeToGround && Math.hypot(...stand) < GIZA_MODEL.walkRadiusM && isClearOf(modelObstacles(GIZA_MODEL), [...stand]) && Number.isFinite(heightAt(terrain, ...stand))],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function gizaPlaceChecks(): Outcome[] {
  const pits = gizaBoatPits();
  const terrain = committedTerrain();
  if (pits.length !== 3) return [["three trenches are in the model", false]];
  const pavement = gizaBasaltPavement();
  return [...routeChecks(terrain), ...pitPlaceChecks(pits, terrain), ...pitFigureChecks(pits), ...pavementFigureChecks(pavement, pits), ...pavementPlaceChecks(pavement, pits, terrain), ...pitCardChecks(pits), ...viewpointChecks(pits, terrain)];
}
