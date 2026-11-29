/**
 * Checks of the inside of the Second and Third pyramids: that every room lies inside the masonry or the rock under
 * it, that the passages join, that slopes and lengths are Perring's, that the figures this model reckons follow from
 * the printed ones and their misfits are the ones the data files state, that each cut opens the rooms it should, and
 * that each card has its source. `gizaInteriorChecks.mts` runs them after the Great Pyramid's.
 */

import { GIZA_INTERIOR_LANDMARKS } from "../lib/walk/gizaInteriorLandmarks.ts";
import { KHAFRE_INTERIOR, KHAFRE_INTERIOR_CARDS, KHAFRE_INTERIOR_SOURCES, KHAFRE_PASSAGE_ANGLES_DEG, KHAFRE_PASSAGE_PLANE_EAST_M, KHAFRE_PUBLISHED_M } from "../lib/walk/gizaKhafreInterior.ts";
import { GIZA_LANDMARKS } from "../lib/walk/gizaLandmarks.ts";
import { MENKAURE_INTERIOR, MENKAURE_INTERIOR_CARDS, MENKAURE_INTERIOR_SOURCES, MENKAURE_PASSAGE_ANGLES_DEG, MENKAURE_PUBLISHED_M } from "../lib/walk/gizaMenkaureInterior.ts";
import { GIZA_MODEL } from "../lib/walk/gizaModel.ts";
import { nearestLandmark, placeOnModel } from "../lib/walk/landmarks.ts";
import { interiorToWalk, profileHalfWidthM, profileHeightM, standingCasingOnCut, voidOnCut, voidRun, voidSlopeDeg, voidsExtent, type InteriorPoint, type InteriorVoid, type PyramidInterior } from "../lib/walk/pyramidInterior.ts";
import { casingSideAtM, coreSideAtM, type Pyramid } from "../lib/walk/pyramidModel.ts";
import type { Vec3 } from "../lib/walk/walkMovement.ts";
import { LOOK_NORTH, near, type Outcome } from "./walkCheckKit.mts";

const INCH_M = 0.0254;
const FOOT_M = 0.3048;
const field = GIZA_MODEL.pyramidField!;
const pyramidOf = (id: string) => field.pyramids.find((pyramid) => pyramid.id === id)!;
const [khafre, menkaure] = [pyramidOf("khafre"), pyramidOf("menkaure")];
const second = (id: string) => KHAFRE_INTERIOR.voids.find((interiorVoid) => interiorVoid.id === `khafre-${id}`)!;
const third = (id: string) => MENKAURE_INTERIOR.voids.find((interiorVoid) => interiorVoid.id === `menkaure-${id}`)!;
const roofM = (interiorVoid: InteriorVoid) => Math.max(interiorVoid.from[1], interiorVoid.to[1]) + profileHeightM(interiorVoid.profile);
const onSlopeM = (interiorVoid: InteriorVoid) => Math.hypot(voidRun(interiorVoid).lengthM, voidRun(interiorVoid).riseM);
const apartM = (first: InteriorPoint, other: InteriorPoint) => Math.hypot(first[0] - other[0], first[1] - other[1], first[2] - other[2]);
const widthM = (interiorVoid: InteriorVoid) => 2 * profileHalfWidthM(interiorVoid.profile);
/** Each void begins where the one before it ends. */
const joined = (line: readonly InteriorVoid[]) => line.slice(1).every((here, index) => apartM(line[index].to, here.from) < 1e-9);
const slopes = (interiorVoid: InteriorVoid, printedDeg: number) => near(voidSlopeDeg(interiorVoid), printedDeg, 1e-6);
const opened = ({ voids, cutEastM }: PyramidInterior) => voids.filter((interiorVoid) => voidOnCut(interiorVoid, cutEastM) !== null).map((interiorVoid) => interiorVoid.id);

/** Every corner of a void lies inside the core at its own height, or under the core's base when it is below it. */
function isInsideCore(pyramid: Pyramid, interiorVoid: InteriorVoid): boolean {
  const { least, greatest } = voidsExtent([interiorVoid]);
  const halfSideM = coreSideAtM(pyramid, Math.max(0, greatest[1])) / 2;
  return greatest[1] < pyramid.presentHeightM && [least[0], greatest[0], least[2], greatest[2]].every((reach) => Math.abs(reach) < halfSideM);
}

const isWellFormed = (interiorVoid: InteriorVoid) => interiorVoid.name.length > 5 && interiorVoid.profile.every(([halfWidthM, upM], index) => index === 0 || (halfWidthM <= interiorVoid.profile[index - 1][0] && upM >= interiorVoid.profile[index - 1][1])) && Math.min(...voidRun(interiorVoid).heading.map(Math.abs)) < 1e-9;

function sharedChecks(): Outcome[] {
  const all = (field.interiors ?? []).flatMap((interior) => interior.voids);
  return [
    ["three interiors, one to each main pyramid, with forty-four voids and no id used twice", field.interiors?.map((interior) => interior.pyramidId).join() === "khufu,khafre,menkaure" && all.length === 44 && new Set(all.map((interiorVoid) => interiorVoid.id)).size === 44],
    ["in the Second and Third no void widens upward, and each runs square to the pyramid's sides", [...KHAFRE_INTERIOR.voids, ...MENKAURE_INTERIOR.voids].every(isWellFormed)],
    ["casing that stands over a cut core has a cut face of its own: Khafre's cap, from 130 ft below the top to where the plane leaves the casing; the others have none", (() => { const face = standingCasingOnCut(khafre, KHAFRE_PASSAGE_PLANE_EAST_M); const ups = face.filter((_, index) => index % 3 === 1); return face.length === 4 * 9 && face.every((value, index) => index % 3 !== 0 || value === KHAFRE_PASSAGE_PLANE_EAST_M) && near(Math.min(...ups), khafre.casingStandsFromM!, 0.03) && Math.max(...ups) < khafre.presentHeightM && near(casingSideAtM(khafre, Math.max(...ups)) / 2, KHAFRE_PASSAGE_PLANE_EAST_M, 1e-6) && standingCasingOnCut(menkaure, 0).length === 0 && standingCasingOnCut(pyramidOf("khufu"), 7).length === 0 && standingCasingOnCut(khafre, 60).length === 0; })()],
  ];
}

function khafrePlaceChecks(): Outcome[] {
  const { voids, cutEastM } = KHAFRE_INTERIOR;
  const [lost, upper, chamber, lowerEntrance] = ["upper-passage-lost", "upper-passage", "great-chamber", "lower-entrance-passage"].map(second);
  const onPlane = voids.filter((interiorVoid) => !interiorVoid.id.includes("chamber"));
  const coreFaceNorthM = coreSideAtM(khafre, upper.from[1]) / 2;
  return [
    ["the Second Pyramid has ten voids, and all but the lost outer end of the upper passage and the lower entrance lie inside the core or under its base", KHAFRE_INTERIOR.pyramidId === "khafre" && voids.length === 10 && voids.filter((interiorVoid) => !isInsideCore(khafre, interiorVoid)).map((interiorVoid) => interiorVoid.id).join() === "khafre-upper-passage-lost,khafre-lower-entrance-passage"],
    ["its passages lie on Petrie's plane, 490.3 inches east of the middle, and the cut is on it; Perring's 43 ft 10 in is 0.9 m further east", near(cutEastM, 490.3 * INCH_M) && cutEastM === KHAFRE_PASSAGE_PLANE_EAST_M && onPlane.length === 7 && onPlane.every((interiorVoid) => interiorVoid.from[0] === cutEastM && interiorVoid.to[0] === cutEastM) && near((43 + 10 / 12) * FOOT_M - cutEastM, 0.907, 0.001)],
    ["the great chamber is Petrie's 557.65 by 195.85 inches with its ridge 244.4 up, wholly east of the centre by his 47 inches, its south wall Perring's 3 ft 10 in north of the centre", near(voidRun(chamber).lengthM, 557.65 * INCH_M, 1e-9) && near(widthM(chamber), 195.85 * INCH_M, 1e-9) && near(profileHeightM(chamber.profile), 244.4 * INCH_M, 1e-9) && near(chamber.to[0], 47 * INCH_M) && near(chamber.from[2] + widthM(chamber) / 2, -(3 + 10 / 12) * FOOT_M) && voidsExtent([chamber]).least[0] > 0],
    ["the upper passage as Perring measured it ends 5.7 m inside the model's core face, and the lost part, marked estimated, carries it under 5 m to the casing line", near(coreFaceNorthM + upper.from[2], 5.7, 0.1) && near(-lost.from[2], casingSideAtM(khafre, lost.from[1]) / 2, 1e-6) && onSlopeM(lost) < 5.5 && (lost.estimated ?? "").startsWith("[EST]") && isInsideCore(khafre, upper)],
    ["the lower entrance comes out 8.8 m north of the base, inside Perring's 36 ft of pavement, and 1.8 m below it, and says that this is a misfit", near(-lowerEntrance.to[2] - khafre.casingBaseM / 2, 8.8, 0.1) && -lowerEntrance.to[2] - khafre.casingBaseM / 2 < KHAFRE_PUBLISHED_M.pavementWidth && near(lowerEntrance.to[1], -1.8, 0.05) && (lowerEntrance.estimated ?? "").includes("misfit")],
    ["no floor level of the Second Pyramid is printed, and every void says what in it is reckoned or estimated", voids.every((interiorVoid) => /reckoned|\[EST\]/.test(interiorVoid.estimated ?? ""))],
  ];
}

function khafreFigureChecks(): Outcome[] {
  const [upper, granite, level, chamber] = ["upper-passage", "horizontal-passage-granite", "horizontal-passage", "great-chamber"].map(second);
  const [inclined, lowerLevel, lowerEntrance, toChamber, lowerChamber] = ["lower-inclined-passage", "lower-horizontal-passage", "lower-entrance-passage", "lower-chamber-entrance", "lower-chamber"].map(second);
  const published = KHAFRE_PUBLISHED_M;
  const angles = KHAFRE_PASSAGE_ANGLES_DEG;
  const reckonedFloorM = (37 + 8 / 12) * FOOT_M - (104 + 10 / 12) * FOOT_M * Math.sin(((25 + 55 / 60) * Math.PI) / 180);
  return [
    ["the four sloping passages are at Perring's 25°55′, 21°40′, 22°15′ and 20°50′", slopes(upper, -angles.upper) && slopes(inclined, -angles.lowerInclined) && slopes(lowerEntrance, angles.lowerEntrance) && slopes(toChamber, -angles.toLowerChamber) && near(angles.upper, 25.9167, 1e-4)],
    ["and of his lengths on the slope: 104 ft 10 in, 96 ft 4 in, 100 ft and 22 ft", near(onSlopeM(upper), published.upperOnSlope, 1e-9) && near(onSlopeM(inclined), published.lowerInclinedOnSlope, 1e-9) && near(onSlopeM(lowerEntrance), 100 * FOOT_M, 1e-9) && near(onSlopeM(toChamber), 22 * FOOT_M, 1e-9)],
    ["the horizontal passage is reckoned 2.49 m below the base: 37 ft 8 in less 104 ft 10 in at 25°55′; the chamber's floor is drawn level with it", near(level.from[1], reckonedFloorM, 1e-9) && near(reckonedFloorM, -2.485, 0.001) && near(upper.from[1], published.upperMouthAboveBase) && chamber.from[1] === level.to[1] && granite.from[1] === level.from[1]],
    ["the upper passages join end to end and reach the chamber's north wall inside its breadth, 188 ft 10½ in from the foot of the slope", joined([second("upper-passage-lost"), upper, granite, level]) && near(level.to[2], chamber.from[2] - widthM(chamber) / 2) && level.to[0] < chamber.from[0] && level.to[0] > chamber.to[0] && near(voidRun(granite).lengthM + voidRun(level).lengthM, (188 + 10.5 / 12) * FOOT_M, 1e-9) && near(voidRun(granite).lengthM, (8 + 0.5 / 12) * FOOT_M, 1e-9)],
    ["the lower inclined passage leaves the horizontal passage's floor 128 ft 4 in north of the chamber, and the lower passages join on to its foot", near(inclined.from[1], level.from[1]) && near(level.to[2] - inclined.from[2], published.lowerPassageToChamber, 1e-9) && joined([inclined, lowerLevel, lowerEntrance]) && near(voidRun(lowerLevel).lengthM, (51 + 5 / 12) * FOOT_M, 1e-9)],
    ["the lower chamber's entrance leaves the west wall of the lower passage 23 ft 11 in along it and ends at the chamber's east wall and floor", near(toChamber.from[0], lowerLevel.from[0] - widthM(lowerLevel) / 2) && near(lowerLevel.from[2] - toChamber.from[2], published.lowerLevelToChamberEntrance, 1e-9) && near(toChamber.from[1], lowerLevel.from[1]) && apartM(toChamber.to, lowerChamber.from) < 1e-9],
    ["the lower chamber is Petrie's 411.55 by 123.35 inches, 6 ft at the sides and 8 ft 5 in in the centre by Perring, about 15.7 m below the base and west of the cut", near(voidRun(lowerChamber).lengthM, 411.55 * INCH_M, 1e-9) && near(widthM(lowerChamber), 123.35 * INCH_M, 1e-9) && near(lowerChamber.profile[1][1], 6 * FOOT_M) && near(profileHeightM(lowerChamber.profile), (8 + 5 / 12) * FOOT_M) && near(lowerChamber.from[1], -15.71, 0.01) && lowerChamber.from[0] < KHAFRE_PASSAGE_PLANE_EAST_M],
    ["the cut opens the eight voids on its plane and the great chamber's cross-section, and not the lower chamber or its entrance", opened(KHAFRE_INTERIOR).length === 8 && !opened(KHAFRE_INTERIOR).some((id) => id.includes("lower-chamber")) && voidOnCut(chamber, KHAFRE_PASSAGE_PLANE_EAST_M)?.length === 5],
  ];
}

function menkaurePlaceChecks(): Outcome[] {
  const { voids, cutEastM } = MENKAURE_INTERIOR;
  const way = ["entrance-passage", "entrance-passage-rock", "passage-to-anteroom", "first-chamber", "portcullis-passage", "passage-to-apartment"].map(third);
  const [mouth, apartment, toApartment] = [way[0].from, third("large-apartment"), way[5]];
  const published = MENKAURE_PUBLISHED_M;
  const fallM = toApartment.from[1] - toApartment.to[1];
  return [
    ["the Third Pyramid has fourteen voids, and all but the mouth of the entrance passage lie inside the core or under its base", MENKAURE_INTERIOR.pyramidId === "menkaure" && voids.length === 14 && voids.filter((interiorVoid) => !isInsideCore(menkaure, interiorVoid)).map((interiorVoid) => interiorVoid.id).join() === "menkaure-entrance-passage"],
    ["its entrance is in the middle of the north face, so the cut is the pyramid's middle plane, and the way in lies on it", cutEastM === 0 && [...way, third("upper-passage"), third("upper-passage-level")].every((interiorVoid) => interiorVoid.from[0] === 0 && interiorVoid.to[0] === 0)],
    ["the large apartment is where Perring puts it: floor 34 ft 8 in below the base, north side 3 ft 3 in south of the centre, east end 10 ft 4 in east", near(apartment.from[1], -(34 + 8 / 12) * FOOT_M) && near(apartment.from[2] - widthM(apartment) / 2, 3.25 * FOOT_M) && near(apartment.from[0], (10 + 4 / 12) * FOOT_M) && near(voidRun(apartment).lengthM, 559.85 * INCH_M, 1e-9) && near(widthM(apartment), 152.05 * INCH_M, 1e-9) && near(profileHeightM(apartment.profile), 191.8 * INCH_M)],
    ["the way in joins end to end from the mouth to the apartment's north wall and floor, and enters it within Petrie's doorway, 103.7 to 145.1 inches from the east wall", joined(way) && near(toApartment.to[2], apartment.from[2] - widthM(apartment) / 2) && toApartment.to[1] === apartment.from[1] && apartment.from[0] > 103.7 * INCH_M && apartment.from[0] < 145.1 * INCH_M],
    ["chained north from the apartment by Perring's lengths, the mouth comes out on the casing face within 5 cm, at Petrie's 165.3 inches above the base", near(-mouth[2], casingSideAtM(menkaure, mouth[1]) / 2, 0.05) && near(mouth[1], 165.3 * INCH_M)],
    ["reckoned down Perring's 104 ft at 26°2′, the first chamber's floor is 0.85 m above the apartment's, and the passage between, drawn to both, falls within 8′ of his 4°", near(way[1].to[1], published.mouthAboveBase - published.entranceOnSlope * Math.sin((MENKAURE_PASSAGE_ANGLES_DEG.entrance * Math.PI) / 180), 1e-9) && near(fallM, 0.852, 0.002) && near(-voidSlopeDeg(toApartment), MENKAURE_PASSAGE_ANGLES_DEG.toApartment, 8 / 60) && near(onSlopeM(toApartment), published.toApartment, 0.002) && (toApartment.estimated ?? "").includes("not which way it slopes")],
    ["the entrance passage slopes at 26°2′ for 104 ft, the first 28 ft 2 in of it in granite", slopes(way[0], -MENKAURE_PASSAGE_ANGLES_DEG.entrance) && slopes(way[1], -MENKAURE_PASSAGE_ANGLES_DEG.entrance) && near(onSlopeM(way[0]) + onSlopeM(way[1]), 104 * FOOT_M, 1e-9) && near(onSlopeM(way[0]), published.entranceGranite, 1e-9) && way[0].stone === "granite" && way[1].stone === "rock"],
    ["the first chamber is Petrie's 153.8 by 124.85 inches and Perring's 7 ft high, and the portcullis passage 161.5 inches long and 49 high", near(voidRun(way[3]).lengthM, 153.8 * INCH_M, 1e-9) && near(widthM(way[3]), 124.85 * INCH_M, 1e-9) && near(profileHeightM(way[3].profile), 7 * FOOT_M) && near(voidRun(way[4]).lengthM, 161.5 * INCH_M, 1e-9) && near(profileHeightM(way[4].profile), 49 * INCH_M) && near(voidRun(way[2]).lengthM, published.footToAnteroom, 1e-9)],
  ];
}

function menkaureLowerChecks(): Outcome[] {
  const [apartment, upperLevel, upper] = ["large-apartment", "upper-passage-level", "upper-passage"].map(third);
  const [down, level, granite, steps, loculus] = ["granite-passage", "granite-passage-level", "granite-chamber", "loculus-steps", "loculus-chamber"].map(third);
  const published = MENKAURE_PUBLISHED_M;
  const northWallM = apartment.from[2] - widthM(apartment) / 2;
  const [graniteBox, loculusBox] = [voidsExtent([granite]), voidsExtent([loculus])];
  return [
    ["the upper passage opens in the apartment's north wall 117.7 inches over the floor, runs level 16 ft 9 in and then up at 27°34′ for 63 ft 7 in", near(upperLevel.from[2], northWallM) && near(upperLevel.from[1] - apartment.from[1], 117.7 * INCH_M) && near(voidRun(upperLevel).lengthM, published.upperLevel, 1e-9) && joined([upperLevel, upper]) && slopes(upper, MENKAURE_PASSAGE_ANGLES_DEG.upper) && near(onSlopeM(upper), published.upperOnSlope, 1e-9)],
    ["its blind end is inside the core with its roof just under the 9 ft 2 in Perring gives for the rock there, and the top of its mouth 1 ft 7 in under the apartment's ceiling, as he has it", isInsideCore(menkaure, upper) && roofM(upper) < published.rockAtUpperEnd && near(roofM(upper), published.rockAtUpperEnd, 0.06) && near(roofM(apartment) - roofM(upperLevel), (1 + 7 / 12) * FOOT_M, 0.02)],
    ["the passage down begins in the middle of the apartment's floor 203.2 inches from its east wall and falls west to the granite chamber's floor, 51 ft below the base", near(apartment.from[0] - down.from[0], 203.2 * INCH_M) && down.from[2] === apartment.from[2] && down.from[1] === apartment.from[1] && down.to[0] < down.from[0] && near(down.to[1], -51 * FOOT_M) && joined([down, level])],
    ["its slope is not printed: one slope of Perring's 33 ft 3 in between his two floors makes about 29°25′, and the void says that this is estimated", near(onSlopeM(down), 33.25 * FOOT_M, 1e-9) && near(-voidSlopeDeg(down), 29 + 25 / 60, 0.01) && (down.estimated ?? "").includes("[EST]") && [level, granite].every((room) => (room.estimated ?? "").includes("[EST]") && (room.estimated ?? "").includes("reckoned"))],
    ["the level passage is 10 ft long and comes into the granite chamber's east side with one side of the doorway in the plane of the south wall", near(voidRun(level).lengthM, 10 * FOOT_M, 1e-9) && near(level.to[0], graniteBox.greatest[0], 1e-6) && near(level.to[2] + widthM(level) / 2, graniteBox.greatest[2], 0.01) && near(widthM(level), 54 * INCH_M) && granite.from[1] === level.to[1]],
    ["the granite chamber is Petrie's 259.79 by 103.655 inches, 105.7 high at the sides and 134.9 in the middle, and lies west of the apartment's end, as his hole from that end to its roof implies", near(voidRun(granite).lengthM, 259.79 * INCH_M, 1e-9) && near(widthM(granite), 103.655 * INCH_M, 1e-9) && near(granite.profile[1][1], 105.7 * INCH_M) && near(profileHeightM(granite.profile), 134.9 * INCH_M) && granite.stone === "granite" && graniteBox.greatest[0] < apartment.to[0] && near(graniteBox.greatest[0], -13.89, 0.01)],
    ["the loculus chamber is 3 ft 3 in below the passage by a flight 6 ft long and 3 ft 3 in wide, of Petrie's size, clear of the granite chamber, and says its place is estimated", near(level.from[1] - loculus.from[1], 3.25 * FOOT_M) && near(voidRun(steps).lengthM, 6 * FOOT_M, 1e-9) && near(widthM(steps), 3.25 * FOOT_M) && near(steps.from[2], level.from[2] - widthM(level) / 2) && steps.to[2] === loculus.from[2] && near(voidRun(loculus).lengthM, 208.05 * INCH_M, 1e-9) && near(widthM(loculus), 75.5 * INCH_M, 1e-9) && loculusBox.least[0] > graniteBox.greatest[0] + 0.5 && loculusBox.greatest[1] < apartment.from[1] && [steps, loculus].every((room) => (room.estimated ?? "").startsWith("[EST]"))],
    ["the cut opens the eight voids on the middle plane and the apartment's cross-section, and not the granite chamber, the loculus chamber or the passages to them", opened(MENKAURE_INTERIOR).length === 9 && opened(MENKAURE_INTERIOR).includes("menkaure-large-apartment") && ![down, level, granite, steps, loculus].some((room) => opened(MENKAURE_INTERIOR).includes(room.id))],
  ];
}

const PETRIE_LEAF = /^https:\/\/archive\.org\/details\/cu31924012038927\/page\/n\d+$/;
const VYSE_LEAF = /^https:\/\/archive\.org\/details\/operationscarrie02howa\/page\/n\d+$/;

function cardChecks(): Outcome[] {
  const cards = GIZA_INTERIOR_LANDMARKS.filter((card) => card.enclosureId !== "khufu");
  const placed = placeOnModel(GIZA_LANDMARKS.landmarks, GIZA_MODEL);
  const sources = [...Object.values(KHAFRE_INTERIOR_SOURCES), ...Object.values(MENKAURE_INTERIOR_SOURCES)];
  const cardVoids: Record<string, readonly string[]> = { ...KHAFRE_INTERIOR_CARDS, ...MENKAURE_INTERIOR_CARDS };
  const allIds = [...KHAFRE_INTERIOR.voids, ...MENKAURE_INTERIOR.voids].map((interiorVoid) => interiorVoid.id);
  const middleOf = (pyramid: Pyramid, room: InteriorVoid, upM?: number): Vec3 => { const { least, greatest } = voidsExtent([room]); return interiorToWalk(pyramid, [(least[0] + greatest[0]) / 2, upM ?? (least[1] + greatest[1]) / 2, (least[2] + greatest[2]) / 2]); };
  const shownAt = (position: Vec3) => nearestLandmark(placed, position, LOOK_NORTH)?.landmark.id;
  return [
    ["four cards inside the Second and Third pyramids, each with a leaf of Petrie or of Perring's tables by section or page, two to four sentences and a place among the rooms", cards.length === 4 && cards.every((card) => (PETRIE_LEAF.test(card.source.url) || VYSE_LEAF.test(card.source.url)) && /§|pp\. /.test(card.source.label) && card.placeId === card.id && card.id in cardVoids && field.landmarkPlaces[card.id]?.insideAnother === true && [2, 3, 4].includes(card.description.split(/(?<=[.″])\s+(?=[A-Z])/).length))],
    ["each card names voids that are drawn, the room it is called after first, and each source is listed in the footer", Object.entries(cardVoids).every(([cardId, ids]) => ids[0] === cardId && ids.every((id) => allIds.includes(id))) && sources.length === 4 && sources.every((source) => GIZA_MODEL.sources.includes(source) && (PETRIE_LEAF.test(source.url) || VYSE_LEAF.test(source.url)))],
    ["a card whose figure is reckoned or estimated says so", ["khafre-great-chamber", "khafre-lower-chamber", "menkaure-granite-chamber"].every((id) => /reckon|estimate/.test(cards.find((card) => card.id === id)!.description))],
    ["a flyer in the Second Pyramid's great chamber reads its card, and one low over the Third's large apartment reads that room's, not the pyramid's", shownAt(middleOf(khafre, second("great-chamber"), 1)) === "khafre-great-chamber" && shownAt(middleOf(menkaure, third("large-apartment"), 1)) === "menkaure-large-apartment" && shownAt([menkaure.centre[0], 120, menkaure.centre[1]]) === "menkaure"],
    ["each room's name floats 1.5 m east of its own pyramid's cut face, at the height of the room it is called after", cards.every((card) => { const [pyramid, interior] = card.enclosureId === "khafre" ? [khafre, KHAFRE_INTERIOR] : [menkaure, MENKAURE_INTERIOR]; const room = interior.voids.find((interiorVoid) => interiorVoid.id === card.id)!; const { least, greatest } = voidsExtent([room]); const marker = interiorToWalk(pyramid, [interior.cutEastM + 1.5, (least[1] + greatest[1]) / 2, (least[2] + greatest[2]) / 2]); return field.landmarkPlaces[card.id].markerM.every((part, axis) => near(part, marker[axis], 1e-6)); })],
    ["the footer says what is reckoned inside the Second and Third, and no longer that their insides are left out", ["Inside the second pyramid", "Inside the third pyramid", "No source read prints a floor level", "Reckoned by this model"].every((words) => GIZA_MODEL.note.includes(words)) && !/everything inside the second and third/i.test(GIZA_MODEL.note)],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function gizaOtherInteriorChecks(): Outcome[] {
  return [...sharedChecks(), ...khafrePlaceChecks(), ...khafreFigureChecks(), ...menkaurePlaceChecks(), ...menkaureLowerChecks(), ...cardChecks()];
}
