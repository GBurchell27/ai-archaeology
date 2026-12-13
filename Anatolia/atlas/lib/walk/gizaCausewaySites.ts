/**
 * Excavated features of Khafre's causeway route. Only measurements and paraphrase.
 * [H] Hawass 2007, The Discovery of the Osiris Shaft at Giza, pp. 381–390 and discussion.
 * [F] Flentye 2018, The Art and Archaeology of the Giza Plateau, Khafra's complex.
 * [EST] Drawing choices, not survey stations. All distances in metres.
 */
import type { PlanPoint } from "./enclosureModel";
import type { GroundStrip } from "./gizaBoatPits";
import type { HypothesisLayer } from "./hypothesisLayers";
import type { Landmark } from "./landmarks";

export const OSIRIS_ID = "osiris-shaft";
export const MORTUARY_ID = "khafre-mortuary-temple";
const HAWASS = {
  label: "Hawass 2007, The Discovery of the Osiris Shaft at Giza, pp. 379–397",
  url: "https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/hawass_fs_oconnor.pdf#page=12",
};
const FLENTYE = {
  label: "Flentye 2018, The Art and Archaeology of the Giza Plateau, Khafra’s complex",
  url: "https://doi.org/10.1093/oxfordhb/9780199935413.013.29",
};
export const ROUTE_SOURCES = [HAWASS, FLENTYE];

// [F] East of the pyramid. [EST] Long side east–west, centred on the pyramid axis,
// with its west edge 1 m clear of the casing base. No wall thickness inferred.
export function mortuaryTemple(khafre: PlanPoint, baseM: number): GroundStrip {
  const east = khafre[0] + baseM / 2 + 1 + 111.2;
  return { id: MORTUARY_ID, axis: [[east - 111.2, khafre[1]], [east, khafre[1]]], endWidthsM: [56.2, 56.2] };
}

// [H] Under the causeway, directly south of G I-c in the discussion. [EST] Use its
// centre and the causeway centreline. The alternative "halfway" description on p. 381
// would put it further west. Project the entrance dimensions onto the surface as a guide.
export function osirisProjection(queen: PlanPoint, causeway: GroundStrip): GroundStrip {
  const [[x, z], [endX, endZ]] = causeway.axis;
  const east = queen[0];
  const south = z + (east - x) * (endZ - z) / (endX - x);
  return { id: OSIRIS_ID, axis: [[east, south - 1.5], [east, south + 1.5]], endWidthsM: [2.6, 2.6] };
}

export const ROUTE_NOTE = "Khafre’s mortuary temple is an approximate footprint. The Osiris Shaft marker projects the buried entrance up to the causeway. Its position follows Hawass’s alignment south of G I-c, further east than his halfway description.";

export const ROUTE_CARDS: Landmark[] = [
  {
    id: OSIRIS_ID, enclosureId: OSIRIS_ID, placeId: OSIRIS_ID, name: "Osiris Shaft",
    description: "The entrance lies in a tunnel beneath the causeway. The outline above it is a projection at an approximate position south of G I-c. Hawass reports three descents of 9.62, 13.25 and 7.50 m and interprets the complex as linked to Osiris. Choose Cut open → Osiris Shaft → Show me to see the three levels.",
    source: HAWASS,
  },
  {
    id: MORTUARY_ID, enclosureId: MORTUARY_ID, placeId: MORTUARY_ID, name: "Mortuary Temple of Khafre",
    description: "The causeway climbed from the valley temple to this temple east of Khafre’s pyramid. Flentye gives its dimensions as 56.2 by 111.2 m and describes pillared halls, a court, five chapels and storage rooms. The outline shows the approximate extent, with the exact placement and corners estimated.",
    source: FLENTYE,
  },
];

export function osirisLayer([east, south]: PlanPoint): HypothesisLayer {
  return {
    id: "osiris", measured: true, label: "Osiris Shaft · three levels",
    where: "Beneath Khafre’s causeway, south of G I-c.",
    // [EST] A camera looking across the shafts, with the target relative to the terrain.
    viewpoint: { standAt: [east + 29, south + 6], lookAt: [east, -13, south - 5], relativeToGround: true },
    note: "The amber shafts descend 9.62, 13.25 and 7.50 m. Blue shapes show rooms through the ground. Only the floor is drawn on level 3. Depths are calculated from the tunnel floor, set at ground level here. The tunnel, fittings and smaller recesses are omitted. The position, room offsets and rectangular outlines are approximate. Room E uses its entrance dimensions.",
    sources: [HAWASS],
  };
}

type Triple = [number, number, number];
export type OsirisPart = { name: string; kind: "shaft" | "room" | "floor"; centre: Triple; size: Triple };

// [H] pp. 381–388. Use the reported drops, including the 0.28 m step into B.
// [EST] The datum is the entrance in the tunnel floor, not the top of the plateau.
const first = -9.62;
const second = first - 13.25 - 0.28;
const third = second - 7.5;
export const OSIRIS_LEVELS = [first, second, third];

function room(name: string, east: number, south: number, floor: number, width: number, length: number, height: number): OsirisPart {
  return { name, kind: "room", centre: [east, floor + height / 2, south], size: [width, height, length] };
}

function shaft(name: string, east: number, south: number, top: number, width: number, length: number, depth: number): OsirisPart {
  return { name, kind: "shaft", centre: [east, top - depth / 2, south], size: [width, depth, length] };
}

// [H] pp. 381–388. [EST] Straight walls at maximum dimensions. A and B run north
// from the preceding shaft. Shaft B's north edge is 1.1 m from A's north wall.
// The measured side rooms are spaced along B's walls. E uses the entrance dimensions.
// [EST] Square off the oblique recess at C, with C at its far end. For I average
// each opposing pair of walls and show a plan only, as its ceiling height is unknown.
export const OSIRIS_PARTS: readonly OsirisPart[] = [
  shaft("A", 0, 0, 0, 2.6, 3, 9.62),
  room("A", 0, -5.8, first, 3.85, 8.6, 2.7),
  shaft("B", 0, -8.05, first, 1.9, 1.9, 13.25),
  room("B", 0, -12.4, second, 3.65, 6.8, 2.6),
  room("C", -3.425, -10.6, second, 3.2, 2.4, 1.58),
  room("D", -3.275, -12.85, second, 2.9, 1.85, 2.2),
  room("E", -3, -15.05, second, 2.35, 1.5, 2.4),
  room("F", 0.625, -17.075, second, 2.1, 2.55, 2.45),
  room("G", 2.825, -14.6, second, 2, 2.4, 2.43),
  room("H", 3.025, -11.6, second, 2.4, 1.6, 2.5),
  room("C recess", 3.425, -9.65, second, 3.2, 2.3, 2.6),
  shaft("C", 4.075, -9.65, second, 1.9, 1.65, 7.5),
  { name: "I", kind: "floor", centre: [-1.325, third, -9.65], size: [(8.6 + 9.2) / 2, 0, (8.84 + 9.08) / 2] },
];
