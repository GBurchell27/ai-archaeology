/**
 * Schematic layout of the three main pyramids of Giza, in local metres from an arbitrary origin (the walker's start).
 * A diagram from published figures, not a survey. No real-world coordinates belong in this file: the only positions
 * are the distances between the three centres.
 *
 * [P]   = Petrie, W. M. F. 1883. The Pyramids and Temples of Gizeh. London: Field & Tuer. First edition, in the scan
 *         of Cornell University Library's copy at the Internet Archive, https://archive.org/details/cu31924012038927,
 *         where every figure here was read again on the printed page in 2026-11. Text and tables only: nothing was
 *         measured from a plate. The section (§) is given with each figure; a page of the book is leaf `n` + 38 of
 *         the scan (page 35 is `/page/n73`). Petrie works in inches, and they are kept here so that each figure can
 *         be found in his text; `inches` turns them into metres. He calls the pyramids of Khufu, Khafre and Menkaure
 *         the Great or First, the Second and the Third. An azimuth with a minus sign is west of true north.
 * [B]   = a correction to [P] §92 by S. Brabin, published with a transcription of the book: the direct distance from
 *         the First to the Third centre is 36856.7 inches where Petrie printed 36857.7. Only the check script uses it.
 * [PL]  = Petrie's Plate viii as transcribed into a table, see `gizaCourses.ts`.
 * [V]   = Vyse, H. 1840. Operations carried on at the Pyramids of Gizeh in 1837, vol. II. London: Fraser. Appendix,
 *         the tables of dimensions measured by J. S. Perring, in the scan at the Internet Archive,
 *         https://archive.org/details/operationscarrie02howa, read on the printed page in 2026-11 (page 117 is
 *         `/page/n168`). Feet and inches, kept here; `feet` turns them into metres. These are the pyramids as they
 *         stood in 1837, measured from Perring's own base. His "former" figures are his reconstructions and are not
 *         drawn: where they differ from Petrie's, Petrie's are kept, and the difference is noted at the pyramid.
 * [D]   = Dash 2017, see `gizaSurveyGrid.ts`.
 * [EST] = estimated for this model. Not a published figure.
 *
 * The same figures appear in lib/theories/gizaFacts.ts (the base of 9068.8 inches and the turn of 3′43″): change both
 * or neither.
 *
 * Simplifications: each core is built from a local ground of y = 0 (the walk lifts it onto the prebuilt plateau, which
 * slopes, and the pyramids stand at different heights on it), each core is a stack of level courses (at their measured
 * levels where Petrie gives them: all of the Great Pyramid, the lowest twelve of the Second and the lowest forty of
 * the Third; of one thickness above), and each pyramid is a true square. The three small pyramids east of the Great
 * Pyramid are in `gizaQueensPyramids.ts`, as first built only, and the three trenches cut in the rock beside them in
 * `gizaBoatPits.ts`, as outlines on the ground, with the rock-cut bed of the basalt pavement between them in
 * `gizaBasaltPavement.ts`. The Sphinx, its temple, the Second Pyramid's valley temple and
 * causeway and the three small pyramids south of the Third are in `gizaSurroundings.ts` (share-alike source, own files);
 * the inside of each main pyramid is in `gizaKhufuInterior.ts`, `gizaKhafreInterior.ts` and `gizaMenkaureInterior.ts`. Left out, because no source that was read gives both a
 * size and a position: the First and Third upper temples, the other causeways, the satellite pyramids of the First and Second, and the
 * tombs.
 *
 * The three small pyramids south of the Third. No source read prints their distance from its base, so
 * `gizaSouthernQueens.ts` places them by a reading off Lehner's map. Their printed figures:
 * - [V] p. 125, the Fifth, "the eastern south of the Third" (G III-a): former base 145 ft 9 in, present base 138 ft,
 *   former height 93 ft 3 in, present height 83 ft 4 in, angle 52°15′, summit about 14 ft square.
 * - [V] p. 124, the Fourth, "the central" (G III-b), and pp. 126 to 127, the Sixth, "the western" (G III-c): each a
 *   base of 102 ft 6 in and four steps of 17 ft 3 in, 19 ft 6 in, 19 ft 6 in and 13 ft 3 in, 69 ft 6 in in all, with a
 *   summit about 23 ft 4 in square.
 * - Reisner, G. A. 1931. Mycerinus: The Temples of the Third Pyramid at Giza. Cambridge, Mass.: Harvard University
 *   Press, chapter 4, p. 62: the lowest stage of III-b is 31.24 m a side and that of III-c 31.55 m, and III-b stands
 *   10.15 m west of III-a. The rest of his table did not come through as text and was not read.
 * [V]'s heights of the three small pyramids east of the Great Pyramid are in `gizaQueensPyramids.ts`.
 */

import type { ModelSource } from "./enclosureModel";
import { KHAFRE_COURSE_TOPS_M, KHUFU_COURSE_TOPS_M, MENKAURE_COURSE_TOPS_M } from "./gizaCourses";
import gizaTerrainRecord from "../../public/walk/giza/terrain.json" with { type: "json" };
import type { PyramidFigures } from "./pyramidModel";
import type { WalkScale } from "./walkScale";

const INCH_M = 0.0254;
const inches = (count: number) => count * INCH_M;
const feet = (feetCount: number, inchCount = 0) => inches(feetCount * 12 + inchCount);
const arcminutes = (minutes: number, seconds: number) => minutes + seconds / 60;

/** [V] p. 117, the Second Pyramid: "Present height, perpendicular", 447 ft 6 in. About 136.4 m. */
export const KHAFRE_HEIGHT_IN_1837 = { feet: 447, inches: 6 } as const;
/** [V] p. 120, the Third Pyramid: "Present height, perpendicular", 203 ft 0 in. About 61.9 m. */
export const MENKAURE_HEIGHT_IN_1837 = { feet: 203, inches: 0 } as const;
/**
 * [V] p. 117: "From present top to bottom of casing from 130 to 150 ft." (p. 115: "the casing has also been removed
 * to within 130 to 150 feet of the present summit"). A range, because the lower edge of the cap is broken.
 */
export const KHAFRE_CASING_BELOW_TOP_FT = { least: 130, most: 150 } as const;

/**
 * [P] §20: the casing is gone from the Great Pyramid but for stones at its foot, and the core masonry stands inside
 * the casing line by half of 9068.8 less 9001.5 inches, about 0.85 m, on each side. [EST] the same is drawn at the
 * Second, whose core base was not found in a source that was read.
 */
const CORE_INSIDE_CASING_M = inches((9068.8 - 9001.5) / 2);

export const GIZA_PYRAMIDS: readonly PyramidFigures[] = [
  {
    id: "khufu",
    name: "Pyramid of Khufu",
    // [P] §25: mean casing base 9068.8 ± 0.5 inches; angle of the faces 51°52′ ± 2′; height 5776.0 ± 7.0 inches.
    casingBaseM: inches(9068.8),
    faceAngleDeg: 51 + 52 / 60,
    originalHeightM: inches(5776),
    // [P] §20: mean side of the core masonry at the base, 9001.5 inches.
    coreBaseM: inches(9001.5),
    // [P] §25: the present top is 5407.9 inches above the base at the north-east and 5409.2 at the south-west.
    presentHeightM: inches((5407.9 + 5409.2) / 2),
    // [P] §25: the top is not square: its sides lie 224.5, 214.1, 215.0 and 217.6 inches from the centre. The mean is drawn.
    presentTopSideM: inches((224.5 + 214.1 + 215 + 217.6) / 2),
    // [PL] the level of the top of each of the 201 courses, the mean of the north-east and south-west corners.
    courseTopsM: KHUFU_COURSE_TOPS_M,
    // The mean thickness of those 201 courses, about 0.68 m. Not drawn: every course has its own level.
    courseHeightM: inches((5407.9 + 5409.2) / 2 / 201),
    // [P] §21: mean azimuth of the casing sides, −3′43″.
    azimuthArcmin: -arcminutes(3, 43),
  },
  {
    id: "khafre",
    name: "Pyramid of Khafre",
    // [P] §66: mean base 8474.9 inches. §67: "probably 53°10′ ± 4′"; height 5664 ± 13 inches.
    casingBaseM: inches(8474.9),
    faceAngleDeg: 53 + 10 / 60,
    originalHeightM: inches(5664),
    coreBaseM: inches(8474.9) - 2 * CORE_INSIDE_CASING_M,
    // [V] p. 117: 447 ft 6 in in 1837, with a top "about" 9 ft square (not drawn: the cap is carried up to that height
    // on Petrie's slope). [P] gives no present height. [V] disagrees with [P] on the figures kept above: Perring has a
    // former base of 707 ft 9 in (215.72 m), an angle of 52°20′ and a former height of 454 ft 3 in (138.46 m).
    presentHeightM: feet(KHAFRE_HEIGHT_IN_1837.feet, KHAFRE_HEIGHT_IN_1837.inches),
    // [P] §68: the levels of the lowest twelve courses at the south-west corner.
    courseTopsM: KHAFRE_COURSE_TOPS_M,
    // [P] §68: the tenth course lies at 416.5 inches, so the lowest ten average 41.65 inches. [EST] that every course above the twelfth is as thick.
    courseHeightM: inches(41.65),
    // [P] §66: mean azimuth of the sides, −5′26″.
    azimuthArcmin: -arcminutes(5, 26),
    // [P] §66, §68: casing remains "on the upper part", a "cap of casing". [V] p. 117 puts its lower edge 130 to 150 ft
    // below the top. [EST] one level inside that range: the least, 130 ft, about 96.8 m up, above which the casing is
    // whole. The scene hangs a broken edge up to 6.1 m below this level (`PyramidSite.tsx`), which is Perring's
    // 20 ft.
    casingStandsFromM: feet(KHAFRE_HEIGHT_IN_1837.feet - KHAFRE_CASING_BELOW_TOP_FT.least, KHAFRE_HEIGHT_IN_1837.inches),
  },
  {
    id: "menkaure",
    name: "Pyramid of Menkaure",
    // [P] §80: mean base 4153.6 inches. §81: 51°0′ ± 10′ "the best conclusion"; height 2564 ± 15 inches (2580.8 ± 2
    // by the granite courses, which is not the figure drawn).
    casingBaseM: inches(4153.6),
    faceAngleDeg: 51,
    originalHeightM: inches(2564),
    // [P] §82: the mean planes of the core masonry are 4082 (east), 4077 (south) and 4109 (west) inches apart at the
    // base, "averaging 4,089", and lie 14 to 46 inches inside the casing plane.
    coreBaseM: inches(4089),
    // [V] p. 120: 203 ft in 1837, with a top "about" 16 ft square (not drawn). [P] gives no present height. [V]
    // disagrees with [P] on the figures kept above: Perring has a base of 354 ft 6 in (108.05 m) and a former height
    // of 218 ft (66.45 m), at an angle of 51°.
    presentHeightM: feet(MENKAURE_HEIGHT_IN_1837.feet, MENKAURE_HEIGHT_IN_1837.inches),
    // [P] §82: the levels of the lowest forty courses at the north-east corner, "rather more than halfway up".
    courseTopsM: MENKAURE_COURSE_TOPS_M,
    // [P] §82: the fortieth course reaches 1383.5 inches. [EST] that every course above it is as thick as their mean.
    courseHeightM: inches(1383.5 / 40),
    // [P] §80: mean azimuth of the sides, +14′3″: east of north, the opposite way to the other two.
    azimuthArcmin: arcminutes(14, 3),
    // [P] §82: the granite casing, the lower 16 courses, ceased at 645.2 inches, a quarter of the height. Found and
    // not used: [V] p. 120 has the granite standing in 1837 to 36 ft 9 in "on the western side" and 25 ft 10 in "on
    // the northern side", with no extent along either face.
    darkCasingToM: inches(645.2),
  },
];

/**
 * [P] §92: the distances between the centres, "measured on parallels inclined −5′ to true N". The section prints the
 * distances and not which way they run. [P] §19 does: in its table of co-ordinates, reckoned "From North" and "From
 * East", the centre of the Second has larger numbers than that of the First in both columns, and the Third larger
 * again, so each lies south and west of the one before. [D] reads the table the same way, as "southings" and
 * "westings". The check script works §92's distances out again from §19's table (`gizaSurveyGrid.ts`).
 */
export const GIZA_CENTRES_FROM_KHUFU: Readonly<Record<string, { southM: number; westM: number }>> = {
  khufu: { southM: 0, westM: 0 },
  khafre: { southM: inches(13931.6), westM: inches(13165.8) },
  menkaure: { southM: inches(29102), westM: inches(22616) },
};
/** [P] §92: the axes those distances are measured on are turned this far west of true north, in arcminutes. */
export const GIZA_SURVEY_AXES_ARCMIN = -5;

/** [P] §92 and [B]: the straight distances between the centres, which the model does not use and the check compares. */
export const GIZA_DIRECT_DISTANCES_M = { khufuToKhafre: inches(19168.4), khufuToMenkaure: inches(36856.7) };

/**
 * [EST] where the walker starts, from the centre of Khufu's pyramid: on open ground south of Khafre's pyramid, with
 * that pyramid close on the left and Khufu's beyond it to the right. A place to stand, not a find.
 */
export const GIZA_WALKER_START_FROM_KHUFU = { southM: 560, westM: 200 };

/** [EST] reaches round the far side of every pyramid from the start. */
export const GIZA_WALK_RADIUS_M = 820;

/**
 * [EST] the site is some 900 m from corner to corner, against 30 m at Göbekli Tepe: the walker moves five times
 * faster, may fly above the tallest pyramid, and the light, the haze and the horizon reach ten times further.
 */
export const GIZA_WALK_SCALE: Partial<WalkScale> = { speedFactor: 5, highestCeilingM: 400, shadowReachM: 900, backdropFactor: 10, markerScale: 25 };

const PETRIE = "Petrie 1883, The Pyramids and Temples of Gizeh";
/** The first edition at the Internet Archive, by leaf: a page of the book is leaf `n` + 38. */
export const PETRIE_ONLINE = "https://archive.org/details/cu31924012038927/page";

/** The year of the committed Sentinel-2 scene. The build writes the same year into the terrain record. */
export const GIZA_SENTINEL_YEAR = 2026;

/** The paper. The words of the credit are `GIZA_RELIEF_CREDIT` in `scripts/terrain_credits.py`, written into the terrain record. */
export const GIZA_RELIEF_PAPER_URL = "https://doi.org/10.31223/X55N75";
export const GIZA_CC_BY_URL = "https://creativecommons.org/licenses/by/4.0/";

export const GIZA_SOURCES = {
  khufu: { label: `${PETRIE}, chapter 6, §20 to §25, from p. 37`, url: `${PETRIE_ONLINE}/n75` },
  // The one table still cited to the transcription: the Archive's scan has the plate only as a picture.
  courses: {
    label: `${PETRIE}, plate viii, the levels of the courses, transcribed by R. Birdsall and G. Oaten 2003`,
    url: "https://www.ronaldbirdsall.com/gizeh/errata/levels.html",
  },
  khafre: { label: `${PETRIE}, chapter 8, §66 to §68, from p. 97`, url: `${PETRIE_ONLINE}/n135` },
  menkaure: { label: `${PETRIE}, chapter 10, §80 to §82, from p. 111`, url: `${PETRIE_ONLINE}/n149` },
  positions: { label: `${PETRIE}, chapter 5, §19, pp. 34 to 36, and chapter 13, §92, p. 125`, url: `${PETRIE_ONLINE}/n163` },
  heightsIn1837: {
    label: "Vyse 1840, Operations carried on at the Pyramids of Gizeh in 1837, vol. II, appendix, Perring's tables of dimensions, pp. 117 and 120",
    url: "https://archive.org/details/operationscarrie02howa/page/n168",
  },
  grid: {
    label: "Dash 2017, Where, Precisely, are the Three Pyramids of Giza? Glen Dash Foundation working paper",
    url: "https://glendash.com/archaeology/working-papers.html",
  },
  relief: { label: gizaTerrainRecord.reliefCredit, url: GIZA_RELIEF_PAPER_URL, licenceUrl: GIZA_CC_BY_URL },
  imagery: {
    label: `Contains modified Copernicus Sentinel data ${GIZA_SENTINEL_YEAR}`,
    url: "https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2",
  },
} as const satisfies Record<string, ModelSource>;

export const GIZA_MODEL_NOTE =
  "A schematic model of the three main pyramids, drawn from Petrie's survey of 1880 to 1882, not a survey itself. Bases, " +
  "slopes, the first heights, the distances between the pyramids, the Great Pyramid's present top and the level of each of " +
  "its 201 courses are his figures, as are the lowest twelve courses of the second pyramid and the lowest forty of the third. " +
  "The present heights of the other two are Perring's, measured for Vyse in 1837: 447 ft 6 in and 203 ft. He found Khafre's casing " +
  "gone to within 130 to 150 ft of the top; the cap is drawn from 130 ft below it, a level chosen inside his range, with a broken edge that is this model's own. " +
  "How far Khafre's core stands inside the casing line and the even thickness of the courses above those Petrie measured are approximate. The ground is a 6 km GEM-15 " +
  "window with a Sentinel-2 drape; the mounds of the three main pyramids in that surface are flattened to the ground beside " +
  "them, and each drawn pyramid stands on its own base. The peaks of those mounds sit 31 to 36 m from Petrie's centres. " +
  "In the satellite picture the three main pyramids' own faces and shadows are painted out with a blend of the ground around them, " +
  "so the picture there is not a record of the ground. " +
  "15 m cannot show casing stones. The three small pyramids east of the Great Pyramid are ruins: nothing of them is drawn " +
  "but the mounds in the ground, and the layer of casing as first built shows the form Maragioglio and Rinaldi's bases and " +
  "slopes give, placed to within about ten metres. The three trenches cut in the rock east of the Great Pyramid, the boat pits, are dark outlines on the " +
  "ground between the ends Petrie measured, with straight sides that are this model's own: they are not dug into the ground. " +
  "Between the two long ones a grey shape marks the rock-cut bed of the basalt pavement as far as Petrie traced it; the temple it floored is not drawn. " +
  "The upper temples of the first and third pyramids, the causeways of the first and third pyramids, the satellite pyramids and " +
  "other tombs are left out for want of a source that gives their size and place. The sky " +
  "is a generic clear afternoon with haze, not the sky of any date, and the sand, gravel and surface shading are illustrative at every distance. You move five times faster here than a walker does.";
