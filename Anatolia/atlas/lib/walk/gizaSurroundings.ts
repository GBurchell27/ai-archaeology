/**
 * What the Giza walk shows around the pyramids from Lehner's survey of the Sphinx and his map of the plateau: the
 * Sphinx as a massing (`gizaSphinx.ts`), the two temples before it and the causeway beside it as outlines
 * (`gizaSphinxPrecinct.ts`), and the three small pyramids south of the Third as solids (`gizaSouthernQueens.ts`). This file
 * only places them in the walk and says where each card shows, what ground it is raised by and what a walker goes round.
 *
 * SHARE-ALIKE SOURCE. It assembles files that rest on a work under CC BY-SA 4.0; see the header of `gizaSphinx.ts`.
 *
 * It takes the pyramids as an argument and does not import `gizaModel.ts`, so that file can import this one.
 */

import type { ModelSource, PlanPoint } from "./enclosureModel";
import { groundStripLandmarkPlace } from "./gizaBoatPits";
import { GIZA_SOUTHERN_QUEENS_SOURCES, placeSouthernQueens, southernQueenLandmarkPlaces, type PlacedSouthernQueen } from "./gizaSouthernQueens";
import { GIZA_SPHINX_SOURCES, SPHINX_ID, placeSphinx, sphinxBlocks, sphinxFloorLevelM, sphinxLandmarkPlace, type PlacedSphinx } from "./gizaSphinx";
import { CAUSEWAY_CARD_REACH_M, GIZA_PRECINCT_SOURCES, KHAFRE_CAUSEWAY_ID, placeSphinxPrecinct, type PrecinctOutline } from "./gizaSphinxPrecinct";
import type { LandmarkPlace } from "./landmarks";
import { blockObstacle, type Obstacle } from "./walkObstacles";

/** A pyramid as far as this file needs it: which one, and where its middle is in the walk. */
export type PlacedCentre = { id: string; centre: PlanPoint };

export type GizaSurroundings = { sphinx: PlacedSphinx; outlines: readonly PrecinctOutline[]; southernQueens: readonly PlacedSouthernQueen[] };

/** Everything placed in walk metres, from the Great Pyramid's centre and the Third Pyramid's. */
export function gizaSurroundings(pyramids: readonly PlacedCentre[]): GizaSurroundings {
  const centreOf = (id: string) => {
    const pyramid = pyramids.find((candidate) => candidate.id === id);
    if (!pyramid) throw new Error(`Giza surroundings need the pyramid "${id}"`);
    return pyramid.centre;
  };
  return { sphinx: placeSphinx(centreOf("khufu")), outlines: placeSphinxPrecinct(centreOf("khufu")), southernQueens: placeSouthernQueens(centreOf("menkaure")) };
}

/** Where each card shows, by place id, on a ground of y = 0. `gizaSurroundGroundLevelsM` gives what to raise each by. */
export function gizaSurroundLandmarkPlaces({ sphinx, outlines, southernQueens }: GizaSurroundings): Record<string, LandmarkPlace> {
  const stripPlaces = outlines.map(({ strip }) => [strip.id, strip.id === KHAFRE_CAUSEWAY_ID ? groundStripLandmarkPlace(strip, CAUSEWAY_CARD_REACH_M) : groundStripLandmarkPlace(strip)] as const);
  return { [SPHINX_ID]: sphinxLandmarkPlace(sphinx), ...Object.fromEntries(stripPlaces), ...southernQueenLandmarkPlaces(southernQueens) };
}

/** The level each card is raised by: the Sphinx's by the floor its boxes stand on, the others' by the ground at their middle. */
export function gizaSurroundGroundLevelsM({ sphinx, outlines, southernQueens }: GizaSurroundings, groundAt: (east: number, south: number) => number): Record<string, number> {
  const stripLevels = outlines.map(({ strip: { id, axis: [from, to] } }) => [id, groundAt((from[0] + to[0]) / 2, (from[1] + to[1]) / 2)] as const);
  const queenLevels = southernQueens.map(({ id, centre }) => [id, groundAt(centre[0], centre[1])] as const);
  return { [SPHINX_ID]: sphinxFloorLevelM(sphinx, groundAt), ...Object.fromEntries(stripLevels), ...Object.fromEntries(queenLevels) };
}

/**
 * What a walker goes round and a flyer passes over: the footprint of each box of the Sphinx that stands on its floor
 * (the neck and head rest on those), and the square base of each small pyramid. The flat shapes stop nobody.
 */
export function gizaSurroundObstacles({ sphinx, southernQueens }: GizaSurroundings): Obstacle[] {
  const onTheFloor = sphinx.parts.filter((part) => part.bottomM === 0);
  const bases = southernQueens.map(({ centre, baseM }): Obstacle => ({ centre, halfSizeM: [baseM / 2, baseM / 2], yawRad: 0, roundM: 0 }));
  return [...sphinxBlocks({ ...sphinx, parts: onTheFloor }, 0).map(blockObstacle), ...bases];
}

/** The sources to list with the model's own. */
export const GIZA_SURROUND_SOURCES: readonly ModelSource[] = [...Object.values(GIZA_SPHINX_SOURCES), ...Object.values(GIZA_PRECINCT_SOURCES), ...Object.values(GIZA_SOUTHERN_QUEENS_SOURCES)];

/** One or two sentences for the model's note. */
export const GIZA_SURROUND_NOTE =
  "The Sphinx is ten plain boxes of the sizes Lehner measured, 72.55 m long and 20.22 m high, with no face and no curve; where its head stands along the body and the heights of its elbows, haunches and rump are approximate. " +
  "It, the outlines of the Sphinx Temple and the valley temple, and the causeway's lower end are placed from Lehner's plans to about 10 m, on a ground that does not show the hollow the Sphinx sits in, so its western end is sunk in the slope. " +
  "The causeway is drawn 495 m long and 8.29 m wide at the bearing Nell and Ruggles measured; its upper end may be 15 m out, and the temple it led to is not drawn. " +
  "The three small pyramids south of the third are solids of the sizes Perring measured in 1837, placed from Lehner's map to about 10 m; the even narrowing of the two stepped ones is approximate.";
