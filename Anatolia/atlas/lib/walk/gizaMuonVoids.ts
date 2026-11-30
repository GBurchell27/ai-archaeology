/**
 * Two voids the ScanPyramids mission reports inside the Great Pyramid from counts of cosmic-ray muons. Nobody has
 * entered either, and neither paper says what it was for: they are a hypothesis layer, off by default, drawn as plain
 * tinted blocks and never as rooms. No figure or drawing of either paper is copied; only numbers printed in the text.
 *
 * [M]   = Morishima and others 2017, "Discovery of a big void in Khufu's Pyramid by observation of cosmic-ray muons",
 *         Nature, 2017, read in the authors' manuscript, arXiv:1711.01576v2, on 30 Nov 2026.
 * [N]   = Procureur and others 2023, "Precise characterization of a corridor-shaped structure in Khufu's Pyramid by
 *         observation of cosmic-ray muons", Nature Communications 14, 1144 (CC BY 4.0), read in the open copy at
 *         Europe PMC (PMC9981702) on 30 Nov 2026.
 * [EST] = estimated or reckoned for this model. Not a published figure.
 *
 * The blocks are in the frame of `pyramidInterior.ts`: [east, up, south] in metres from the middle of the base.
 */

import type { ModelSource } from "./enclosureModel";
import { KHUFU_INTERIOR, KHUFU_PASSAGE_PLANE_EAST_M } from "./gizaKhufuInterior";
import { GIZA_PYRAMIDS } from "./gizaLayout";
import { profileHeightM, type DetectedVoid } from "./pyramidInterior";
import { coreSideAtM } from "./pyramidModel";

const voidOf = (id: string) => KHUFU_INTERIOR.voids.find((interiorVoid) => interiorVoid.id === id)!;
const khufu = GIZA_PYRAMIDS.find((pyramid) => pyramid.id === "khufu")!;

/**
 * [N] Results, the fit of a level box to the films in the descending passage (Nagoya), also in Table 1: "a width of
 * 2.02 ± 0.06 m, a height of 2.18 ± 0.17 m and a length of 9.06 ± 0.07 m"; its bottom "corresponds to ~20 m from the
 * ground level"; its middle line "is coincident with the center of the Chevron and above the DC" (the descending
 * passage); "The distance from the North face of NFC to the North face of the Chevron is 0.84 ± 0.05 m". Its slope
 * was found to be (−0.3 ± 1.5)°, so it is drawn level.
 */
export const NORTH_FACE_CORRIDOR_PRINTED_M = { width: 2.02, height: 2.18, length: 9.06, bottomAboveGround: 20, behindChevronFace: 0.84 } as const;

/**
 * [M] Abstract and Discussion: "a length of 30 m minimum", "its cross section is comparable to that of the Grand
 * Gallery", "above the Grand Gallery", its centre "between 40 m and 50 m from the floor of the Queen's chamber", and
 * "it could be inclined or horizontal". Methods, of the detectors in the Queen's Chamber: the structure "starts almost
 * at the centre of the Pyramid and ends at an angle whose tangent is 0.8 to the North".
 */
export const BIG_VOID_PRINTED = { leastLengthM: 30, centreFromQueensFloorM: [40, 50], northEndTangent: 0.8 } as const;

function northFaceCorridor(): DetectedVoid {
  const { width, height, length, bottomAboveGround, behindChevronFace } = NORTH_FACE_CORRIDOR_PRINTED_M;
  // [EST] No source read places the Chevron in Petrie's frame: its north face is taken to be the core's face at the corridor's roof.
  const northEndM = coreSideAtM(khufu, bottomAboveGround + height) / 2 - behindChevronFace;
  return {
    id: "north-face-corridor",
    name: "North Face Corridor (ScanPyramids, 2023)",
    centre: [KHUFU_PASSAGE_PLANE_EAST_M, bottomAboveGround + height / 2, -(northEndM - length / 2)],
    size: [width, height, length],
    estimated: "Its size and level are the paper's. How far it lies from the north face is not: the paper measures from the Chevron, the gabled blocks over the entrance, and the Chevron is put here at the face of the core, which is probably some metres too far north. It is drawn over the entrance passage, as the paper says, on Petrie's plane for that passage.",
  };
}

function bigVoid(): DetectedVoid {
  const gallery = voidOf("grand-gallery");
  const lengthM = BIG_VOID_PRINTED.leastLengthM;
  // [EST] Reckoned for a level void: one that starts over the detectors and ends at a tangent of 0.8 to the north is its length / 0.8 above them.
  const aboveDetectorsM = lengthM / BIG_VOID_PRINTED.northEndTangent;
  return {
    id: "big-void",
    name: "Big Void (ScanPyramids, 2017)",
    centre: [KHUFU_PASSAGE_PLANE_EAST_M, voidOf("queens-chamber").from[1] + aboveDetectorsM, -lengthM / 2],
    // [EST] "comparable to that of the Grand Gallery": the gallery's own greatest width and height as drawn.
    size: [2 * Math.max(...gallery.profile.map(([halfWidthM]) => halfWidthM)), profileHeightM(gallery.profile), lengthM],
    estimated: "Only its least length is the paper's. It is drawn level, though the paper leaves open that it slopes or is several voids; its height is reckoned by this model from the paper's angle to its north end, which puts its middle about 40 m from the Queen's Chamber floor, the near end of the paper's 40 to 50 m; its section is the Grand Gallery's, which the paper calls comparable; and it is put over the gallery on the passage plane.",
  };
}

export const GIZA_MUON_VOIDS: readonly DetectedVoid[] = [northFaceCorridor(), bigVoid()];

export const GIZA_MUON_SOURCES = {
  bigVoid: { label: "Morishima and others 2017, Discovery of a big void in Khufu's Pyramid by observation of cosmic-ray muons, Nature, 2017 (read in the authors' manuscript, arXiv:1711.01576)", url: "https://doi.org/10.1038/nature24647" },
  corridor: { label: "Procureur and others 2023, Precise characterization of a corridor-shaped structure in Khufu's Pyramid by observation of cosmic-ray muons, Nature Communications 14, 1144 (CC BY 4.0)", url: "https://doi.org/10.1038/s41467-023-36351-0" },
} as const satisfies Record<string, ModelSource>;
