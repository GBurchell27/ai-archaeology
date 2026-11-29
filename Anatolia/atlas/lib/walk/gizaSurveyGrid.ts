/**
 * Petrie's own survey grid at Giza, used to say where one published point lies from another in metres. The grid is
 * his: it starts from two lines he drew "beyond the N. side" and "beyond the E. side" of the area, in a unit of his
 * own, so its numbers place nothing on a map of the world and are not coordinates of that kind.
 *
 * [P] = Petrie 1883, The Pyramids and Temples of Gizeh, §19, table of co-ordinates, as in `gizaLayout.ts`: pp. 34 to
 *       36, leaves n72 to n74 of the Internet Archive's scan, where every number below was read on the printed page
 *       in 2026-11. The two columns are headed "From North" and "From East": a point with larger numbers lies
 *       further south and further west. True north lies 1°12′22″ ± 6″ east of the grid's north, and an inch is
 *       196.750 ± .001 units. The table letters its marks A to Z and then in Greek; the trench marks are ρ to χ.
 * [D] = Dash, G. 2017. Where, Precisely, are the Three Pyramids of Giza? Working paper, Glen Dash Foundation for
 *       Archaeological Research, revision of 5 May 2017, https://glendash.com/archaeology/working-papers.html. Read
 *       2026-11. It reads the same table as "southings" and "westings" and the grid as turned anticlockwise from true
 *       north, and finds four of Petrie's points within 1.3 cm of a survey of 2015. Only that reading is used: its
 *       own tables did not come through as text.
 *
 * A disagreement, not settled here: [D] finds that 196.713 units to the inch fits the 2015 survey better than the
 * 196.750 [P] prints, two parts in ten thousand. That would lengthen every distance taken from the grid by as much:
 * about 10 cm between the centres of the First and Second pyramids. [P]'s figure is kept, because the distances of
 * [P] §92, which the model draws, were worked out with it: the grid gives them back to within 3 cm.
 */

const INCH_M = 0.0254;
const GRID_UNITS_PER_INCH = 196.75;
/** [P] §19: true north is this far east of the grid's north, in degrees. */
const TRUE_NORTH_EAST_OF_GRID_DEG = 1 + 12 / 60 + 22 / 3600;

export type GridPoint = { fromNorth: number; fromEast: number };

/** [P] §19, "Resulting co-ordinates of points of ancient construction": the centres of the three casing bases. */
export const PETRIE_CENTRES: Readonly<Record<string, GridPoint>> = {
  khufu: { fromNorth: 2758515, fromEast: 2295478 },
  khafre: { fromNorth: 5448171, fromEast: 4939173 },
  menkaure: { fromNorth: 8395877, fromEast: 6856742 },
};

/**
 * [P] §19, "Table of co-ordinates of marked stations": two marks on the small pyramids east of the Great Pyramid,
 * which Petrie numbers 7 to 9 after Vyse (G I-a to G I-c today), and six at the trenches beside them. They are station
 * marks, not casing corners: [P] §90 says he "had not time to uncover the bases".
 */
export const PETRIE_STATIONS = {
  /** Station A, "S.W. corner of the 9th Pyramid". */
  southWestCornerOfNinth: { fromNorth: 3987140, fromEast: 935234 },
  /** Station S, "W. side of 7th Pyramid". (R is the "Staff on top of" the First Pyramid.) */
  westSideOfSeventh: { fromNorth: 3007571, fromEast: 915729 },
  /**
   * The marks at the ends of the three rock-cut trenches east of the Great Pyramid, which `gizaBoatPits.ts` compares
   * with the ends [P] §29 gives. The text does not say what each mark stands on. [P] prints both numbers of the
   * south end of the North Trench with a query.
   */
  northTrenchNorthEnd: { fromNorth: 2082608, fromEast: 1180207 },
  northTrenchSouthEnd: { fromNorth: 2514650, fromEast: 1175360 },
  southTrenchNorthEnd: { fromNorth: 3051826, fromEast: 1184632 },
  southTrenchSouthEnd: { fromNorth: 3463988, fromEast: 1180826 },
  eastNorthEastTrenchWestEnd: { fromNorth: 2678581, fromEast: 881168 },
  eastNorthEastTrenchEastEnd: { fromNorth: 2648862, fromEast: 568721 },
} as const satisfies Record<string, GridPoint>;

/** How far `point` lies south and east of `origin`, in metres, measured along true north and true east. */
export function metresOnTrueAxes(point: GridPoint, origin: GridPoint): { southM: number; eastM: number } {
  const unitM = INCH_M / GRID_UNITS_PER_INCH;
  const gridSouthM = (point.fromNorth - origin.fromNorth) * unitM;
  const gridWestM = (point.fromEast - origin.fromEast) * unitM;
  const turnRad = (TRUE_NORTH_EAST_OF_GRID_DEG * Math.PI) / 180;
  return {
    southM: gridSouthM * Math.cos(turnRad) + gridWestM * Math.sin(turnRad),
    eastM: gridSouthM * Math.sin(turnRad) - gridWestM * Math.cos(turnRad),
  };
}
