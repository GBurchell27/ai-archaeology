/**
 * What the walk checks share: an outcome, a tolerance, the keys held, the directions looked in, and a walker who holds
 * W for a while. Load it after `check_walk.mts` has taught Node to resolve the walk library's imports.
 */

import { intentFromKeys } from "../lib/walk/walkKeys.ts";
import { moveStep, standingAt } from "../lib/walk/walkMovement.ts";
import type { MoveLimits, MoveMode, MoveState, Vec3 } from "../lib/walk/walkMovement.ts";
import type { PlanPoint } from "../lib/walk/enclosureModel.ts";
import { pushedOut, type Obstacle } from "../lib/walk/walkObstacles.ts";

/** A check's label and whether it passed. */
export type Outcome = readonly [label: string, passed: boolean];

export const near = (a: number, b: number, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;
export const keys = (...codes: string[]) => intentFromKeys(new Set(codes));
export const speed = (velocity: Vec3) => Math.hypot(...velocity);

export const EYE_M = 1.65;
export const REST: Vec3 = [0, 0, 0];
// three.js looks down -z by default, and right of that is +x.
export const LOOK_NORTH: Vec3 = [0, 0, -1];
export const LOOK_EAST: Vec3 = [1, 0, 0];
export const LOOK_SOUTH: Vec3 = [0, 0, 1];

/** True when no obstacle would push a walker away from this plan point. */
export const isClearOf = (obstacles: readonly Obstacle[], [east, south]: PlanPoint) => obstacles.every((obstacle) => { const [toEast, toSouth] = pushedOut([east, south], obstacle); return near(toEast, east, 1e-6) && near(toSouth, south, 1e-6); });

/** Every frame of someone holding W from a plan point, looking one way. */
export function journey(limits: MoveLimits, from: PlanPoint, look: Vec3, seconds: number, mode: MoveMode = "walk"): PlanPoint[] {
  let state: MoveState = { position: standingAt(limits, from[0], from[1]), velocity: REST };
  return Array.from({ length: Math.round(seconds * 60) }, () => {
    state = moveStep(state, mode, look, keys("KeyW"), limits, 1 / 60);
    return [state.position[0], state.position[2]] as PlanPoint;
  });
}

export const endOf = (path: PlanPoint[]) => path[path.length - 1];
