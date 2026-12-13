/**
 * How the Giza ground is drawn, apart from its heights and its satellite picture. Rendering choices, not geography:
 * nothing here says what lies on the plateau. Pure.
 */

import type { GizaTerrainRecord } from "./gizaTerrain";

/**
 * [EST] the grain drawn on the ground near the walker is at full strength out to `fullToM` from the eye and gone by
 * `goneByM`. The lowest a flyer may go above the plateau is far below that, but from the fly ceiling every piece of
 * ground is further than `goneByM`, so only the broader patterns and filtered gravel remain.
 */
export const GROUND_GRAIN_REACH = { fullToM: 40, goneByM: 260 } as const;

/** [EST] the share of the way to the window's edge at which the ground starts to pale into the haze. */
const EDGE_HAZE_STARTS_AT = 0.8;

export type GroundEdgeHaze = {
  /** The middle of the ground window, in walk metres east and south. */
  centre: readonly [number, number];
  /** Ground nearer the middle than this is drawn as it is. */
  fromM: number;
  /** Ground this far from the middle, and further, is the colour of the haze: every edge of the window is. */
  toM: number;
};

type GroundWindow = Pick<GizaTerrainRecord, "width" | "height" | "cellM" | "westM" | "northM">;

/**
 * Where the ground pales into the haze, so that the square window never ends in a visible edge: a ring round its
 * middle that is all haze one cell short of the nearest side.
 */
export function groundEdgeHaze(terrain: GroundWindow): GroundEdgeHaze {
  const halfEastM = (terrain.width * terrain.cellM) / 2;
  const halfSouthM = (terrain.height * terrain.cellM) / 2;
  const toM = Math.min(halfEastM, halfSouthM) - terrain.cellM;
  return { centre: [terrain.westM + halfEastM, terrain.northM + halfSouthM], fromM: toM * EDGE_HAZE_STARTS_AT, toM };
}
