/**
 * The three small pyramids east of the Great Pyramid (G I-a, G I-b and G I-c from north to south; Vyse's and Petrie's
 * 7th, 8th and 9th), as first built. All three are ruins today. The model draws nothing of them as standing: they
 * appear only in the layer "Casing and point as first built", on the ground of the walk, which still carries their
 * mounds. A ruin drawn on top of its own mound would stand twice as high, so the heights below wait for a ground with
 * the mounds taken out.
 *
 * Found and not yet used, [V] = Vyse 1840, vol. II, appendix, as in `gizaLayout.ts`: Perring's figures of 1837, each
 * above the ground of that year, which lay on the buried bases.
 * - p. 127, the Seventh (G I-a): "Present base above ground, about" 125 ft, "height above ground" 45 ft.
 * - p. 128, the Eighth (G I-b): "Present base above ground square of about" 125 ft 6 in, "perpendicular height" 55 ft.
 * - p. 129, the Ninth (G I-c): "Present base above ground, square of" 120 ft, "Perpendicular height" 80 ft.
 * His first forms are not used either: a base of 172 ft 6 in and a height of 111 ft for the Seventh ("supposed":
 * "matter of opinion, as the exterior of the structure is entirely ruins") and the Eighth, 160 ft and 101 ft 9 in for
 * the Ninth, all at 52°10′. They are larger than [MR]'s 90 and 85 cubits, which are drawn.
 *
 * [MR]  = Maragioglio, V. & Rinaldi, C. 1965. L'Architettura delle Piramidi Menfite, Parte IV: La Grande Piramide di
 *         Cheope. Rapallo: Canessa. Text volume, with its English translation, read 2026-11 in the copy in the Giza
 *         Archives library, https://www.gizapyramids.org/static/pdf%20library/maragioglio_piramidi.pdf. Text only:
 *         nothing was measured from its plates. The page is given with each figure.
 * [P]   = Petrie 1883 and its §19 grid, as in `gizaLayout.ts` and `gizaSurveyGrid.ts`.
 * [N]   = Nell, E. & Ruggles, C. 2013. The orientations of the Giza pyramids and associated structures. Preprint
 *         arXiv:1302.5622, https://arxiv.org/abs/1302.5622, Table 2a. Read 2026-11.
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * How they stand today, [MR]: G I-a "the most ruined of the three having lost about two thirds of its height"
 * (p. 76); G I-b's second step and the remains of its third are kept, with casing at its foot (p. 84); G I-c shows
 * "the three complete steps of the nucleus" and some courses of casing (p. 90). Left out, because no source that
 * was read gives its place closely enough: the satellite pyramid G I-d. Hawass 1996 gives its base, 21.75 m, a slope
 * of 51°45′ and a first height of 13.80 m, but puts it only "about 25.5 m southeast of the southeast corner" of the
 * Great Pyramid.
 */

import { PETRIE_ONLINE } from "./gizaLayout";
import { PETRIE_CENTRES, PETRIE_STATIONS, metresOnTrueAxes } from "./gizaSurveyGrid";
import { heightFromSlopeM, type FirstBuiltPyramid } from "./pyramidModel";

/** [MR] p. 84 equates 90 cubits with "about 47.10 m". */
const cubits = (count: number) => (count * 47.1) / 90;

/** The side of the footprint as measured on the sloping ground, which is longer than the base on a level plane. */
const FOOTPRINT_SIDE_M = {
  // [MR] p. 80: "a base side 90 cubits long, that is about 47 metres". No side on the ground is given.
  a: 47,
  // [MR] p. 84: "The actual east side of the base is 48.90 m. long."
  b: 48.9,
  // [MR] p. 92: the east side "taken at the base of the second casing course ... is about 46.50 m."
  c: 46.5,
};

type FromKhufu = { southM: number; eastM: number };
const fromKhufu = (station: keyof typeof PETRIE_STATIONS) => metresOnTrueAxes(PETRIE_STATIONS[station], PETRIE_CENTRES.khufu);

/**
 * Where each centre lies from the centre of the Great Pyramid, on true north. Worked out here from published figures,
 * not printed anywhere, and good to about ten metres at best. [EST] each footprint is taken as a square with cardinal
 * sides. The figures do not quite agree with one another: the west side of G I-c comes out 2.3 m west of station A,
 * station S lies 6 m south of the middle of G I-a's west side as placed, and the north side of G I-a reaches the
 * line of the causeway, which suggests that it is placed some metres too far north.
 */
function centresFromKhufu(): Record<keyof typeof FOOTPRINT_SIDE_M, FromKhufu> {
  const { a: sideA, b: sideB, c: sideC } = FOOTPRINT_SIDE_M;
  // [P] §19, station S: a mark on the "W. side of 7th Pyramid". It lies 63.6 m east of the Great Pyramid's casing base,
  // where [MR] p. 76 has "about 61 metres from the Great Pyramid". [EST] that the mark is on the line of the base.
  const eastOfA = fromKhufu("westSideOfSeventh").eastM + sideA / 2;
  // [MR] p. 90: G I-c "is not found on the same line as the other two". [EST] that the line is that of their centres.
  const eastOfB = eastOfA;
  // [MR] p. 90: G I-c's "north-east corner is 3.80 m. on the south and 3.65 m. on the west of the south-east corner of G I b".
  const eastOfC = eastOfB + sideB / 2 - 3.65 - sideC / 2;
  // [P] §19, station A: a mark at "S.W. corner of the 9th Pyramid". [EST] that the mark is on the line of its south side.
  const southSideOfC = fromKhufu("southWestCornerOfNinth").southM;
  const southSideOfB = southSideOfC - sideC - 3.8;
  // [MR] p. 84: G I-b "is placed about 10 metres south of the preceding one".
  const southSideOfA = southSideOfB - sideB - 10;
  return {
    a: { southM: southSideOfA - sideA / 2, eastM: eastOfA },
    b: { southM: southSideOfB - sideB / 2, eastM: eastOfB },
    c: { southM: southSideOfC - sideC / 2, eastM: eastOfC },
  };
}

/**
 * [N] Table 2a: the east and west sides of G I-b lie 1′ and 15′ west of north; the mean is drawn. [N] could not
 * measure the other two, "owing mainly to the eroded bases". [EST] they are drawn turned the same.
 */
const AZIMUTH_ARCMIN = -8;

const CENTRES = centresFromKhufu();

type QueensPyramidFigures = Omit<FirstBuiltPyramid, "centre" | "originalHeightM"> & { fromKhufu: FromKhufu };

const FIGURES: readonly QueensPyramidFigures[] = [
  {
    id: "khufu-queen-a",
    name: "Pyramid G I-a",
    // [MR] p. 80: base on a level plane 90 cubits, about 47 m; "the inclination of the faces, measured on the only
    // block still in situ, was 51°50′".
    casingBaseM: 47,
    faceAngleDeg: 51 + 50 / 60,
    azimuthArcmin: AZIMUTH_ARCMIN,
    groundOfId: "khufu",
    fromKhufu: CENTRES.a,
  },
  {
    id: "khufu-queen-b",
    name: "Pyramid G I-b",
    // [MR] p. 84: on level ground "each side ... would have been 90 cubits long (about 47.10 m.)". p. 86: "the batter
    // of the faces of this pyramid was about 51°50′".
    casingBaseM: cubits(90),
    faceAngleDeg: 51 + 50 / 60,
    azimuthArcmin: AZIMUTH_ARCMIN,
    groundOfId: "khufu",
    fromKhufu: CENTRES.b,
  },
  {
    id: "khufu-queen-c",
    name: "Pyramid G I-c",
    // [MR] p. 92: "a base side 85 cubits long", with no figure in metres; the cubit of p. 84 is used.
    casingBaseM: cubits(85),
    // [P] §91: 52°11′ ± 8′, from casing "accidentally uncovered". [MR] p. 92 disagrees: "our measurements indicate a
    // batter of about 51°40′". Petrie's is drawn; the difference is 0.5 m in the height.
    faceAngleDeg: 52 + 11 / 60,
    azimuthArcmin: AZIMUTH_ARCMIN,
    groundOfId: "khufu",
    fromKhufu: CENTRES.c,
  },
];

/**
 * The three as first built. No source that was read prints a height: each is worked out here from the base and the
 * slope, about 29.9 m, 30.0 m and 28.7 m. [EST] `groundOfId`: each is drawn on the base level of the Great Pyramid,
 * though [MR] p. 76 says the ground they stand on "slants from west to east and from north to south".
 */
export const GIZA_QUEENS_PYRAMIDS = FIGURES.map((figures) => ({
  ...figures,
  originalHeightM: heightFromSlopeM(figures.casingBaseM, figures.faceAngleDeg),
}));

export const GIZA_QUEENS_SOURCES = {
  maragioglioRinaldi: {
    label: "Maragioglio & Rinaldi 1965, L'Architettura delle Piramidi Menfite, part IV, pp. 76–92",
    url: "https://www.gizapyramids.org/static/pdf%20library/maragioglio_piramidi.pdf",
  },
  petrieGrid: {
    label: "Petrie 1883, The Pyramids and Temples of Gizeh, chapter 5, §19, the survey grid, pp. 34 to 36, and chapter 12, §91, p. 124",
    url: `${PETRIE_ONLINE}/n72`,
  },
  nellRuggles: {
    label: "Nell & Ruggles 2013, The orientations of the Giza pyramids and associated structures, Table 2a",
    url: "https://arxiv.org/abs/1302.5622",
  },
} as const;
