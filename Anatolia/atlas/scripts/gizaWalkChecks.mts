/**
 * Checks of the Giza walk: three pyramids from Petrie's figures at a scale of their own, what stops a walker, which
 * card shows and the one conjectural layer. The checks of the published figures themselves are in
 * `gizaFigureChecks.mts`, those of the trenches and the viewpoint in `gizaPlaceChecks.mts`, and those of the inside of
 * the Great Pyramid and its cut in `gizaInteriorChecks.mts`; all three run from here. `check_walk.mts` runs this file with its own counter.
 */

import type { PlanPoint } from "../lib/walk/enclosureModel.ts";
import { GIZA_LANDMARKS } from "../lib/walk/gizaLandmarks.ts";
import { GIZA_DIRECT_DISTANCES_M, GIZA_PYRAMIDS } from "../lib/walk/gizaLayout.ts";
import { GIZA_MODEL } from "../lib/walk/gizaModel.ts";
import { conjecturalLayers, hypothesisFootnote } from "../lib/walk/hypothesisLayers.ts";
import { nearestLandmark, placeOnModel } from "../lib/walk/landmarks.ts";
import { modelObstacles } from "../lib/walk/modelObstacles.ts";
import { openedFloorUnder } from "../lib/walk/pyramidInterior.ts";
import { casingSideAtM, coreSideAtM, heightFromSlopeM } from "../lib/walk/pyramidModel.ts";
import { placedLandmarks } from "../lib/walk/walkLandmarks.ts";
import { moveLimits, moveStep, wishVelocity, type Vec3 } from "../lib/walk/walkMovement.ts";
import { WALKER_RADIUS_M, obstructedBy } from "../lib/walk/walkObstacles.ts";
import { walkScaleOf } from "../lib/walk/walkScale.ts";
import { findWalkSite } from "../lib/walk/walkSites.ts";
import { gizaFigureChecks } from "./gizaFigureChecks.mts";
import { gizaInteriorChecks } from "./gizaInteriorChecks.mts";
import { gizaPlaceChecks } from "./gizaPlaceChecks.mts";
import { gizaSurroundChecks } from "./gizaSurroundChecks.mts";
import { EYE_M, LOOK_EAST, LOOK_NORTH, REST, endOf, isClearOf, journey, keys, near, speed, type Outcome } from "./walkCheckKit.mts";

const FLAT = () => 0;
const apart = (a: PlanPoint, b: PlanPoint) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const giza = GIZA_MODEL.pyramidField!;
const pyramidOf = (id: string) => giza.pyramids.find((pyramid) => pyramid.id === id)!;
const gizaObstacles = modelObstacles(GIZA_MODEL);
const gizaScale = walkScaleOf(GIZA_MODEL);
const gizaLimits = moveLimits(EYE_M, GIZA_MODEL.walkRadiusM, FLAT, obstructedBy(gizaObstacles, FLAT), gizaScale);
const khafre = pyramidOf("khafre");
const gizaSite = findWalkSite("Q12508");

/** What is drawn: the three pyramids, their figures, their courses, the casing cap and the shadow solids. */
function formChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  const centresApart = (first: string, second: string) => apart(pyramidOf(first).centre, pyramidOf(second).centre);
  outcomes.push(["Giza is a walk site with a model, photographs of the Sphinx alone, and the two globe cards that offer it", gizaSite?.modelId === "giza-pyramids" && gizaSite.modelOnly !== true && gizaSite.splatUrl === "/splats/giza-sphinx.splat" && gizaSite.globeCardIds?.join() === "Q12508,Q37200" && placedLandmarks("Q12508", null).length === 0]);
  outcomes.push(["the three pyramids are drawn, largest first", giza.pyramids.map((pyramid) => pyramid.id).join() === "khufu,khafre,menkaure" && GIZA_PYRAMIDS.length === 3]);
  // Petrie gives each height with its error: 7, 13 and 15 inches. Half a metre covers the widest.
  outcomes.push(["each published height follows from the published base and slope", giza.pyramids.every((pyramid) => near(heightFromSlopeM(pyramid.casingBaseM, pyramid.faceAngleDeg), pyramid.originalHeightM, 0.5))]);
  outcomes.push(["the Great Pyramid's figures are those of the facts file: 9068.8 inches a side, turned 3′43″ west of north", near(pyramidOf("khufu").casingBaseM, 230.35, 0.005) && near(pyramidOf("khufu").azimuthArcmin, -(3 + 43 / 60)) && pyramidOf("menkaure").azimuthArcmin > 0]);
  outcomes.push(["each core stands inside its casing and below its first height", giza.pyramids.every((pyramid) => pyramid.coreBaseM < pyramid.casingBaseM && pyramid.presentHeightM < pyramid.originalHeightM && coreSideAtM(pyramid, pyramid.presentHeightM) > 0 && coreSideAtM(pyramid, pyramid.presentHeightM) <= casingSideAtM(pyramid, pyramid.presentHeightM) + 1e-9)]);
  outcomes.push(["the casing narrows to a point at the published height", giza.pyramids.every((pyramid) => near(casingSideAtM(pyramid, 0), pyramid.casingBaseM) && casingSideAtM(pyramid, pyramid.originalHeightM) === 0)]);
  outcomes.push(["the centres stand apart by Petrie's straight distances, which the layout does not use", near(centresApart("khufu", "khafre"), GIZA_DIRECT_DISTANCES_M.khufuToKhafre, 0.01) && near(centresApart("khufu", "menkaure"), GIZA_DIRECT_DISTANCES_M.khufuToMenkaure, 0.01)]);
  outcomes.push(["each lies south-west of the one before", ["khafre", "menkaure"].every((id, index) => { const [before, here] = [pyramidOf(["khufu", "khafre"][index]).centre, pyramidOf(id).centre]; return here[0] < before[0] && here[1] > before[1]; })]);
  outcomes.push(["no two pyramids overlap", giza.pyramids.every((pyramid, index) => giza.pyramids.slice(index + 1).every((other) => apart(pyramid.centre, other.centre) > (pyramid.casingBaseM + other.casingBaseM) / Math.SQRT2))]);
  const coursesOf = (id: string) => giza.courses.filter((course) => course.centre[0] === pyramidOf(id).centre[0]);
  outcomes.push(["the courses of a core stack from the ground to its top, each narrower than the one below", giza.pyramids.every((pyramid) => {
    const courses = coursesOf(pyramid.id);
    const topM = pyramid.casingStandsFromM ?? pyramid.presentHeightM;
    const topOf = (index: number) => (index < 0 ? 0 : courses[index].centre[1] + courses[index].size[1] / 2);
    const stacked = courses.every((course, index) => course.size[1] > 0 && near(course.centre[1] - course.size[1] / 2, topOf(index - 1), 1e-6) && (index === 0 || course.size[0] < courses[index - 1].size[0]));
    return stacked && near(topOf(courses.length - 1), topM, 1e-6) && near(courses[0].size[0], pyramid.coreBaseM);
  })]);
  outcomes.push(["the model is light: a few hundred blocks in all", giza.courses.length > 200 && giza.courses.length < 600 && GIZA_MODEL.enclosures.length === 0]);
  outcomes.push(["Khafre keeps a cap of casing up to its present top, and only Khafre", giza.standingCasing.length === 1 && giza.standingCasing[0].topM === pyramidOf("khafre").presentHeightM && near(giza.standingCasing[0].bottomSideM, casingSideAtM(pyramidOf("khafre"), giza.standingCasing[0].bottomM))]);
  outcomes.push(["each shadow solid stands inside its core", giza.shadowSolids.length === 3 && giza.shadowSolids.every((solid, index) => solid.bottomSideM < giza.pyramids[index].coreBaseM && solid.topM === giza.pyramids[index].presentHeightM)]);
  return outcomes;
}

/** Where a walker and a flyer can go, and how fast. */
function movementChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  const walkAhead = wishVelocity("walk", LOOK_NORTH, keys("KeyW"));
  const farthestCornerM = Math.max(...giza.pyramids.map((pyramid) => Math.hypot(...pyramid.centre) + pyramid.casingBaseM / Math.SQRT2));
  outcomes.push(["the start is free, every pyramid can be walked round inside the model's walk radius, and the photographs of the Sphinx alone keep to 160 m", gizaObstacles.length === 13 && isClearOf(gizaObstacles, [0, 0]) && farthestCornerM + 10 < GIZA_MODEL.walkRadiusM && GIZA_MODEL.walkRadiusM === 820 && gizaSite?.walkRadiusM === 160]);
  outcomes.push(["the shadow map reaches every pyramid and the fly ceiling clears the tallest", gizaScale.shadowReachM > farthestCornerM && gizaLimits.flyCeilingM > pyramidOf("khufu").originalHeightM && gizaLimits.flyRadiusM < 300 * gizaScale.backdropFactor]);
  const intoKhafre = journey(gizaLimits, [khafre.centre[0], khafre.centre[1] + khafre.coreBaseM / 2 + 40], LOOK_NORTH, 20);
  outcomes.push(["a walker heading at a pyramid is stopped at its foot", intoKhafre.every((point) => isClearOf(gizaObstacles, point)) && near(endOf(intoKhafre)[1], khafre.centre[1] + khafre.coreBaseM / 2 + WALKER_RADIUS_M, 0.3)]);
  outcomes.push(["a flyer on the same course passes over it", endOf(journey(gizaLimits, [khafre.centre[0], khafre.centre[1] + khafre.coreBaseM / 2 + 40], LOOK_NORTH, 20, "fly"))[1] < khafre.centre[1]]);
  const openedFloor = openedFloorUnder(giza.pyramids, giza.interiors ?? [], {});
  const heldAt = (limits: typeof gizaLimits) => moveStep({ position: [khafre.centre[0] + 20, -8, khafre.centre[1]], velocity: REST }, "fly", LOOK_NORTH, keys(), limits, 1 / 60).position[1];
  outcomes.push(["cut open, a flyer inside a pyramid's square can sink to the floor of the opened ground, and nowhere else below the ground", openedFloor(0, 0) === null && openedFloor(khafre.centre[0] + 20, khafre.centre[1])! < -10 && heldAt(gizaLimits) > 0 && near(heldAt({ ...gizaLimits, flyGroundHeightM: (east, south) => openedFloor(east, south) ?? 0 }), -8)]);
  outcomes.push(["Giza is crossed five times faster", near(speed(moveStep({ position: [0, EYE_M, 0], velocity: REST }, "walk", LOOK_NORTH, keys("KeyW"), gizaLimits, 10).velocity), 5 * speed(walkAhead), 1e-6)]);
  return outcomes;
}

/** The landmark cards and the one conjectural layer. */
function cardChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  const gizaPlaced = placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL);
  outcomes.push(["each Giza landmark has a source, two to four sentences and a place in the model", gizaPlaced.length === 27 && GIZA_LANDMARKS.landmarks.every((landmark) => landmark.source.url.startsWith("https://") && landmark.source.label.length > 10 && giza.landmarkPlaces[landmark.placeId ?? ""] !== undefined && [2, 3, 4].includes(landmark.description.split(/(?<=[.″])\s+(?=[A-Z])/).length))]);
  const atKhafresFoot: Vec3 = [khafre.centre[0], EYE_M, khafre.centre[1] + khafre.coreBaseM / 2 + 5];
  const aboveKhufu: Vec3 = [pyramidOf("khufu").centre[0], 180, pyramidOf("khufu").centre[1]];
  outcomes.push(["a pyramid's card shows at its foot, and to a flyer over its top, and no card shows at the start", nearestLandmark(gizaPlaced, atKhafresFoot, LOOK_EAST)?.landmark.id === "khafre" && nearestLandmark(gizaPlaced, aboveKhufu, LOOK_EAST)?.landmark.id === "khufu" && nearestLandmark(gizaPlaced, [0, EYE_M, 0], LOOK_NORTH) === null]);
  outcomes.push(["Giza's conjectural layers are the casing as built, drawn up to each published height, and the muon voids, each off until asked for; the cut is listed apart as measured", GIZA_MODEL.hypotheses.map((layer) => layer.id).join() === "casing,muonVoids,section,osiris" && conjecturalLayers(GIZA_MODEL.hypotheses).length === 2 && GIZA_MODEL.hypotheses[0].sources.length === 6 && Math.max(...(giza.layerDrawings.casing ?? []).map((part) => part.topM)) === pyramidOf("khufu").originalHeightM && (giza.layerDrawings.casing ?? []).filter((part) => part.tone === "granite").length === 1]);
  outcomes.push(["the footer names the layer while it is on", hypothesisFootnote(GIZA_MODEL.hypotheses, ["casing"]).includes("Casing and point as first built")]);
  return outcomes;
}

/** Every check of this file, as a label and whether it passed. */
export function gizaWalkChecks(): Outcome[] {
  return [...formChecks(), ...gizaFigureChecks(), ...gizaPlaceChecks(), ...gizaInteriorChecks(), ...gizaSurroundChecks(), ...movementChecks(), ...cardChecks()];
}
