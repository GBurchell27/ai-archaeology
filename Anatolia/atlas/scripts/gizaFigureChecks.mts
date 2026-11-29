/**
 * Checks of the published figures behind the Giza walk: the measured course levels, Petrie's survey grid, Perring's
 * heights of 1837, where each figure is cited, and the three small pyramids drawn only as first built.
 * `check_walk.mts` runs them with its own counter.
 */

import { safeExternalHref } from "../lib/externalHref.ts";
import { KHAFRE_COURSE_TOPS_M, KHUFU_COURSE_TOPS_M, MENKAURE_COURSE_TOPS_M } from "../lib/walk/gizaCourses.ts";
import { GIZA_LANDMARKS } from "../lib/walk/gizaLandmarks.ts";
import { GIZA_CENTRES_FROM_KHUFU, GIZA_SOURCES, GIZA_SURVEY_AXES_ARCMIN, KHAFRE_CASING_BELOW_TOP_FT, KHAFRE_HEIGHT_IN_1837, MENKAURE_HEIGHT_IN_1837 } from "../lib/walk/gizaLayout.ts";
import { GIZA_MODEL } from "../lib/walk/gizaModel.ts";
import { PETRIE_CENTRES, metresOnTrueAxes } from "../lib/walk/gizaSurveyGrid.ts";
import { liftPyramidField } from "../lib/walk/pyramidLift.ts";
import { carriedDown, casingSideAtM, coreSlopeRad, courseTopLevelsM, heightFromSlopeM, type FirstBuiltPyramid, type Pyramid } from "../lib/walk/pyramidModel.ts";

type Outcome = readonly [label: string, passed: boolean];

const INCH_M = 0.0254;
const field = GIZA_MODEL.pyramidField!;
const near = (value: number, wanted: number, tolerance = 1e-6) => Math.abs(value - wanted) <= tolerance;
const rises = (levels: readonly number[]) => levels.every((level, index) => level > (index === 0 ? 0 : levels[index - 1]));
const pyramidOf = (id: string) => field.pyramids.find((pyramid) => pyramid.id === id)!;
const coursesOf = (pyramid: Pyramid) => field.courses.filter((course) => course.centre[0] === pyramid.centre[0] && course.centre[2] === pyramid.centre[1]);

function courseChecks(): Outcome[] {
  const [khufu, khafre, menkaure] = ["khufu", "khafre", "menkaure"].map(pyramidOf);
  const khufuCourses = coursesOf(khufu);
  const plain = { ...khufu, courseTopsM: undefined, courseHeightM: 0.7 };
  return [
    ["Petrie's levels of the Great Pyramid's courses rise without a break, 201 of them, to the present top of §25", KHUFU_COURSE_TOPS_M.length === 201 && rises(KHUFU_COURSE_TOPS_M) && near(KHUFU_COURSE_TOPS_M[200], khufu.presentHeightM) && near(KHUFU_COURSE_TOPS_M[0], ((58.6 + 57.6) / 2) * INCH_M)],
    ["the Great Pyramid is drawn course for course at those levels, thick and thin", khufuCourses.length === 201 && khufuCourses.every((course, index) => near(course.centre[1] + course.size[1] / 2, KHUFU_COURSE_TOPS_M[index])) && near(khufuCourses[34].size[1], 49.5 * INCH_M, 1e-9) && Math.min(...khufuCourses.map((course) => course.size[1])) > 0.49],
    ["the measured levels of the other two rise and stop below their tops: twelve and forty courses", KHAFRE_COURSE_TOPS_M.length === 12 && MENKAURE_COURSE_TOPS_M.length === 40 && rises(KHAFRE_COURSE_TOPS_M) && rises(MENKAURE_COURSE_TOPS_M) && near(KHAFRE_COURSE_TOPS_M[9], 416.5 * INCH_M) && near(MENKAURE_COURSE_TOPS_M[15], menkaure.darkCasingToM!) && MENKAURE_COURSE_TOPS_M[39] < menkaure.presentHeightM && KHAFRE_COURSE_TOPS_M[11] < khafre.casingStandsFromM!],
    ["above the measured courses the rest are of one thickness, close to the one the layout names", [khafre, menkaure].every((pyramid) => {
      const tops = courseTopLevelsM(pyramid);
      const measured = pyramid.courseTopsM!.length;
      const thicknessM = tops[measured] - tops[measured - 1];
      return tops.slice(0, measured).every((level, index) => level === pyramid.courseTopsM![index]) && tops.slice(measured + 1).every((level, index) => near(level - tops[measured + index], thicknessM, 1e-9)) && near(thicknessM, pyramid.courseHeightM, 0.05);
    })],
    ["a pyramid with no measured levels is drawn in even courses up to its top", rises(courseTopLevelsM(plain)) && courseTopLevelsM(plain).length === Math.round(khufu.presentHeightM / 0.7) && near(courseTopLevelsM(plain).at(-1)!, khufu.presentHeightM) && near(courseTopLevelsM(plain)[0], khufu.presentHeightM / courseTopLevelsM(plain).length)],
  ];
}

const FOOT_M = 0.3048;
const PETRIE_LEAF = /^https:\/\/archive\.org\/details\/cu31924012038927\/page\/n\d+$/;
const VYSE_LEAF = /^https:\/\/archive\.org\/details\/operationscarrie02howa\/page\/n\d+$/;

/** Perring's figures of 1837 in Vyse's appendix, which replaced an encyclopaedia's. */
function heightIn1837Checks(): Outcome[] {
  const [khafre, menkaure] = ["khafre", "menkaure"].map(pyramidOf);
  const capBelowTopFt = (khafre.presentHeightM - khafre.casingStandsFromM!) / FOOT_M;
  const range = KHAFRE_CASING_BELOW_TOP_FT;
  return [
    ["Perring's 447 ft 6 in and 203 ft are the present heights drawn, to the inch: about 136.40 m and 61.87 m", near(khafre.presentHeightM, (KHAFRE_HEIGHT_IN_1837.feet * 12 + KHAFRE_HEIGHT_IN_1837.inches) * INCH_M) && near(khafre.presentHeightM, 447.5 * FOOT_M, 1e-9) && near(khafre.presentHeightM, 136.4, 0.005) && near(menkaure.presentHeightM, MENKAURE_HEIGHT_IN_1837.feet * FOOT_M, 1e-9) && near(menkaure.presentHeightM, 61.87, 0.005)],
    ["Khafre's casing cap begins inside the range Perring prints, 130 to 150 ft below the top", range.least === 130 && range.most === 150 && capBelowTopFt >= range.least - 1e-9 && capBelowTopFt <= range.most + 1e-9],
    ["the footer says whose the two heights are, of which year, and that the cap's level is a choice inside a range", ["Perring", "1837", "447 ft 6 in", "203 ft", "130 to 150 ft", "chosen inside his range"].every((words) => GIZA_MODEL.note.includes(words)) && !GIZA_MODEL.note.includes("Wikipedia")],
  ];
}

/** Where the figures are cited: Petrie and Vyse by leaf at the Internet Archive, and one table to its transcription. */
function sourceChecks(): Outcome[] {
  const cited = [...GIZA_MODEL.sources, ...GIZA_MODEL.hypotheses.flatMap((layer) => layer.sources), ...GIZA_LANDMARKS.landmarks.map((landmark) => landmark.source)];
  const petrie = cited.filter((source) => source.label.startsWith("Petrie 1883") && source !== GIZA_SOURCES.courses);
  return [
    ["every address the Giza walk cites is https, and those at the Internet Archive are on the atlas allowlist", cited.length > 15 && cited.every((source) => source.url.startsWith("https://")) && cited.filter((source) => source.url.includes("archive.org")).every((source) => safeExternalHref(source.url) === source.url)],
    ["Petrie is cited to a leaf of the first edition at the Internet Archive, with its page or section", petrie.length >= 9 && petrie.every((source) => PETRIE_LEAF.test(source.url) && /§|p\. /.test(source.label))],
    ["only the table of course levels is still cited to the transcription, and nothing to an encyclopaedia", cited.filter((source) => source.url.includes("ronaldbirdsall")).every((source) => source === GIZA_SOURCES.courses) && GIZA_MODEL.sources.includes(GIZA_SOURCES.courses) && cited.every((source) => !source.url.includes("wikipedia"))],
    ["Vyse's appendix is among the model's sources, by leaf", GIZA_MODEL.sources.some((source) => source.label.startsWith("Vyse 1840") && VYSE_LEAF.test(source.url))],
  ];
}

/** The maths the drawing of a core and of a broken casing edge rests on. */
function drawingChecks(): Outcome[] {
  const [khufu, khafre] = ["khufu", "khafre"].map(pyramidOf);
  const [cap] = field.standingCasing;
  const lowered = carriedDown(cap, 7);
  return [
    ["the Great Pyramid's stepped core rises at 51.6° as a whole, within half a degree of its casing's 51.9°", near((coreSlopeRad(khufu) * 180) / Math.PI, 51.62, 0.05) && near((coreSlopeRad(khufu) * 180) / Math.PI, khufu.faceAngleDeg, 0.5)],
    ["casing carried further down its slope is as wide at its new foot as the casing was there, and unchanged above", near(lowered.bottomM, cap.bottomM - 7) && near(lowered.bottomSideM, casingSideAtM(khafre, cap.bottomM - 7)) && lowered.topM === cap.topM && lowered.topSideM === cap.topSideM],
  ];
}

/** §92 measures on axes 5′ west of true north. The grid of §19 is turned back onto them. */
function onSurveyAxes({ southM, eastM }: { southM: number; eastM: number }): { southM: number; westM: number } {
  const turnRad = ((-GIZA_SURVEY_AXES_ARCMIN / 60) * Math.PI) / 180;
  return { southM: southM * Math.cos(turnRad) + eastM * Math.sin(turnRad), westM: southM * Math.sin(turnRad) - eastM * Math.cos(turnRad) };
}

function gridChecks(): Outcome[] {
  const fromGrid = (id: string) => onSurveyAxes(metresOnTrueAxes(PETRIE_CENTRES[id], PETRIE_CENTRES.khufu));
  return [
    ["Petrie's table of co-ordinates (§19) gives back the distances of §92, south and west, within 4 cm", ["khafre", "menkaure"].every((id) => near(fromGrid(id).southM, GIZA_CENTRES_FROM_KHUFU[id].southM, 0.04) && near(fromGrid(id).westM, GIZA_CENTRES_FROM_KHUFU[id].westM, 0.04))],
    ["so the table, not an encyclopaedia, says each pyramid lies south and west of the one before", PETRIE_CENTRES.khufu.fromNorth < PETRIE_CENTRES.khafre.fromNorth && PETRIE_CENTRES.khafre.fromNorth < PETRIE_CENTRES.menkaure.fromNorth && PETRIE_CENTRES.khufu.fromEast < PETRIE_CENTRES.khafre.fromEast && PETRIE_CENTRES.khafre.fromEast < PETRIE_CENTRES.menkaure.fromEast],
  ];
}

const halfDiagonalM = (pyramid: { casingBaseM: number }) => pyramid.casingBaseM / Math.SQRT2;
const apartM = (first: { centre: readonly number[] }, second: { centre: readonly number[] }) => Math.hypot(first.centre[0] - second.centre[0], first.centre[1] - second.centre[1]);

function queensPlaceChecks(queens: readonly FirstBuiltPyramid[]): Outcome[] {
  const khufu = pyramidOf("khufu");
  const [a, b, c] = queens;
  const westSideFromKhufuM = (queen: FirstBuiltPyramid) => queen.centre[0] - queen.casingBaseM / 2 - (khufu.centre[0] + khufu.casingBaseM / 2);
  const everyone = [...field.pyramids, ...queens];
  return [
    ["three small pyramids stand east of the Great Pyramid in a row from north to south", queens.map((queen) => queen.id).join() === "khufu-queen-a,khufu-queen-b,khufu-queen-c" && a.centre[1] < b.centre[1] && b.centre[1] < c.centre[1] && queens.every((queen) => westSideFromKhufuM(queen) > 0)],
    ["the northern one is about 61 m from the Great Pyramid, as Maragioglio and Rinaldi say, within 4 m", near(westSideFromKhufuM(a), 61, 4)],
    ["the two northern ones are in line about 10 m apart, and the southern one is set a little west of them", a.centre[0] === b.centre[0] && near(b.centre[1] - a.centre[1] - (a.casingBaseM + b.casingBaseM) / 2, 10, 2) && c.centre[1] - b.centre[1] > (b.casingBaseM + c.casingBaseM) / 2 && c.centre[0] < b.centre[0]],
    ["no two footprints overlap, the small ones included", everyone.every((pyramid, index) => everyone.slice(index + 1).every((other) => Math.abs(pyramid.centre[0] - other.centre[0]) > (pyramid.casingBaseM + other.casingBaseM) / 2 + 1 || Math.abs(pyramid.centre[1] - other.centre[1]) > (pyramid.casingBaseM + other.casingBaseM) / 2 + 1))],
    ["each small pyramid is inside the walk radius", queens.every((queen) => Math.hypot(...queen.centre) + halfDiagonalM(queen) + 10 < GIZA_MODEL.walkRadiusM)],
    ["they lie near the Great Pyramid's east side, not out in the plain", queens.every((queen) => apartM(queen, khufu) < 260)],
  ];
}

function queensFormChecks(queens: readonly FirstBuiltPyramid[]): Outcome[] {
  const asBuilt = field.layerDrawings.casing ?? [];
  const drawnFor = (queen: FirstBuiltPyramid) => asBuilt.filter((part) => part.centre === queen.centre);
  const lifted = liftPyramidField(field, { khufu: -6, khafre: 3, menkaure: 3 });
  const cards = GIZA_LANDMARKS.landmarks.filter((landmark) => landmark.id.startsWith("khufu-queen-"));
  return [
    ["each height follows from the published base and slope: about 30, 30 and 29 m", queens.every((queen) => near(queen.originalHeightM, heightFromSlopeM(queen.casingBaseM, queen.faceAngleDeg))) && queens.map((queen) => Math.round(queen.originalHeightM)).join() === "30,30,29"],
    ["nothing of them is drawn as standing: no course, no casing, no shadow, nothing to walk into", field.pyramids.length === 3 && field.obstacles.length === 13 &&field.shadowSolids.length === 3 && field.standingCasing.length === 1 && queens.every((queen) => field.courses.every((course) => course.centre[0] !== queen.centre[0]))],
    ["each is one smooth pyramid in the layer of casing as first built, on its published base", queens.every((queen) => drawnFor(queen).length === 1 && drawnFor(queen)[0].bottomM === 0 && drawnFor(queen)[0].topSideM === 0 && near(drawnFor(queen)[0].bottomSideM, queen.casingBaseM) && drawnFor(queen)[0].topM === queen.originalHeightM)],
    ["on the ground they stand at the Great Pyramid's base level, and their cards with them", queens.every((queen) => (lifted.layerDrawings.casing ?? []).some((part) => part.centre === queen.centre && part.bottomM === -6) && near(lifted.landmarkPlaces[queen.id].positionM[1], field.landmarkPlaces[queen.id].positionM[1] - 6))],
    ["each has a card that names its source and says it is a ruin or what is left of it", cards.length === 3 && cards.every((card) => card.source.url.startsWith("https://") && card.source.label.includes("Maragioglio") && field.landmarkPlaces[card.placeId ?? ""] !== undefined) && cards[0].description.includes("ruin")],
    ["the footer says they are ruins shown only as first built", GIZA_MODEL.note.includes("ruins") && GIZA_MODEL.note.includes("as first built") && GIZA_MODEL.sources.some((source) => source.label.includes("Maragioglio"))],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function gizaFigureChecks(): Outcome[] {
  const queens = field.firstBuiltOnly ?? [];
  return [...courseChecks(), ...heightIn1837Checks(), ...sourceChecks(), ...drawingChecks(), ...gridChecks(), ...(queens.length === 3 ? [...queensPlaceChecks(queens), ...queensFormChecks(queens)] : [["three small pyramids are in the model", false] as const])];
}
