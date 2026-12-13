/**
 * Text for the landmark cards at Giza: one for each pyramid the model draws, one for each of the three small
 * pyramids it shows only as first built, one for each of the three rock-cut trenches east of the Great Pyramid
 * (`gizaBoatPits.ts`, where each figure has its section) and one for the bed of the basalt pavement between them
 * (`gizaBasaltPavement.ts`). Measurements are stated as their authors'; `placeId` names a pyramid of gizaLayout.ts or
 * gizaQueensPyramids.ts, a trench of gizaBoatPits.ts or the pavement. There are no photographs, so no positions for them.
 */

import { BASALT_PAVEMENT_ID, GIZA_PAVEMENT_SOURCES } from "./gizaBasaltPavement";
import { GIZA_BOAT_PIT_SOURCES } from "./gizaBoatPits";
import { ROUTE_CARDS } from "./gizaCausewaySites";
import { GIZA_INTERIOR_LANDMARKS } from "./gizaInteriorLandmarks";
import { GIZA_SOURCES } from "./gizaLayout";
import { GIZA_QUEENS_SOURCES } from "./gizaQueensPyramids";
import { GIZA_SURROUND_LANDMARKS } from "./gizaSurroundLandmarks";
import type { Landmark, SiteLandmarks } from "./landmarks";

const LANDMARKS: readonly Landmark[] = [
  {
    id: "khufu",
    name: "Pyramid of Khufu, the Great Pyramid",
    enclosureId: "khufu",
    placeId: "khufu",
    description:
      "Petrie's survey of 1880 to 1882 measured the casing base at a mean of 9068.8 inches a side, about 230.35 m, and the slope of the faces at 51°52′, which gives a first height of 5776 inches, about 146.7 m. " +
      "The casing is gone but for stones at the foot. The core that stands rises to about 137.4 m and ends in a flat top some 11 m across. " +
      "Its sides are turned a mean of 3′43″ anticlockwise from the cardinal directions.",
    source: GIZA_SOURCES.khufu,
  },
  {
    id: "khafre",
    name: "Pyramid of Khafre, the Second Pyramid",
    enclosureId: "khafre",
    placeId: "khafre",
    description:
      "Petrie measured the base at a mean of 8474.9 inches a side, about 215.3 m, and put the slope of the faces at about 53°10′, which gives a first height of 5664 inches, about 143.9 m. " +
      "Casing still stands on the upper part: Perring, measuring for Vyse in 1837, found the pyramid 447 ft 6 in high, about 136.4 m, and the casing gone to within 130 to 150 ft of the top. " +
      "Petrie records the lowest course of casing as granite and the upper part as limestone. " +
      "Its sides are turned a mean of 5′26″ anticlockwise from the cardinal directions.",
    source: GIZA_SOURCES.khafre,
  },
  {
    id: "menkaure",
    name: "Pyramid of Menkaure, the Third Pyramid",
    enclosureId: "menkaure",
    placeId: "menkaure",
    description:
      "Petrie measured the base at a mean of 4153.6 inches a side, about 105.5 m, and put the slope of the faces at about 51°, which gives a first height of 2564 inches, about 65.1 m; Perring, measuring for Vyse in 1837, found it standing 203 ft high, about 61.9 m. " +
      "The lowest sixteen courses of casing were granite, reaching a quarter of the height. " +
      "Petrie found granite casing in place at the foot of every side, as high as the fourth course where he measured it, and broken stubs of it up to the sixteenth; " +
      "he does not say how much of each side it covers, so the model draws none of it as standing. " +
      "Its sides are turned a mean of 14′3″ clockwise from the cardinal directions, the opposite way to the other two.",
    source: GIZA_SOURCES.menkaure,
  },
  {
    id: "khufu-queen-a",
    name: "Pyramid G I-a, the northern small pyramid",
    enclosureId: "khufu-queen-a",
    placeId: "khufu-queen-a",
    description:
      "The northernmost of three small pyramids east of the Great Pyramid, and a ruin: Maragioglio and Rinaldi, who studied it in the 1960s, call it the most ruined of the three, having lost about two thirds of its height. " +
      "They give its base as 90 cubits, about 47 m, and the slope of the one casing block left in place as 51°50′. " +
      "The model draws nothing of it but the mound in the ground; the layer of casing as first built shows the form those two figures give, about 29.9 m high, a height worked out here and not printed by them. " +
      "Its place is worked out from two marks of Petrie's survey and the distances Maragioglio and Rinaldi give, and is good to about ten metres at best.",
    source: GIZA_QUEENS_SOURCES.maragioglioRinaldi,
  },
  {
    id: "khufu-queen-b",
    name: "Pyramid G I-b, the middle small pyramid",
    enclosureId: "khufu-queen-b",
    placeId: "khufu-queen-b",
    description:
      "The middle one of the three small pyramids, better kept than its northern neighbour: Maragioglio and Rinaldi record its second step, the remains of a third, and casing at its foot. " +
      "They measured its east side at 48.90 m on the sloping ground, reckoned the base on level ground at 90 cubits, about 47.10 m, and put the slope of the faces at about 51°50′. " +
      "Nell and Ruggles found its east and west sides 1′ and 15′ of arc west of north. " +
      "The layer of casing as first built shows that form, about 30 m high by this model's own reckoning.",
    source: GIZA_QUEENS_SOURCES.maragioglioRinaldi,
  },
  {
    id: "khufu-queen-c",
    name: "Pyramid G I-c, the southern small pyramid",
    enclosureId: "khufu-queen-c",
    placeId: "khufu-queen-c",
    description:
      "The southernmost and best kept of the three: Maragioglio and Rinaldi could see the three steps of its core and some courses of white limestone casing. " +
      "They measured its east side at about 46.50 m and reckoned the base at 85 cubits, a little smaller than the other two. " +
      "Two measurements of its slope differ: Petrie found 52°11′ on casing uncovered by chance in his day, and Maragioglio and Rinaldi about 51°40′. " +
      "The layer of casing as first built draws Petrie's slope, which gives a height of about 28.7 m by this model's own reckoning.",
    source: GIZA_QUEENS_SOURCES.maragioglioRinaldi,
  },
  {
    id: "khufu-boat-pit-north",
    name: "North boat pit, Petrie's North Trench",
    enclosureId: "khufu-boat-pit-north",
    placeId: "khufu-boat-pit-north",
    description:
      "One of two long trenches cut in the rock beside the east face of the Great Pyramid, usually called boat pits. " +
      "Petrie measured its axis at 2130.2 inches, about 54.1 m, starting 35.05 m north of the middle of the pyramid's east side and about 27.5 m out from the base, and dug about 5.6 m into the rock without finding a bottom. " +
      "Maragioglio and Rinaldi (1965, part IV, p. 70) give the pair as 100 cubits long and at most about 15 cubits wide, and say that in their day this one had been filled in with debris and could not be seen. " +
      "The dark shape on the ground runs between Petrie's two ends, the inner of which he calls not very exactly fixed; he gives no width here, so the widths are those of the south trench, and the straight sides are this model's own.",
    source: GIZA_BOAT_PIT_SOURCES.petrieTrenches,
  },
  {
    id: "khufu-boat-pit-south",
    name: "South boat pit, Petrie's South Trench",
    enclosureId: "khufu-boat-pit-south",
    placeId: "khufu-boat-pit-south",
    description:
      "The southern of the two long rock-cut trenches beside the east face of the Great Pyramid, which Maragioglio and Rinaldi (1965, part IV, p. 70) found open and about 8 m deep. " +
      "Petrie found it more regular than the northern one, about 3.4 m wide at the end nearer the middle of the pyramid's side and about 5.2 m at the far end, with a ledge round the inner end. " +
      "His figures do not quite agree: he prints the axis as 2093.7 inches long, about 53.2 m, and the two marks of his survey are as far apart, but the two ends he prints are 2039.7 inches apart. " +
      "The dark shape on the ground runs from his inner end for the printed length, with straight sides between the two measured widths, which is this model's own simplification.",
    source: GIZA_BOAT_PIT_SOURCES.petrieTrenches,
  },
  {
    id: "khufu-boat-pit-east-north-east",
    name: "East-north-east boat pit, Petrie's E.N.E. Trench",
    enclosureId: "khufu-boat-pit-east-north-east",
    placeId: "khufu-boat-pit-east-north-east",
    description:
      "A third rock-cut trench east of the Great Pyramid, running outward at 76°02′ from the line of its east side. " +
      "Petrie fixed its outer end, 107 m from the base, and found it about 3.9 m wide there, with a floor about 5 m down that slopes and steps; its inner end was lost under heaps of chips in his day. " +
      "Its length depends on whom you read: the two marks of Petrie's survey are 40.5 m apart, he reckoned 53.7 m along the axis from the basalt pavement, and Maragioglio and Rinaldi (1965, part IV, p. 70) give about 45.50 m including a stair of 18 steps. " +
      "The dark shape on the ground runs from Petrie's outer end for the distance between his two marks, at one width, so it may be some metres short at the inner end.",
    source: GIZA_BOAT_PIT_SOURCES.petrieTrenches,
  },
  {
    id: BASALT_PAVEMENT_ID,
    name: "Basalt pavement east of the Great Pyramid",
    enclosureId: BASALT_PAVEMENT_ID,
    placeId: BASALT_PAVEMENT_ID,
    description:
      "A pavement of sawn basalt blocks on a bed of limestone, which Maragioglio and Rinaldi (1965, part IV, p. 60) describe as the floor of the court of the pyramid's upper temple; about a quarter of it was left in Petrie's day and in theirs. " +
      "Petrie traced the rock-cut bed it lay in on its north, east and south sides: 2123.7 inches from north to south, about 53.9 m, with its east side about 54.6 m out from the pyramid's base, and no edge to be found on the side toward the pyramid. " +
      "Maragioglio and Rinaldi give the temple as 52.40 m from north to south with its front 53.35 m from the base, figures they took from a plan by Lauer, and call its western part destroyed and its plan there quite uncertain. " +
      "The grey shape on the ground is Petrie's bed as far as he traced it, about 25.6 m wide, with square ends that are this model's own; no wall, pillar or room of the temple is drawn.",
    source: GIZA_PAVEMENT_SOURCES.petriePavement,
  },
];

/** The cards above, those of the rooms inside the Great Pyramid, and those around the pyramids (share-alike source, own file). */
export const GIZA_LANDMARKS: SiteLandmarks = { landmarks: [...LANDMARKS, ...ROUTE_CARDS, ...GIZA_INTERIOR_LANDMARKS, ...GIZA_SURROUND_LANDMARKS], photographsPositionsM: {} };
