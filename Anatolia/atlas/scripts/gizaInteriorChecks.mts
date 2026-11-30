/**
 * Checks of the inside of the Great Pyramid: that every room lies inside the masonry or the rock under it, that the
 * passages join end to end, that their slopes and lengths are Petrie's, that the levels are in order, that the cut
 * opens the rooms it should, and that each card has its source and shows where it should. The Second and Third
 * pyramids' are in `gizaOtherInteriorChecks.mts`, run from here. `gizaWalkChecks.mts` runs them; `check_walk.mts`
 * counts them.
 */

import { GIZA_HYPOTHESES } from "../lib/walk/gizaHypotheses.ts";
import { GIZA_INTERIOR_LANDMARKS } from "../lib/walk/gizaInteriorLandmarks.ts";
import { KHUFU_INTERIOR, KHUFU_INTERIOR_CARDS, KHUFU_INTERIOR_SOURCES, KHUFU_PASSAGE_ANGLES_DEG, KHUFU_PASSAGE_PLANE_EAST_M, KHUFU_PUBLISHED_RUNS_M } from "../lib/walk/gizaKhufuInterior.ts";
import { GIZA_LANDMARKS } from "../lib/walk/gizaLandmarks.ts";
import { GIZA_MODEL } from "../lib/walk/gizaModel.ts";
import { BIG_VOID_PRINTED, GIZA_MUON_VOIDS, NORTH_FACE_CORRIDOR_PRINTED_M } from "../lib/walk/gizaMuonVoids.ts";
import { hypothesisFootnote, measuredFootnote } from "../lib/walk/hypothesisLayers.ts";
import { nearestLandmark, placeOnModel } from "../lib/walk/landmarks.ts";
import { liftPyramidField } from "../lib/walk/pyramidLift.ts";
import { boxProfile, coreOnCut, corbelledProfile, coursesWestOfCut, cutOpenings, gabledProfile, interiorMesh, interiorToWalk, profileHalfWidthM, profileHeightAtM, profileHeightM, profileOutline, voidOnCut, voidRun, voidSlopeDeg, voidsExtent, type InteriorPoint, type InteriorVoid } from "../lib/walk/pyramidInterior.ts";
import { casingSideAtM, coreSideAtM, courseTopLevelsM } from "../lib/walk/pyramidModel.ts";
import type { Vec3 } from "../lib/walk/walkMovement.ts";
import { gizaOtherInteriorChecks } from "./gizaOtherInteriorChecks.mts";
import { LOOK_NORTH, near, type Outcome } from "./walkCheckKit.mts";

const INCH_M = 0.0254;
const FOOT_M = 0.3048;
const field = GIZA_MODEL.pyramidField!;
const khufu = field.pyramids.find((pyramid) => pyramid.id === "khufu")!;
const { voids, cutEastM } = KHUFU_INTERIOR;
const voidOf = (id: string) => voids.find((interiorVoid) => interiorVoid.id === id)!;
const roofM = (interiorVoid: InteriorVoid) => Math.max(interiorVoid.from[1], interiorVoid.to[1]) + profileHeightM(interiorVoid.profile);
const floorM = (interiorVoid: InteriorVoid) => Math.min(interiorVoid.from[1], interiorVoid.to[1]);
const onSlopeM = (interiorVoid: InteriorVoid) => Math.hypot(voidRun(interiorVoid).lengthM, voidRun(interiorVoid).riseM);
const apartM = (first: InteriorPoint, second: InteriorPoint) => Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
/** The wall of a room that runs east and west, on the side a passage from the north or the south meets it. */
const wallSouthM = (room: InteriorVoid, side: -1 | 1) => room.from[2] + side * profileHalfWidthM(room.profile);

const CHANNEL_IDS = ["kings-north-channel", "kings-south-channel"];
const RELIEVING_IDS = ["davisons-chamber", "wellingtons-chamber", "nelsons-chamber", "lady-arbuthnots-chamber", "campbells-chamber"];
/** The line of rooms a visitor passes through from the door to the King's Chamber, each joined to the next. */
const WAY_UP = ["ascending-passage", "grand-gallery", "antechamber-passage", "antechamber", "kings-passage"];

/** Every corner of a void lies inside the core at its own height, or under the core's base when it is below the pavement. */
function isInsideCore(interiorVoid: InteriorVoid): boolean {
  const { least, greatest } = voidsExtent([interiorVoid]);
  const halfSideM = coreSideAtM(khufu, Math.max(0, greatest[1])) / 2;
  return greatest[1] < khufu.presentHeightM && [least[0], greatest[0], least[2], greatest[2]].every((reach) => Math.abs(reach) < halfSideM);
}

function placeChecks(): Outcome[] {
  const door = voidOf("descending-passage").from;
  const built = voids.filter((interiorVoid) => interiorVoid.id !== "descending-passage" && !CHANNEL_IDS.includes(interiorVoid.id));
  const channelEnds = CHANNEL_IDS.map((id) => voidOf(id).to);
  return [
    ["the interior is the Great Pyramid's: twenty voids, each with a name, an id of its own and a cross-section", KHUFU_INTERIOR.pyramidId === "khufu" && voids.length === 20 && new Set(voids.map((interiorVoid) => interiorVoid.id)).size === 20 && voids.every((interiorVoid) => interiorVoid.name.length > 5 && interiorVoid.profile.length >= 2)],
    ["every chamber and passage lies inside the core that stands, or in the rock under its base", built.every(isInsideCore)],
    ["the entrance passage starts on the north casing face, 668.2 inches up, and everything else of it is inside", near(-door[2], casingSideAtM(khufu, door[1]) / 2, 0.05) && near(door[1], 668.2 * INCH_M) && isInsideCore({ ...voidOf("descending-passage"), from: voidOf("ascending-passage").from })],
    ["each air channel, drawn straight at Petrie's slope for Perring's length, ends within 1.5 m of the casing face", channelEnds.every((end) => near(Math.abs(end[2]), casingSideAtM(khufu, end[1]) / 2, 1.5)) && channelEnds[0][2] < 0 && channelEnds[1][2] > 0],
    ["the air channels leave the King's Chamber's north and south walls 8 ft 1 in from its east wall and 3 ft above its floor", CHANNEL_IDS.every((id, index) => near(voidOf(id).from[2], wallSouthM(voidOf("kings-chamber"), index === 0 ? -1 : 1)) && near(voidOf("kings-chamber").from[0] - voidOf(id).from[0], 97 * INCH_M) && near(voidOf(id).from[1] - voidOf("kings-chamber").from[1], 3 * FOOT_M))],
    ["no void widens upward, and each runs north and south or east and west within a degree", voids.every((interiorVoid) => interiorVoid.profile.every(([halfWidthM, upM], index) => index === 0 || (halfWidthM <= interiorVoid.profile[index - 1][0] && upM >= interiorVoid.profile[index - 1][1])) && Math.min(...voidRun(interiorVoid).heading.map(Math.abs)) < Math.sin(Math.PI / 180))],
    ["the passages lie about 7.3 m east of the centre, and the cut is on Petrie's 287.0 inches", near(cutEastM, 287 * INCH_M) && cutEastM === KHUFU_PASSAGE_PLANE_EAST_M && WAY_UP.every((id) => near(voidOf(id).from[0], cutEastM, 0.07))],
  ];
}

function joinChecks(): Outcome[] {
  const [descending, ascending, gallery] = ["descending-passage", "ascending-passage", "grand-gallery"].map(voidOf);
  const [below, north, south] = ["subterranean-chamber", "subterranean-north-passage", "subterranean-south-passage"].map(voidOf);
  const [queens, toQueens, beyondStep] = ["queens-chamber", "queens-passage", "queens-passage-beyond-step"].map(voidOf);
  const descendingAt = (southM: number) => descending.from[1] + ((southM - descending.from[2]) / (descending.to[2] - descending.from[2])) * (descending.to[1] - descending.from[1]);
  return [
    ["the entrance passage ends where the level passage to the subterranean chamber begins, which ends at that chamber's north wall", apartM(descending.to, north.from) < 1e-9 && near(north.to[2], wallSouthM(below, -1), 1e-9) && north.to[1] >= below.from[1]],
    ["the blind passage leaves the subterranean chamber's south wall at the level of its drawn floor", near(south.from[2], wallSouthM(below, 1), 1e-9) && near(south.from[1], below.from[1], 1e-9)],
    ["the ascending passage begins on the entrance passage's floor, within 3 cm: Petrie's 172.9 inches, not the 179.9 his table prints", near(ascending.from[1], descendingAt(ascending.from[2]), 0.03) && near(ascending.from[1], 172.9 * INCH_M) && !near(179.9 * INCH_M, descendingAt(ascending.from[2]), 0.1)],
    ["the way up joins end to end: each of its rooms begins where the last ends, on the plan to the millimetre and within a hand in level", WAY_UP.slice(1).every((id, index) => { const [before, here] = [voidOf(WAY_UP[index]), voidOf(id)]; return Math.hypot(before.to[0] - here.from[0], before.to[2] - here.from[2]) < 0.001 && Math.abs(before.to[1] - here.from[1]) < 0.11; })],
    ["the last passage ends at the King's Chamber's north wall, within the breadth of the chamber, 0.8 inch under its raised floor", near(voidOf("kings-passage").to[2], wallSouthM(voidOf("kings-chamber"), -1), 1e-9) && voidOf("kings-passage").to[0] < voidOf("kings-chamber").from[0] && near(voidOf("kings-chamber").from[1] - voidOf("kings-passage").to[1], 0.8 * INCH_M)],
    ["the passage to the Queen's Chamber leaves the foot of the gallery, steps down 19.7 inches, and ends at the chamber's north wall and floor", apartM(toQueens.from, gallery.from) < 1e-9 && near(toQueens.to[2], beyondStep.from[2], 1e-9) && near(toQueens.to[1] - beyondStep.from[1], 19.7 * INCH_M) && near(beyondStep.to[2], wallSouthM(queens, -1), 1e-9) && near(beyondStep.to[1], queens.from[1], 1e-9)],
    ["both stretches of that passage keep one roof, 901.0 inches up", near(roofM(beyondStep) / INCH_M, 901.0, 0.01) && near((toQueens.to[1] + profileHeightM(toQueens.profile)) / INCH_M, 901.0, 0.3)],
  ];
}

function figureChecks(): Outcome[] {
  const [descending, ascending, gallery] = ["descending-passage", "ascending-passage", "grand-gallery"].map(voidOf);
  const [kings, queens, below] = ["kings-chamber", "queens-chamber", "subterranean-chamber"].map(voidOf);
  const sideM = (room: InteriorVoid) => [voidRun(room).lengthM, 2 * profileHalfWidthM(room.profile)];
  return [
    ["the entrance passage slopes at Petrie's 26°31′23″ and the ascending passage at his 26°2′30″, within 3′", near(voidSlopeDeg(descending), KHUFU_PASSAGE_ANGLES_DEG.descending, 0.02) && near(voidSlopeDeg(ascending), KHUFU_PASSAGE_ANGLES_DEG.ascending, 0.05)],
    ["the gallery's floor, drawn from the passage's end to Petrie's end, slopes within 5′ of his 26°16′40″", near(voidSlopeDeg(gallery), KHUFU_PASSAGE_ANGLES_DEG.gallery, 0.085) && voidSlopeDeg(gallery) > voidSlopeDeg(ascending)],
    ["the drawn lengths on the slope are his: 4140, 1546.8 and 1883.6 inches, within 5 cm", near(onSlopeM(descending), KHUFU_PUBLISHED_RUNS_M.descendingOnSlope, 0.05) && near(onSlopeM(ascending), KHUFU_PUBLISHED_RUNS_M.ascendingOnSlope, 0.05) && near(onSlopeM(gallery), KHUFU_PUBLISHED_RUNS_M.galleryOnSlope, 0.05)],
    ["a sloping passage is 47.3 inches high square to its floor, so higher than that upright", near(profileHeightM(descending.profile) * Math.cos((voidSlopeDeg(descending) * Math.PI) / 180), 47.3 * INCH_M, 0.001) && profileHeightM(ascending.profile) > 47.3 * INCH_M],
    ["the King's Chamber is 412.25 by 206.13 inches, about 10.47 by 5.24 m, and 5.84 m high", near(sideM(kings)[0], 412.255 * INCH_M, 1e-6) && near(sideM(kings)[1], 206.13 * INCH_M, 1e-6) && near(sideM(kings)[0], 10.47, 0.005) && near(profileHeightM(kings.profile), 5.84, 0.005)],
    ["the Queen's Chamber is 226.47 by 205.85 inches with its ridge 245.1 up, running east and west within an inch of the pyramid's middle", near(sideM(queens)[0], 226.47 * INCH_M, 1e-9) && near(sideM(queens)[1], 205.85 * INCH_M, 1e-9) && near(profileHeightM(queens.profile), 245.1 * INCH_M, 1e-9) && Math.abs(queens.from[2]) < INCH_M && near(profileHeightAtM(queens.profile, 0), 245.1 * INCH_M, 1e-9)],
    ["the subterranean chamber is about 14.1 by 8.3 m with its roof 1056 inches under the pavement", near(sideM(below)[0], 553.8 * INCH_M, 0.001) && near(sideM(below)[1], 326 * INCH_M, 1e-9) && near(roofM(below), -1056 * INCH_M, 1e-9)],
    ["the gallery is 82.2 inches wide at the foot and 41.1 at the roof, by seven laps, and about 334 inches high", near(2 * profileHalfWidthM(gallery.profile), 82.2 * INCH_M, 1e-9) && near(2 * gallery.profile[gallery.profile.length - 1][0], 41.1 * INCH_M, 1e-9) && gallery.profile.length === 16 && near(profileHeightM(gallery.profile) / INCH_M, 334.2, 0.01) && profileHeightM(gallery.profile) / INCH_M / 2 >= 167],
  ];
}

function levelChecks(): Outcome[] {
  const [kings, queens, below, antechamber] = ["kings-chamber", "queens-chamber", "subterranean-chamber", "antechamber"].map(voidOf);
  const relieving = RELIEVING_IDS.map(voidOf);
  const stack = [kings, ...relieving];
  const stoneM = stack.slice(1).map((room, index) => floorM(room) - roofM(stack[index]));
  return [
    ["the levels are in order: the subterranean roof under the pavement, then the Queen's Chamber, then the King's above its ridge", roofM(below) < 0 && floorM(queens) > 0 && roofM(queens) < floorM(kings) && near(floorM(queens), 834.4 * INCH_M) && near(floorM(kings), 1692.8 * INCH_M)],
    ["the gallery climbs from the Queen's passage to the King's floor, and the antechamber's ceiling is 1841.8 inches up, under the King's", voidOf("grand-gallery").from[1] < floorM(queens) + 1 && near(voidOf("grand-gallery").to[1], 1689 * INCH_M) && near(roofM(antechamber) / INCH_M, 1841.8, 0.2) && roofM(antechamber) < roofM(kings)],
    ["five spaces are stacked over the King's Chamber with the same thickness of stone under each, and none touches another", relieving.length === 5 && stoneM.every((gapM) => gapM > 1 && near(gapM, stoneM[0], 1e-9))],
    ["the highest roof is Perring's 69 ft 3 in above the King's Chamber floor, about 64.1 m above the pavement", near(roofM(relieving[4]) - floorM(kings), 69.25 * FOOT_M, 1e-9) && near(roofM(relieving[4]), 64.1, 0.05)],
    ["each of the five has Perring's size and says its level is this model's own", near(voidRun(relieving[0]).lengthM, (38 + 4 / 12) * FOOT_M, 1e-9) && near(2 * profileHalfWidthM(relieving[4].profile), 20.5 * FOOT_M, 1e-9) && [...relieving, ...CHANNEL_IDS.map(voidOf)].every((room) => (room.estimated ?? "").includes("this model's own") || (room.estimated ?? "").includes("not in a source read"))],
  ];
}

/** The maths of a cross-section and of a void, on shapes simple enough to reckon by hand. */
function shapeChecks(): Outcome[] {
  const stepped = corbelledProfile(4, 1, 2, 0.5, 1);
  const pointed = gabledProfile(4, 2, 3);
  const room: InteriorVoid = { id: "room", name: "A test room", from: [0, 0, 0], to: [0, 3, -4], profile: boxProfile(2, 1), stone: "rock" };
  const mesh = interiorMesh([room]);
  return [
    ["a stepped section narrows by each lap and is as high as its last", stepped.length === 6 && near(profileHeightM(stepped), 3) && near(stepped[5][0], 1) && near(profileHeightAtM(stepped, 0), 3) && near(profileHeightAtM(stepped, 1.75), 1) && near(profileHeightAtM(stepped, 1.25), 2) && profileHeightAtM(stepped, 2.1) === 0],
    ["a pointed section is highest in the middle and falls evenly to its walls", near(profileHeightAtM(pointed, 0), 3) && near(profileHeightAtM(pointed, 1), 2.5) && near(profileHeightAtM(pointed, -2), 2) && profileOutline(pointed).length === 5 && profileOutline(boxProfile(2, 1)).length === 4],
    ["a void's run, slope and box follow from its two ends", near(voidRun(room).lengthM, 4) && near(voidRun(room).heading[1], -1) && near(voidSlopeDeg(room), 36.87, 0.01) && near(voidsExtent([room]).greatest[1], 4) && near(voidsExtent([room]).least[0], -1) && near(voidsExtent([room]).least[2], -4)],
    ["its mesh is four sides of two triangles and two ends, each a fan of three: fourteen triangles, every corner numbered and shaded", mesh.positions.length === 14 * 9 && mesh.shades.length === 42 && mesh.voidNumbers.every((number) => number === 0) && mesh.positions.every(Number.isFinite) && new Set(mesh.shades).size === 4],
    ["a cut along it opens its whole side, a cut beside it nothing, and a cut across a room its cross-section", voidOnCut(room, 0.5)?.length === 4 && near(voidOnCut(room, 0.5)![2][0], 4) && voidOnCut(room, 1.2) === null && voidOnCut({ ...room, to: [5, 0, 0] }, 2)?.length === 4 && voidOnCut({ ...room, to: [5, 0, 0] }, 6) === null],
    ["a point of the pyramid's frame turns with the pyramid about its centre", near(interiorToWalk({ centre: [10, 20], azimuthArcmin: -5400 }, [1, 7, 0])[2], 20 - 1, 1e-9) && near(interiorToWalk({ centre: [10, 20], azimuthArcmin: 0 }, [1, 7, 2])[0], 11) && near(interiorToWalk(khufu, [cutEastM, 0, 0])[0], khufu.centre[0] + cutEastM, 1e-4)],
  ];
}

function cutChecks(): Outcome[] {
  const opened = voids.filter((interiorVoid) => voidOnCut(interiorVoid, cutEastM) !== null).map((interiorVoid) => interiorVoid.id);
  const face = coreOnCut(khufu, cutEastM);
  const openings = cutOpenings(KHUFU_INTERIOR);
  const facesEast = (triangles: readonly number[]) => Array.from({ length: triangles.length / 9 }, (_, index) => triangles.slice(index * 9, index * 9 + 9)).every(([, ay, az, , by, bz, , cy, cz]) => (by - ay) * (cz - az) - (bz - az) * (cy - ay) >= 0);
  const cutCourses = courseTopLevelsM(khufu).filter((_, course, tops) => coreSideAtM(khufu, course === 0 ? 0 : tops[course - 1]) / 2 > cutEastM).length;
  const [layer] = GIZA_HYPOTHESES.filter((candidate) => candidate.id === "section");
  return [
    ["the cut opens every room but the two air channels, which lie west of it", opened.length === 18 && CHANNEL_IDS.every((id) => !opened.includes(id)) && CHANNEL_IDS.every((id) => voidOf(id).from[0] < cutEastM)],
    ["the cut face is one rectangle to each course the plane passes through, all on the plane and facing east", face.length === cutCourses * 4 * 9 && cutCourses > 190 && cutCourses < 201 && face.every((value, index) => index % 3 !== 0 || value === cutEastM) && facesEast(face)],
    ["the openings are on the same plane and face east too, so that from inside a room the cut is open", openings.length > 18 * 9 && openings.every((value, index) => index % 3 !== 0 || value === cutEastM) && openings.every(Number.isFinite) && facesEast(openings)],
    ["the cut is a measured drawing, off until asked for, with its sources, and the footer does not call it a hypothesis", layer?.measured === true && layer.sources.length === 6 && layer.note.includes("no one has cut a pyramid") && hypothesisFootnote(GIZA_HYPOTHESES, ["section"]) === "" && measuredFootnote(GIZA_HYPOTHESES, ["section"]).includes("The three pyramids cut open") && measuredFootnote(GIZA_HYPOTHESES, ["casing"]) === ""],
    ["\"Show me\" stands east of the Great Pyramid, clear of the pit the cut opens and short of the basalt pavement, looking west at the cut", layer?.viewpoint !== undefined && layer.viewpoint.standAt[0] - khufu.centre[0] > khufu.casingBaseM / 2 + 5 && layer.viewpoint.standAt[0] - khufu.centre[0] < khufu.casingBaseM / 2 + 25 && near(layer.viewpoint.standAt[1], khufu.centre[1], 5) && layer.viewpoint.lookAt[0] < layer.viewpoint.standAt[0] && near(layer.viewpoint.lookAt[0], khufu.centre[0] + cutEastM, 2) && Math.hypot(...layer.viewpoint.standAt) + 10 < GIZA_MODEL.walkRadiusM],
  ];
}

const PETRIE_LEAF = /^https:\/\/archive\.org\/details\/cu31924012038927\/page\/n\d+$/;
const VYSE_LEAF = /^https:\/\/archive\.org\/details\/operationscarrie02howa\/page\/n\d+$/;

function cardChecks(): Outcome[] {
  const placed = placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL);
  const middleOf = (id: string): Vec3 => { const { least, greatest } = voidsExtent([voidOf(id)]); return interiorToWalk(khufu, [(least[0] + greatest[0]) / 2, (least[1] + greatest[1]) / 2, (least[2] + greatest[2]) / 2]); };
  const shownAt = (position: Vec3) => nearestLandmark(placed, position, LOOK_NORTH)?.landmark.id;
  const westEnd = (id: string): Vec3 => interiorToWalk(khufu, [voidOf(id).to[0] + 0.3, voidOf(id).to[1] + 1.5, voidOf(id).to[2]]);
  const lifted = liftPyramidField(field, { khufu: -6, khafre: 3, menkaure: 3 });
  const sources = Object.values(KHUFU_INTERIOR_SOURCES);
  const khufuCards = GIZA_INTERIOR_LANDMARKS.filter((card) => card.enclosureId === "khufu");
  return [
    ["four cards inside the Great Pyramid, each with Petrie's chapter by leaf, two to four sentences and a place among the rooms", khufuCards.length === 4 && khufuCards.every((card) => PETRIE_LEAF.test(card.source.url) && card.source.label.includes("§") && card.placeId === card.id && card.placeId in KHUFU_INTERIOR_CARDS && field.landmarkPlaces[card.id]?.insideAnother === true && [2, 3, 4].includes(card.description.split(/(?<=[.″])\s+(?=[A-Z])/).length))],
    ["every source of the interior is a leaf of Petrie's first edition or of Vyse's appendix, with its section or page", sources.length === 9 && sources.every((source) => (PETRIE_LEAF.test(source.url) && /§/.test(source.label)) || (VYSE_LEAF.test(source.url) && /pp\. /.test(source.label))) && GIZA_MODEL.sources.includes(KHUFU_INTERIOR_SOURCES.summary) && GIZA_MODEL.sources.includes(KHUFU_INTERIOR_SOURCES.perring)],
    ["each card names a void that is drawn, and the King's Chamber's also covers the five spaces over it", Object.values(KHUFU_INTERIOR_CARDS).every((ids) => ids.every((id) => voidOf(id) !== undefined)) && KHUFU_INTERIOR_CARDS["khufu-kings-chamber"].length === 6],
    ["a flyer in the middle of a chamber or of the gallery reads that room's card, not the pyramid's", ["kings-chamber", "queens-chamber", "grand-gallery"].every((id) => shownAt(middleOf(id)) === `khufu-${id}`)],
    ["so does one at the west end of the Queen's or the King's Chamber, which is nearer the pyramid's centre than the room's", shownAt(westEnd("queens-chamber")) === "khufu-queens-chamber" && shownAt(westEnd("kings-chamber")) === "khufu-kings-chamber"],
    ["no one can go below the pavement, so the subterranean chamber's card shows to a flyer low over it, and to no one high above", shownAt([middleOf("subterranean-chamber")[0], 5, middleOf("subterranean-chamber")[2]]) === "khufu-subterranean-chamber" && shownAt([middleOf("subterranean-chamber")[0], 90, middleOf("subterranean-chamber")[2]]) === "khufu"],
    ["at the foot of the pyramid and over its top the pyramid's own card still shows", shownAt([khufu.centre[0], 1.65, khufu.centre[1] + khufu.coreBaseM / 2 + 5]) === "khufu" && shownAt([khufu.centre[0], 180, khufu.centre[1]]) === "khufu"],
    ["a room's name floats just east of the cut face at the room's own height, the King's Chamber's not among the spaces above it, and the rooms rise with the pyramid's base", ["khufu-kings-chamber", "khufu-queens-chamber"].every((id) => near(field.landmarkPlaces[id].markerM[0] - khufu.centre[0], cutEastM + 1.5, 0.05) && near(field.landmarkPlaces[id].markerM[1], middleOf(id.slice(6))[1]) && near(lifted.landmarkPlaces[id].positionM[1], field.landmarkPlaces[id].positionM[1] - 6)) && field.landmarkPlaces["khufu-kings-chamber"].positionM[1] > field.landmarkPlaces["khufu-kings-chamber"].markerM[1] + 5],
    ["cut open, each course ends on the plane and keeps its west side, its level and its length from north to south; a course wholly west of the plane is untouched", (() => { const whole = field.courses.filter((course) => course.centre[0] === khufu.centre[0]); const cut = coursesWestOfCut(whole, cutEastM); return cut.length === whole.length && cut.every((course, index) => course.size[2] === whole[index].size[2] && course.centre[1] === whole[index].centre[1] && (whole[index].size[0] / 2 <= cutEastM ? course === whole[index] : near(course.centre[0] + course.size[0] / 2 - khufu.centre[0], cutEastM, 1e-3) && near(course.centre[0] - course.size[0] / 2, whole[index].centre[0] - whole[index].size[0] / 2, 1e-3))) && coursesWestOfCut(whole, -200).length === 0; })()],
    ["the footer says whose the interior's figures are and what in it is this model's own", ["Petrie's measurements", "Perring's of 1837", "this model's own", "The rooms are dark in reality"].every((words) => GIZA_MODEL.note.includes(words)) && !GIZA_MODEL.note.includes("everything inside the pyramids") && field.interiors?.[0] === KHUFU_INTERIOR],
  ];
}

/** The two voids reported from muon counts: a conjectural layer of blocks, never rooms. */
function muonChecks(): Outcome[] {
  const [corridor, bigVoid] = GIZA_MUON_VOIDS;
  const [layer] = GIZA_HYPOTHESES.filter((candidate) => candidate.id === "muonVoids");
  const ends = (detected: (typeof GIZA_MUON_VOIDS)[number], axis: 0 | 1 | 2) => [detected.centre[axis] - detected.size[axis] / 2, detected.centre[axis] + detected.size[axis] / 2];
  const insideCore = (detected: (typeof GIZA_MUON_VOIDS)[number]) => [0, 2].every((axis) => ends(detected, axis as 0 | 2).every((reach) => Math.abs(reach) < coreSideAtM(khufu, ends(detected, 1)[1]) / 2));
  const clearOf = (detected: (typeof GIZA_MUON_VOIDS)[number]) => voids.every((room) => { const { least, greatest } = voidsExtent([room]); return ([0, 1, 2] as const).some((axis) => ends(detected, axis)[1] < least[axis] || ends(detected, axis)[0] > greatest[axis]); });
  const queensFloorM = voidOf("queens-chamber").from[1];
  const fromQueensM = Math.hypot(bigVoid.centre[1] - queensFloorM, bigVoid.centre[2]);
  const passageUnderM = (southM: number) => { const { from, to } = voidOf("descending-passage"); return from[1] + ((southM - from[2]) / (to[2] - from[2])) * (to[1] - from[1]) + profileHeightM(voidOf("descending-passage").profile); };
  return [
    ["the muon voids are a conjectural layer, off until asked for, with both papers, saying nobody has entered them and naming no purpose", layer !== undefined && layer.measured !== true && layer.sources.length === 2 && layer.sources.every((source) => source.url.startsWith("https://doi.org/10.1038/")) && layer.note.includes("Nobody has entered either") && layer.note.includes("neither paper says what it was for") && hypothesisFootnote(GIZA_HYPOTHESES, ["muonVoids"]).includes("muon counts") && field.detectedVoids?.khufu.layer === "muonVoids" && field.detectedVoids.khufu.voids === GIZA_MUON_VOIDS],
    ["each is a block inside the core that stands, clear of every room Petrie measured, and says what in it is this model's own", GIZA_MUON_VOIDS.length === 2 && GIZA_MUON_VOIDS.every((detected) => insideCore(detected) && clearOf(detected) && detected.estimated.length > 80 && layer.note.includes(detected.estimated))],
    ["the corridor is the paper's 2.02 by 2.18 by 9.06 m with its floor 20 m up, on the passage plane, above the entrance passage all along, and 0.84 m inside the core's face", near(corridor.size[0], NORTH_FACE_CORRIDOR_PRINTED_M.width) && near(corridor.size[1], 2.18) && near(corridor.size[2], 9.06) && near(ends(corridor, 1)[0], 20) && corridor.centre[0] === cutEastM && ends(corridor, 2).every((southM) => passageUnderM(southM) < ends(corridor, 1)[0]) && near(-ends(corridor, 2)[0], coreSideAtM(khufu, ends(corridor, 1)[1]) / 2 - 0.84)],
    ["the Big Void is 30 m long from over the middle of the pyramid northward, above the Grand Gallery, its north end at a tangent of 0.8 from the Queen's Chamber floor and its middle within a metre of the paper's 40 to 50 m from it", near(bigVoid.size[2], BIG_VOID_PRINTED.leastLengthM) && near(ends(bigVoid, 2)[1], 0) && ends(bigVoid, 1)[0] > roofM(voidOf("grand-gallery")) && bigVoid.centre[0] === cutEastM && near(-ends(bigVoid, 2)[0] / (bigVoid.centre[1] - queensFloorM), 0.8) && fromQueensM > 39 && fromQueensM < 50],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function gizaInteriorChecks(): Outcome[] {
  return [...placeChecks(), ...joinChecks(), ...figureChecks(), ...levelChecks(), ...shapeChecks(), ...cutChecks(), ...cardChecks(), ...muonChecks(), ...gizaOtherInteriorChecks()];
}
