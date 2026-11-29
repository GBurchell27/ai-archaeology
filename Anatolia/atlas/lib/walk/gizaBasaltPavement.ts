/**
 * The rock-cut bed of the basalt pavement east of the Great Pyramid, as a plain outline on the ground. Figures only:
 * `gizaBoatPits.ts` has the plan maths and `components/walk/GizaGroundOutlines.tsx` draws it.
 *
 * It is in the standing model and not in a hypothesis layer (docs/philosophy.md, principles 3 and 9) for the reason
 * the trenches are: a cutting in the rock that was excavated and measured, a fact and not a reading. The building the
 * pavement floored is another matter. Its walls, pillars and rooms are known from a reconstructed plan, and of that
 * plan the sources read give two figures only, so nothing of the temple is drawn, in any layer.
 *
 * [P]   = Petrie 1883, The Pyramids and Temples of Gizeh, §28, p. 46 (leaf n84 of the Internet Archive's scan, read on
 *         the printed page in 2026-11), as in `gizaLayout.ts`. "Only about a quarter of this pavement remains in
 *         situ, and none of it around the edges; the position of it can therefore only be settled by the edge of the
 *         rock-cut bed of it. This bed was traced by excavating around its N., E., and S. sides; but on the inner
 *         side, next to the Pyramid, no edge could be found". He gives "the dimensions of the rock bed of the basalt
 *         paving" from the east side of the pyramid and the central line, as he does the trenches.
 * [MR]  = Maragioglio & Rinaldi 1965, part IV, p. 60, as in `gizaQueensPyramids.ts`, read 2026-11: the pavement is
 *         that of the court of the upper temple, of which "very little remains today but its south, east and north
 *         limits have been determined", while "to the west near the pyramid it is destroyed to such an extent that
 *         even the original plan here is quite uncertain". "About one fourth of the original paving still exists
 *         today."
 * [EST] = estimated or assumed for this model. Not a published figure.
 *
 * [EST] the west edge. [P] found none and prints "Width traced 1006.6 + x": the outline stops where his tracing
 * did, 1006.6 inches in from the east edge. [EST] also that his "N.W." and "S.W." distances are taken at that edge,
 * and that the outline has square ends: its corners lie up to 0.21 m from the printed ones, and the skew [P] notes
 * ("the angles are bad, running 15 inches skew") is not drawn.
 *
 * Disagreements, kept and not settled:
 * - [MR] p. 60 gives the temple as "52.40 m. long, i. e. 100 cubits" from north to south, with its façade "53.35 m.
 *   (about 102 cubits) from the pyramid base", and says "We have taken these measurements in cubits from one of
 *   Lauer's plans". [P]'s bed is 2123.7 inches (53.94 m) from north to south and 2148 to 2153 inches (54.56 to
 *   54.69 m) from the base, each about 1.4 m more, though a pavement should lie inside the walls round it. [P]'s
 *   figures are measured and are drawn; [MR]'s come off a plan and only the card gives them.
 * - [P] reads the plan as "two adjacent squares of about 1,060 inches in the side", which would carry the pavement
 *   some 70 inches further toward the pyramid than he traced it. That is his reading and is not drawn.
 */

import type { ModelSource } from "./enclosureModel";
import { fromEastSide, type EastSide, type FromEastSide, type GroundStrip } from "./gizaBoatPits";
import { PETRIE_ONLINE } from "./gizaLayout";

const INCH_M = 0.0254;
const inches = (count: number) => count * INCH_M;

export const BASALT_PAVEMENT_ID = "khufu-basalt-pavement";

/** [P] §28: "Width traced 1006.6 + x", from east to west. */
const WIDTH_TRACED_M = inches(1006.6);

/**
 * [P] §28, the four corners of the bed. North to south "from mid-line of Pyramid": 1046.0 to the N.E., 1077.7 to the
 * S.E., 1061.9 to the N.W. and 1062.8 to the S.W. "E. side, from Pyramid base": 2153.0 at the N. end, 2148.0 at the S.
 * [EST] the two western corners stand the width traced in from the eastern ones.
 */
export const BASALT_PAVEMENT_PRINTED_CORNERS: Readonly<Record<"northEast" | "southEast" | "southWest" | "northWest", FromEastSide>> = {
  northEast: { northM: inches(1046), eastOfBaseM: inches(2153) },
  southEast: { northM: -inches(1077.7), eastOfBaseM: inches(2148) },
  southWest: { northM: -inches(1062.8), eastOfBaseM: inches(2148) - WIDTH_TRACED_M },
  northWest: { northM: inches(1061.9), eastOfBaseM: inches(2153) - WIDTH_TRACED_M },
};

const midway = (first: FromEastSide, second: FromEastSide): FromEastSide => ({ northM: (first.northM + second.northM) / 2, eastOfBaseM: (first.eastOfBaseM + second.eastOfBaseM) / 2 });

/** Published sizes the check compares the outline with. [P] §28: "Total length 2123.7 E. side. 2124.7 W. side." */
export const BASALT_PAVEMENT_PUBLISHED_M = {
  petrieEastSide: inches(2123.7),
  petrieWestSide: inches(2124.7),
  petrieEastSideFromBase: [inches(2148), inches(2153)],
  // [MR] p. 60, from a plan by Lauer.
  templeNorthToSouth: 52.4,
  templeFrontFromBase: 53.35,
} as const;

/** The bed in walk metres: a strip from the middle of its north edge to the middle of its south edge, as wide as [P] traced it. */
export function placeBasaltPavement(khufu: EastSide): GroundStrip {
  const { northEast, southEast, southWest, northWest } = BASALT_PAVEMENT_PRINTED_CORNERS;
  return {
    id: BASALT_PAVEMENT_ID,
    axis: [fromEastSide(khufu, midway(northEast, northWest)), fromEastSide(khufu, midway(southEast, southWest))],
    endWidthsM: [WIDTH_TRACED_M, WIDTH_TRACED_M],
  };
}

export const GIZA_PAVEMENT_SOURCES = {
  petriePavement: { label: "Petrie 1883, The Pyramids and Temples of Gizeh, chapter 6, §28, the basalt pavement, p. 46", url: `${PETRIE_ONLINE}/n84` },
} as const satisfies Record<string, ModelSource>;
