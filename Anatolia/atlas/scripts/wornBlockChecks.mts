/**
 * Checks of the block with worn edges that the pillar sites' stones are drawn with. `check_walk.mts` runs them.
 */

import { bevelInset, bevelledBlock } from "../lib/walk/blockBevel.ts";
import type { Outcome } from "./walkCheckKit.mts";

/** Every check of this file, as a label and whether it passed. */
export function wornBlockChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  // The block with worn edges
  const wornBlock = bevelledBlock();
  const wornVertexCount = wornBlock.positions.length / 3;
  outcomes.push(["the worn block has three vertices at each corner, and 44 triangles", wornVertexCount === 24 && wornBlock.normals.length === 72 && wornBlock.triangles.length === 3 * 44]);
  const sidesOfTriangles = new Map<string, number>();
  wornBlock.triangles.forEach((vertex, index) => {
    const next = wornBlock.triangles[index - (index % 3) + ((index + 1) % 3)];
    sidesOfTriangles.set(`${vertex}>${next}`, (sidesOfTriangles.get(`${vertex}>${next}`) ?? 0) + 1);
  });
  outcomes.push([
    "the worn block is closed: every side is shared by two triangles that agree which way is out",
    [...sidesOfTriangles].every(([side, count]) => count === 1 && sidesOfTriangles.get(side.split(">").reverse().join(">")) === 1),
  ]);
  const wornVertexMoves = Array.from({ length: wornVertexCount }, (_, vertex) => {
    const corner = [0, 1, 2].map((axis) => Math.sign(wornBlock.positions[3 * vertex + axis])) as [number, number, number];
    const faceAxis = [0, 1, 2].find((axis) => wornBlock.normals[3 * vertex + axis] !== 0)!;
    return { corner, faceAxis, inset: bevelInset(corner, faceAxis), normal: wornBlock.normals[3 * vertex + faceAxis] };
  });
  outcomes.push([
    "each vertex of the worn block faces out of its own face and moves inwards across it, never along its normal",
    wornVertexMoves.every(({ corner, faceAxis, inset, normal }) => normal === corner[faceAxis] && inset.every((move, axis) => move === (axis === faceAxis ? 0 : -corner[axis]))),
  ]);
  return outcomes;
}
