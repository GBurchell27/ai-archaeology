/**
 * The layers offered for Giza: the casing as first built, which names whose reconstruction it is and what in it is
 * this model's own; the two voids reported from muon counts, which nobody has entered; and one measured drawing, the
 * three pyramids cut open, which is not a conjecture.
 */

import { KHAFRE_INTERIOR_SOURCES } from "./gizaKhafreInterior";
import { KHUFU_INTERIOR_SOURCES } from "./gizaKhufuInterior";
import { GIZA_SOURCES } from "./gizaLayout";
import { MENKAURE_INTERIOR_SOURCES } from "./gizaMenkaureInterior";
import { GIZA_MUON_SOURCES, GIZA_MUON_VOIDS } from "./gizaMuonVoids";
import { GIZA_QUEENS_SOURCES } from "./gizaQueensPyramids";
import type { HypothesisLayer, LayerViewpoint } from "./hypothesisLayers";

/**
 * [EST] Where "Show me" stands the walker, in walk metres from the start: on open ground south-east of the three small
 * pyramids, which are out of sight behind the Great Pyramid from the start, looking north-west along their row with
 * the Great Pyramid behind them. A camera position chosen by eye, not a find. The check keeps it on the ground,
 * outside every footprint and inside the walk radius.
 */
const BESIDE_THE_SMALL_PYRAMIDS: LayerViewpoint = { standAt: [500, -330], lookAt: [390, 12, -500] };

/**
 * [EST] Where "Show me" stands the walker to see the cut, in walk metres from the start: on open ground about 130 m
 * east of the Great Pyramid's centre, between the edge of the pit the cut opens and the basalt pavement, looking due
 * west at the cut face at about the height of the Queen's Chamber. A camera position chosen by eye, not a find.
 */
const EAST_OF_THE_CUT: LayerViewpoint = { standAt: [329, -560], lookAt: [206, 24, -560] };

export const GIZA_HYPOTHESES: readonly HypothesisLayer[] = [
  {
    id: "casing",
    label: "Casing and point as first built",
    note:
      "Petrie worked out each pyramid's first height from its casing base and the slope of the casing stones he found in place: about 146.7 m, 143.9 m and 65.1 m. " +
      "The smooth faces and points drawn are that reconstruction, see-through over the cores that stand. The points are computed, not measured; the two tones are this model's own, " +
      "the darker for the granite Petrie records on the lowest quarter of the third pyramid. " +
      "The three small pyramids east of the Great Pyramid are drawn from the bases and slopes Maragioglio and Rinaldi give (Petrie's slope for the southern one): about 29.9 m, 30.0 m and 28.7 m high, " +
      "heights worked out by this model. Their places are worked out from two marks of Petrie's survey and are good to about ten metres at best, and they stand on the Great Pyramid's base level, which is this model's assumption.",
    where: "Drawn over all three pyramids, and as three small pyramids east of the Great Pyramid, which are behind it from the start.",
    viewpoint: BESIDE_THE_SMALL_PYRAMIDS,
    sources: [GIZA_SOURCES.khufu, GIZA_SOURCES.khafre, GIZA_SOURCES.menkaure, ...Object.values(GIZA_QUEENS_SOURCES)],
  },
  {
    id: "muonVoids",
    label: "Voids reported from muon counts (ScanPyramids)",
    note:
      "The ScanPyramids mission counted cosmic-ray muons passing through the Great Pyramid and reported two places where fewer were stopped than solid masonry would stop. " +
      "Nobody has entered either, and neither paper says what it was for. They are drawn as blue blocks seen through the stone, not as rooms. " +
      "The corridor behind the gabled blocks over the entrance (Procureur and others 2023) is about 9 m long and 2 m by 2 m, level, about 20 m above the ground. " +
      "The Big Void above the Grand Gallery (Morishima and others 2017) is at least 30 m long with a section comparable to the gallery's; the paper leaves open whether it is level or sloping, and one void or several. " +
      GIZA_MUON_VOIDS.map((detected) => `${detected.name.split(" (")[0]}: ${detected.estimated}`).join(" "),
    where: "Inside the Great Pyramid, seen through its north and east sides. Cut the pyramids open as well to see the blocks beside the rooms Petrie measured.",
    viewpoint: EAST_OF_THE_CUT,
    sources: [GIZA_MUON_SOURCES.corridor, GIZA_MUON_SOURCES.bigVoid],
  },
  {
    id: "section",
    label: "The three pyramids cut open",
    measured: true,
    note:
      "The part of each pyramid east of its passages is taken away, on an upright north to south plane through the entrance passage as Petrie fixed it: 287 inches (about 7.3 m) east of the centre in the Great Pyramid, 490.3 inches (about 12.5 m) east in the second, and through the middle of the third. " +
      "In the Great Pyramid " +
      "the passages and chambers show in the cut as he measured them, and the ground east of the cut is opened down to the subterranean chamber, about 30 m below the pavement. " +
      "The five spaces over the King's Chamber are Perring's, with levels shared out by this model; the two air channels lie west of the cut and do not show in it. " +
      "In the second and third pyramids the rooms are of Petrie's sizes, but their levels and places rest on Perring's measurements of 1837 and, in the second, on this model's reckoning from them, since no floor level is printed. " +
      "The second pyramid's lower chamber and the third's granite and loculus chambers lie west of the cut and do not show in it. " +
      "The flat tones of the cut face and the pit, and the lit tones of the rooms, are a way of drawing: the rooms are dark, the rock rises some way into the masonry, and no one has cut a pyramid.",
    where: "Each is seen from its east side; \"Show me\" stands east of the Great Pyramid. Fly into the cut there to enter the King's Chamber, the Queen's Chamber and the Grand Gallery. Most rooms of the other two lie below the base, where no one can fly, and are seen from above in the opened ground. The rooms are there whether the cut is on or off.",
    viewpoint: EAST_OF_THE_CUT,
    sources: [KHUFU_INTERIOR_SOURCES.summary, KHUFU_INTERIOR_SOURCES.perring, ...Object.values(KHAFRE_INTERIOR_SOURCES), ...Object.values(MENKAURE_INTERIOR_SOURCES)],
  },
];
