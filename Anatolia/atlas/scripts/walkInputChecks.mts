/**
 * Checks of how the walk reads the wheel and the look keys: the gate that keeps the zoom which entered the walk from
 * lifting the walker off, the climb a wheel notch owes, and turning by the keys. `check_walk.mts` runs them.
 */

import { LONGEST_COUNTED_FRAME_MS, SHUT_WHEEL_GATE, WHEEL_GRACE_MS, WHEEL_STILL_MS, climbAfterWheel, climbThisFrame, lookStep, moveLimits, moveStep, wheelGateAfterFrame, wheelGateAfterWheel } from "../lib/walk/walkMovement.ts";
import type { MoveState } from "../lib/walk/walkMovement.ts";
import { LOOK_NORTH, REST, keys, near, type Outcome } from "./walkCheckKit.mts";

// The wheel gate: the zoom that entered the walk must not lift the walker off
const FRAME_MS = 16;
type GateStep = number | "wheel";
/** The gate after a run of frames (each a duration in ms) and wheel events, from shut. */
const gateAfter = (...steps: GateStep[]) => steps.reduce((gate, step) => (step === "wheel" ? wheelGateAfterWheel(gate) : wheelGateAfterFrame(gate, step)), SHUT_WHEEL_GATE);
const frames = (forMs: number): GateStep[] => Array.from({ length: Math.ceil(forMs / FRAME_MS) }, () => FRAME_MS);
/** A wheel still turning: one notch every `everyMs`, for `forMs`. */
const turning = (everyMs: number, forMs: number): GateStep[] => Array.from({ length: Math.floor(forMs / everyMs) }, () => [...frames(everyMs), "wheel" as const]).flat();

/** The climb a wheel notch owes, and the gate that shuts out the zoom which entered the walk. */
function wheelChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  const LIMITS = moveLimits(1.65, 10);
  const standing: MoveState = { position: [0, 1.65, 0], velocity: REST };
  const owed = climbAfterWheel(0, 100);
  outcomes.push(["scrolling down owes a climb, up a descent", owed > 0 && climbAfterWheel(0, -100) < 0]);
  outcomes.push(["a wild wheel cannot owe more than 20 m", climbAfterWheel(0, 1e6) === 20]);
  outcomes.push(["the gate starts shut", !SHUT_WHEEL_GATE.open]);
  outcomes.push(["a wheel still turning as the walk appears never opens the gate, however long it turns", [16, 200, 700].every((everyMs) => !gateAfter(...turning(everyMs, 8000)).open)]);
  outcomes.push(["a wheel event inside the grace period does not count, even after a pause", WHEEL_STILL_MS < WHEEL_GRACE_MS && !gateAfter(...frames(WHEEL_GRACE_MS - 2 * FRAME_MS), "wheel").open]);
  outcomes.push(["the first wheel event after the grace period counts when the wheel was still before it", gateAfter(...frames(WHEEL_GRACE_MS), "wheel").open]);
  const zoomTail = turning(16, WHEEL_GRACE_MS + 400);
  outcomes.push(["after the tail of a zoom, a pause shorter than a moment is still the same gesture", !gateAfter(...zoomTail, ...frames(WHEEL_STILL_MS - 2 * FRAME_MS), "wheel").open]);
  outcomes.push(["after the tail of a zoom and a pause, the wheel counts", gateAfter(...zoomTail, ...frames(WHEEL_STILL_MS), "wheel").open]);
  outcomes.push(["once open the gate stays open through fast scrolling", gateAfter(...frames(WHEEL_GRACE_MS), "wheel", FRAME_MS, "wheel", "wheel").open]);
  const STALL_MS = 6000;
  outcomes.push(["a stalled frame is not a pause: wheel events held up behind it do not open the gate", STALL_MS > WHEEL_GRACE_MS + WHEEL_STILL_MS && !gateAfter(...zoomTail, STALL_MS, "wheel").open && !gateAfter(STALL_MS, "wheel").open && LONGEST_COUNTED_FRAME_MS < WHEEL_STILL_MS]);
  const glide = climbThisFrame(owed, 1 / 60);
  outcomes.push(["a wheel notch glides instead of jumping", glide > 0 && glide < owed / 2]);
  outcomes.push(["a flier climbs by the wheel", near(moveStep(standing, "fly", LOOK_NORTH, keys(), LIMITS, 1 / 60, 0.5).position[1], 2.15)]);
  outcomes.push(["a walker ignores the wheel", moveStep(standing, "walk", LOOK_NORTH, keys(), LIMITS, 1 / 60, 0.5).position[1] === 1.65]);
  return outcomes;
}

/** Turning by the keys, for a visitor without a mouse. */
function lookKeyChecks(): Outcome[] {
  const outcomes: Outcome[] = [];
  type LookState = Parameters<typeof lookStep>[0];
  const STILL_VIEW: LookState = { yawRad: 0, pitchRad: 0, yawRadPerS: 0, pitchRadPerS: 0 };
  const lookFor = (codes: string[], seconds: number, frameS = 1 / 60, from = STILL_VIEW) => {
    let view = from;
    for (let elapsed = 0; elapsed < seconds - 1e-9; elapsed += frameS) view = lookStep(view, keys(...codes), frameS);
    return view;
  };
  const turnedRight = lookFor(["ArrowRight"], 1);
  outcomes.push(["the right arrow turns the view to the right, which three.js counts as a negative turn", turnedRight.yawRad < -1 && turnedRight.pitchRad === 0 && lookFor(["ArrowLeft"], 1).yawRad > 1]);
  outcomes.push(["a turn eases in instead of starting at full speed", Math.abs(lookFor(["ArrowRight"], 1 / 60).yawRadPerS) < Math.abs(turnedRight.yawRadPerS) / 2]);
  outcomes.push(["a turn barely depends on the frame rate", near(lookFor(["ArrowRight"], 1, 1 / 20).yawRad, turnedRight.yawRad, 0.08)]);
  const settled = lookFor([], 3, 1 / 60, turnedRight);
  outcomes.push(["a released turn coasts to exactly still, so a view at rest is left to the mouse", settled.yawRadPerS === 0 && settled.yawRad < turnedRight.yawRad && lookStep(STILL_VIEW, keys("KeyW"), 1 / 60).yawRad === 0]);
  outcomes.push(["Page Up tilts the view up and stops short of straight up", lookFor(["PageUp"], 5).pitchRad > 1.4 && lookFor(["PageUp"], 5).pitchRad < Math.PI / 2 && lookFor(["PageDown"], 5).pitchRad < -1.4]);
  outcomes.push(["a steeper tilt set by the mouse is kept", lookStep({ ...STILL_VIEW, pitchRad: 1.55 }, keys(), 1 / 60).pitchRad === 1.55]);
  return outcomes;
}

/** Every check of this file, as a label and whether it passed. */
export function walkInputChecks(): Outcome[] {
  return [...wheelChecks(), ...lookKeyChecks()];
}
