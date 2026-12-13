/**
 * The three trenches cut in the rock east of the Great Pyramid, usually called boat pits, as plain outlines on the
 * ground. Figures and plan maths only: `components/walk/GizaGroundOutlines.tsx` draws them.
 *
 * They are in the standing model and not in a hypothesis layer (docs/philosophy.md, principles 3 and 9) because they
 * are excavated, measured cuttings that a visitor can see today: a fact, not a reading. What they held is a reading
 * and is not stated or drawn. Each is a flat dark shape lying on the ground, not a dug pit and not a hull: Petrie
 * found no bottom in the north trench and gives no section of the south one, so no profile is modelled, and nothing
 * here stops a walker.
 *
 * [P]   = Petrie 1883, The Pyramids and Temples of Gizeh, as in `gizaLayout.ts`. §28 and §29 (pp. 46 to 49, leaves
 *         n84 to n87 of the Internet Archive's scan, read on the printed page in 2026-11) give each trench from "the
 *         E. side of the Pyramid, and a central line at right angles to that": a distance along the side from the
 *         central line, and a distance out from the base. §19 is the survey grid of `gizaSurveyGrid.ts`.
 * [MR]  = Maragioglio & Rinaldi 1965, part IV, p. 70, as in `gizaQueensPyramids.ts`, read again in 2026-11. Its end
 *         widths (3.41 m and 5.22 m), its distances from the middle line (35.05 m and 35.32 m) and its angle
 *         (76°02′) are [P] §29's figures in metres. Its own: pits (1) and (2), the north and south ones, "have a
 *         maximum width of about 15 cubits and are 100 cubits long"; pit (1) "has been filled-in with debris and is
 *         no longer visible today"; pit (2) "is not filled with debris: it is about 8 m. deep"; pit (3) "starts
 *         about 9 m. to the east of the temple facade" and "its total length is about 45.50 m.: a stair, consisting
 *         of 18 steps, takes up 21.70 of this distance". Only the cards quote it; nothing is drawn from it.
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * [EST] for all three: the central line is taken to pass through the pyramid's centre, the east side to be turned by
 * the mean of the four sides, and the sides of each outline to run straight between its two end widths. The real
 * plans are not straight-sided.
 *
 * Disagreements, kept and not settled:
 * - South trench. [P] §29 prints the inner end 1390.7 inches from the central line, the outer end 3430.4 and the
 *   axial length 2093.7, but the two ends are 2039.7 apart. The marks of §19 are 2094 inches apart, so the inner end
 *   and the length are drawn, and the printed outer end is taken as the figure in error. That choice is this model's.
 * - The marks of §19 lie 0.5 to 3 m from the ends drawn. §19 queries the mark at the south end of the north
 *   trench, and §29 says the inner end of that trench "is not very exactly fixed".
 * - North trench. [P] §29 dug "about 220 below the rock surface, without finding any bottom": 220 inches, 5.59 m.
 *   [MR] reports him as saying "more than 5.10 m. deep". Petrie's own figure is the one the card gives.
 * - East-north-east trench. [P] fixed the outer end; the inner end was "lost under high heaps of chips". His two marks
 *   are 40.5 m apart, he reckons 2112.6 inches (53.7 m) along the axis from the basalt pavement, and [MR] gives
 *   about 45.50 m including a stair of 18 steps. The outline runs from the outer end for the distance between the marks.
 */

import type { ModelSource, PlanPoint } from "./enclosureModel";
import { PETRIE_ONLINE } from "./gizaLayout";
import { PETRIE_CENTRES, PETRIE_STATIONS, metresOnTrueAxes } from "./gizaSurveyGrid";
import type { LandmarkPlace } from "./landmarks";
import type { Pyramid } from "./pyramidModel";

const INCH_M = 0.0254;
const inches = (count: number) => count * INCH_M;
const DEGREE = Math.PI / 180;

type StationId = keyof typeof PETRIE_STATIONS;

/** A point as [P] §28 and §29 give it: north of the central line, and out from the east side of the casing base. */
export type FromEastSide = { northM: number; eastOfBaseM: number };

export type BoatPitFigures = {
  id: string;
  /** The two ends of the axis, the one nearer the pyramid's middle first. */
  axisEnds: readonly [FromEastSide, FromEastSide];
  /** The width at each of those ends. */
  endWidthsM: readonly [number, number];
  /** [P] §19: the survey marks at the same two ends. */
  marks: readonly [StationId, StationId];
};

/** [P] §29, south trench: "at the outer end its width is 205 to 206, and at the inner end 134.2". */
const SOUTH_TRENCH_WIDTHS_M = [inches(134.2), inches(205.5)] as const;
/** [P] §29: the east-north-east trench is 152.8 inches wide near the top at its outer end. [EST] the same all along. */
const EAST_NORTH_EAST_WIDTH_M = inches(152.8);
/** [P] §29: its axis lies 76°02′26″ from the east face, opening eastward from north. */
const EAST_NORTH_EAST_BEARING_RAD = (76 + 2 / 60 + 26 / 3600) * DEGREE;
/** [P] §29: the outer end of its axis is 848.3 inches north of the central line and 4213.2 from the base. */
const EAST_NORTH_EAST_OUTER_END: FromEastSide = { northM: inches(848.3), eastOfBaseM: inches(4213.2) };

const markFromKhufu = (station: StationId) => metresOnTrueAxes(PETRIE_STATIONS[station], PETRIE_CENTRES.khufu);

/** How far apart two marks of [P] §19 are. */
export function marksApartM(first: StationId, second: StationId): number {
  const [from, to] = [markFromKhufu(first), markFromKhufu(second)];
  return Math.hypot(to.southM - from.southM, to.eastM - from.eastM);
}

/** The inner end of the east-north-east trench as drawn: back along the axis from the outer end, as far as the marks are apart. */
function eastNorthEastInnerEnd(): FromEastSide {
  const lengthM = marksApartM("eastNorthEastTrenchWestEnd", "eastNorthEastTrenchEastEnd");
  return {
    northM: EAST_NORTH_EAST_OUTER_END.northM - lengthM * Math.cos(EAST_NORTH_EAST_BEARING_RAD),
    eastOfBaseM: EAST_NORTH_EAST_OUTER_END.eastOfBaseM - lengthM * Math.sin(EAST_NORTH_EAST_BEARING_RAD),
  };
}

export const GIZA_BOAT_PITS: readonly BoatPitFigures[] = [
  {
    id: "khufu-boat-pit-north",
    // [P] §29: inner end 1380.0 inches from the central line, outer end 3510.2; the axis 1080.6 and 1085.5 from the base.
    axisEnds: [{ northM: inches(1380), eastOfBaseM: inches(1080.6) }, { northM: inches(3510.2), eastOfBaseM: inches(1085.5) }],
    // [EST] [P] gives no width for this trench: the south trench's are drawn.
    endWidthsM: SOUTH_TRENCH_WIDTHS_M,
    marks: ["northTrenchSouthEnd", "northTrenchNorthEnd"],
  },
  {
    id: "khufu-boat-pit-south",
    // [P] §29: inner end 1390.7 inches from the central line, axial length 2093.7; the axis 1125.4 and 1122.9 from the base.
    // (1125.5 stood here until 2026-11, from a transcription of the book; the first edition prints 1125.4.)
    axisEnds: [{ northM: -inches(1390.7), eastOfBaseM: inches(1125.4) }, { northM: -inches(1390.7 + 2093.7), eastOfBaseM: inches(1122.9) }],
    endWidthsM: SOUTH_TRENCH_WIDTHS_M,
    marks: ["southTrenchNorthEnd", "southTrenchSouthEnd"],
  },
  {
    id: "khufu-boat-pit-east-north-east",
    axisEnds: [eastNorthEastInnerEnd(), EAST_NORTH_EAST_OUTER_END],
    endWidthsM: [EAST_NORTH_EAST_WIDTH_M, EAST_NORTH_EAST_WIDTH_M],
    marks: ["eastNorthEastTrenchWestEnd", "eastNorthEastTrenchEastEnd"],
  },
];

/**
 * Published lengths the check compares the outlines with. [MR] p. 70: the pair "are 100 cubits long"; p. 60 equates
 * 100 cubits with 52.40 m.
 */
export const BOAT_PIT_PUBLISHED_LENGTHS_M = {
  northAxis: inches(2130.2),
  southAxis: inches(2093.7),
  southBetweenPrintedEnds: inches(3430.4 - 1390.7),
  pairHundredCubits: 52.4,
  eastNorthEastFromBasalt: inches(2112.6),
  eastNorthEastWithStair: 45.5,
} as const;

/** A flat shape on the ground in walk metres: a strip along an axis, with its width at each end of the axis. */
export type GroundStrip = {
  id: string;
  axis: readonly [PlanPoint, PlanPoint];
  endWidthsM: readonly [number, number];
};

/** A pit placed in walk metres, with the marks of the survey at its two ends. */
export type BoatPit = GroundStrip & { marks: readonly [PlanPoint, PlanPoint] };

export type EastSide = Pick<Pyramid, "centre" | "casingBaseM" | "azimuthArcmin">;

/** A point of [P] §28 or §29 in walk metres: along and out from an east side that is turned with the pyramid. */
export function fromEastSide(khufu: EastSide, { northM, eastOfBaseM }: FromEastSide): PlanPoint {
  const turnRad = (khufu.azimuthArcmin / 60) * DEGREE;
  const eastM = khufu.casingBaseM / 2 + eastOfBaseM;
  return [khufu.centre[0] + eastM * Math.cos(turnRad) + northM * Math.sin(turnRad), khufu.centre[1] + eastM * Math.sin(turnRad) - northM * Math.cos(turnRad)];
}

/** The pits in walk metres, placed from the Great Pyramid as it stands in the walk. */
export function placeBoatPits(khufu: EastSide): BoatPit[] {
  const markInWalk = (station: StationId): PlanPoint => [khufu.centre[0] + markFromKhufu(station).eastM, khufu.centre[1] + markFromKhufu(station).southM];
  return GIZA_BOAT_PITS.map(({ id, axisEnds, endWidthsM, marks }) => ({
    id,
    axis: [fromEastSide(khufu, axisEnds[0]), fromEastSide(khufu, axisEnds[1])],
    endWidthsM,
    marks: [markInWalk(marks[0]), markInWalk(marks[1])],
  }));
}

export const pitLengthM = ({ axis: [from, to] }: Pick<GroundStrip, "axis">) => Math.hypot(to[0] - from[0], to[1] - from[1]);

export const pitMiddle = ({ axis: [from, to] }: Pick<GroundStrip, "axis">): PlanPoint => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

/** The outline cut across every `stepM` or less from one end to the other: the two edges at each cut. */
export function pitCrossSections(pit: GroundStrip, stepM: number): [PlanPoint, PlanPoint][] {
  const [[fromEast, fromSouth], [toEast, toSouth]] = pit.axis;
  const lengthM = pitLengthM(pit);
  const across = [-(toSouth - fromSouth) / lengthM, (toEast - fromEast) / lengthM];
  const count = Math.max(1, Math.ceil(lengthM / stepM));
  return Array.from({ length: count + 1 }, (_, cut) => {
    const along = cut / count;
    const halfWidthM = (pit.endWidthsM[0] + (pit.endWidthsM[1] - pit.endWidthsM[0]) * along) / 2;
    const [east, south] = [fromEast + (toEast - fromEast) * along, fromSouth + (toSouth - fromSouth) * along];
    return [[east - across[0] * halfWidthM, south - across[1] * halfWidthM], [east + across[0] * halfWidthM, south + across[1] * halfWidthM]];
  });
}

/** The four corners of a pit's outline, in order round it. */
export function pitOutline(pit: GroundStrip): PlanPoint[] {
  const [[nearLeft, nearRight], [farLeft, farRight]] = pitCrossSections(pit, pitLengthM(pit));
  return [nearLeft, nearRight, farRight, farLeft];
}

const LOOK_HEIGHT_M = 1.6;
/** [EST] The card shows this far beyond a pit's ends, and to a flyer this far above it; the gold ring floats this high. */
const CARD_BEYOND_END_M = 8;
const CARD_REACH_HEIGHT_M = 60;
const MARKER_ABOVE_GROUND_M = 12;

/**
 * Where a flat shape's card shows, on a ground of y = 0: within `reachM` of its middle and a margin more. The reach is
 * half its length unless a shorter one is given.
 */
export function groundStripLandmarkPlace(strip: GroundStrip, reachM = pitLengthM(strip) / 2): LandmarkPlace {
  const [east, south] = pitMiddle(strip);
  return { positionM: [east, LOOK_HEIGHT_M, south], markerM: [east, MARKER_ABOVE_GROUND_M, south], rangeM: reachM + CARD_BEYOND_END_M, surrounds: true, reachHeightM: CARD_REACH_HEIGHT_M };
}

/** Where each pit's card shows. `boatPitGroundLevelsM` gives what to raise each by. */
export function boatPitLandmarkPlaces(pits: readonly GroundStrip[]): Record<string, LandmarkPlace> {
  return Object.fromEntries(pits.map((pit) => [pit.id, groundStripLandmarkPlace(pit)]));
}

/** The level of the ground at the middle of each pit, by pit id. */
export function boatPitGroundLevelsM(pits: readonly GroundStrip[], groundAt: (east: number, south: number) => number): Record<string, number> {
  return Object.fromEntries(pits.map((pit) => [pit.id, groundAt(...pitMiddle(pit))]));
}

const PETRIE = "Petrie 1883, The Pyramids and Temples of Gizeh";

export const GIZA_BOAT_PIT_SOURCES = {
  petrieTrenches: { label: `${PETRIE}, chapter 6, §28 and §29, the trenches, pp. 46 to 49`, url: `${PETRIE_ONLINE}/n84` },
} as const satisfies Record<string, ModelSource>;
