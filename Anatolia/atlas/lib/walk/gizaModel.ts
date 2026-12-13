/**
 * The walkable model of the three main pyramids of Giza, assembled from the layout: three cores of level courses,
 * lifted onto the prebuilt ground by the walk, with the walker starting at the origin, looking north. The three small
 * pyramids east of the Great Pyramid are added as first built only, and the three trenches beside them and the bed of
 * the basalt pavement between them as cards: the scene draws their outlines on the ground.
 */

import { seededRandom, type PlanPoint, type WalkModel } from "./enclosureModel";
import { placeBasaltPavement } from "./gizaBasaltPavement";
import { pitMiddle, boatPitLandmarkPlaces, groundStripLandmarkPlace, placeBoatPits, type BoatPit, type GroundStrip } from "./gizaBoatPits";
import { mortuaryTemple, osirisProjection, osirisLayer, ROUTE_NOTE, ROUTE_SOURCES } from "./gizaCausewaySites";
import { KHAFRE_CAUSEWAY_ID } from "./gizaSphinxPrecinct";
import { GIZA_HYPOTHESES } from "./gizaHypotheses";
import { KHAFRE_INTERIOR, KHAFRE_INTERIOR_NOTE, KHAFRE_INTERIOR_SOURCES } from "./gizaKhafreInterior";
import { KHUFU_INTERIOR, KHUFU_INTERIOR_NOTE, KHUFU_INTERIOR_SOURCES } from "./gizaKhufuInterior";
import { GIZA_CENTRES_FROM_KHUFU, GIZA_MODEL_NOTE, GIZA_PYRAMIDS, GIZA_SOURCES, GIZA_SURVEY_AXES_ARCMIN, GIZA_WALK_RADIUS_M, GIZA_WALK_SCALE, GIZA_WALKER_START_FROM_KHUFU } from "./gizaLayout";
import { MENKAURE_INTERIOR, MENKAURE_INTERIOR_NOTE, MENKAURE_INTERIOR_SOURCES } from "./gizaMenkaureInterior";
import { GIZA_MUON_VOIDS } from "./gizaMuonVoids";
import { GIZA_QUEENS_PYRAMIDS, GIZA_QUEENS_SOURCES } from "./gizaQueensPyramids";
import { GIZA_SURROUND_NOTE, GIZA_SURROUND_SOURCES, gizaSurroundLandmarkPlaces, gizaSurroundObstacles, gizaSurroundings } from "./gizaSurroundings";
import { interiorLandmarkPlaces, type PyramidInterior } from "./pyramidInterior";
import { pyramidField, yawOfAzimuthRad, type FirstBuiltPyramid, type Pyramid, type PyramidField } from "./pyramidModel";

const COURSE_TONE_SEED = 1883;

/** A distance south and west on the survey's axes, as [east, south] on true ones. */
function onTrueAxes({ southM, westM }: { southM: number; westM: number }): PlanPoint {
  // The survey's north lies this far anticlockwise of true north.
  const turnRad = yawOfAzimuthRad(GIZA_SURVEY_AXES_ARCMIN);
  return [southM * Math.sin(turnRad) - westM * Math.cos(turnRad), southM * Math.cos(turnRad) + westM * Math.sin(turnRad)];
}

/** The pyramids placed in walk metres: the walker's start is the origin. */
export function gizaPyramids(): Pyramid[] {
  const [startEast, startSouth] = onTrueAxes(GIZA_WALKER_START_FROM_KHUFU);
  return GIZA_PYRAMIDS.map((figures) => {
    const [east, south] = onTrueAxes(GIZA_CENTRES_FROM_KHUFU[figures.id]);
    return { ...figures, centre: [east - startEast, south - startSouth] };
  });
}

/** The small pyramids east of the Great Pyramid, placed from its centre along true north and east. */
export function gizaQueensPyramids(): FirstBuiltPyramid[] {
  const [khufuEast, khufuSouth] = gizaPyramids().find((pyramid) => pyramid.id === "khufu")!.centre;
  return GIZA_QUEENS_PYRAMIDS.map(({ fromKhufu, ...figures }) => ({ ...figures, centre: [khufuEast + fromKhufu.eastM, khufuSouth + fromKhufu.southM] }));
}

/** The three rock-cut trenches east of the Great Pyramid, placed from its east side. */
export function gizaBoatPits(): BoatPit[] {
  return placeBoatPits(gizaPyramids().find((pyramid) => pyramid.id === "khufu")!);
}

/** The rock-cut bed of the basalt pavement east of the Great Pyramid, placed from its east side. */
export function gizaBasaltPavement(): GroundStrip {
  return placeBasaltPavement(gizaPyramids().find((pyramid) => pyramid.id === "khufu")!);
}

/** What a flat shape on the ground stands for, which decides how it is drawn. */
export type GroundOutline = { strip: GroundStrip; kind: "cutting" | "pavement" | "temple" | "projection" };

/** Anchor the two route features to the same pyramid and causeway layout used by the scene. */
function causewaySites() {
  const pyramids = gizaPyramids();
  const khafre = pyramids.find(p => p.id === "khafre")!;
  const queen = gizaQueensPyramids().find(p => p.id === "khufu-queen-c")!;
  const causeway = gizaSurroundings(pyramids).outlines.find(o => o.strip.id === KHAFRE_CAUSEWAY_ID)!.strip;
  return { temple: mortuaryTemple(khafre.centre, khafre.casingBaseM), shaft: osirisProjection(queen.centre, causeway) };
}

const { temple, shaft } = causewaySites();
export const OSIRIS_CENTRE = pitMiddle(shaft);

/** Cuttings, pavement, temple extent and a projection of the buried shaft mouth. */
export function gizaGroundOutlines(): GroundOutline[] {
  return [...gizaBoatPits().map((strip) => ({ strip, kind: "cutting" as const })), { strip: gizaBasaltPavement(), kind: "pavement" }, { strip: temple, kind: "temple" }, { strip: shaft, kind: "projection" }];
}

/** The interiors drawn, one to each main pyramid. Each is cut open on its own passage plane. */
const GIZA_INTERIORS: readonly PyramidInterior[] = [KHUFU_INTERIOR, KHAFRE_INTERIOR, MENKAURE_INTERIOR];

/** A place for each card inside a pyramid. */
function interiorPlaces(pyramids: readonly Pyramid[]): PyramidField["landmarkPlaces"] {
  const places = GIZA_INTERIORS.flatMap((interior) => {
    const pyramid = pyramids.find((candidate) => candidate.id === interior.pyramidId);
    return pyramid ? Object.entries(interiorLandmarkPlaces(pyramid, interior)) : [];
  });
  return Object.fromEntries(places);
}

const gizaNote = () => `${GIZA_MODEL_NOTE} ${GIZA_SURROUND_NOTE} ${ROUTE_NOTE} ${KHUFU_INTERIOR_NOTE} ${KHAFRE_INTERIOR_NOTE} ${MENKAURE_INTERIOR_NOTE}`;

/** The pyramids, with their interiors and a place for the card of each shape on the ground. Nothing of those shapes is in the field itself. */
function gizaField(): PyramidField {
  const field = pyramidField(gizaPyramids(), seededRandom(COURSE_TONE_SEED), gizaQueensPyramids());
  const pavement = gizaBasaltPavement();
  // [EST] The pavement's card reaches half its width from its middle, not half its length: it is broad, and a longer
  // reach would take the Great Pyramid's own card from someone standing at the foot of the east face.
  const pavementPlace = groundStripLandmarkPlace(pavement, pavement.endWidthsM[0] / 2);
  const surroundings = gizaSurroundings(field.pyramids);
  const routePlaces = { [temple.id]: groundStripLandmarkPlace(temple, 43), [shaft.id]: groundStripLandmarkPlace(shaft, 10) };
  const landmarkPlaces = { ...field.landmarkPlaces, ...routePlaces, ...boatPitLandmarkPlaces(gizaBoatPits()), [pavement.id]: pavementPlace, ...gizaSurroundLandmarkPlaces(surroundings), ...interiorPlaces(field.pyramids) };
  return { ...field, interiors: GIZA_INTERIORS, detectedVoids: { khufu: { layer: "muonVoids", voids: GIZA_MUON_VOIDS } }, obstacles: [...field.obstacles, ...gizaSurroundObstacles(surroundings)], landmarkPlaces };
}

export const GIZA_MODEL: WalkModel = {
  enclosures: [],
  walkRadiusM: GIZA_WALK_RADIUS_M,
  note: gizaNote(),
  // The same work is cited by several files; the footer lists it once, by its address.
  sources: [...Object.values(GIZA_SOURCES), ...Object.values(GIZA_QUEENS_SOURCES), KHUFU_INTERIOR_SOURCES.summary, KHUFU_INTERIOR_SOURCES.perring, ...Object.values(KHAFRE_INTERIOR_SOURCES), ...Object.values(MENKAURE_INTERIOR_SOURCES), ...GIZA_SURROUND_SOURCES, ...ROUTE_SOURCES]
    .filter((source, index, all) => all.findIndex((other) => other.url === source.url) === index),
  hypotheses: [...GIZA_HYPOTHESES, osirisLayer(OSIRIS_CENTRE)],
  pyramidField: gizaField(),
  scale: GIZA_WALK_SCALE,
  terrainId: "giza",
};
