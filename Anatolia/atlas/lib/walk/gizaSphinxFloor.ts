/**
 * Display approximation of the quarried hollow described by Lehner (1991), pp. 22 and 155.
 * CC BY-SA 4.0, see gizaSphinx.ts for attribution and limits. [EST] No surveyed quarry
 * boundary here. Lower just the grid samples supporting the statue and ease into the slope.
 */
import { sphinxFloorLevelM, SPHINX_PRINTED_M, type PlacedSphinx } from "./gizaSphinx";
import { heightAt, type GizaTerrain } from "./gizaTerrain";

export function withSphinxFloor(terrain: GizaTerrain, sphinx: PlacedSphinx): GizaTerrain {
  const { cellM, width, westM, northM } = terrain;
  const [east, south] = sphinx.pawTips;
  const floor = sphinxFloorLevelM(sphinx, (x, z) => heightAt(terrain, x, z)) + terrain.datumM;
  const metres = terrain.metres.slice();
  for (let index = 0; index < metres.length; index++) {
    const x = westM + (index % width + 0.5) * cellM - east;
    const z = northM + (Math.floor(index / width) + 0.5) * cellM - south;
    const outside = Math.max(x, -x - SPHINX_PRINTED_M.length, Math.abs(z) - SPHINX_PRINTED_M.acrossHaunches / 2);
    const weight = Math.max(0, Math.min(1, 2 - outside / cellM));
    metres[index] += (floor - metres[index]) * weight;
  }
  return { ...terrain, metres };
}
