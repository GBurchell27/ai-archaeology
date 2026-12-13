/**
 * Checks of the photographs' sharp viewpoints: where the training cameras stood, and the fade away from them.
 * `check_walk.mts` runs them.
 */

import { GOBEKLI_TEPE_LANDMARKS } from "../lib/walk/gobekliTepeLandmarks.ts";
import { placeOnPhotographs } from "../lib/walk/landmarks.ts";
import { GONE_BEYOND_M, SHARP_WITHIN_M, nearestViewpointDistanceM, splatOpacityAt, standingViewpoint, steppedViewpointIndex } from "../lib/walk/photoViewpoints.ts";
import { climbAfterWheel, lookStep, moveStep, photoMoveLimits, startPosition } from "../lib/walk/walkMovement.ts";
import { WALK_SITES, findWalkSite } from "../lib/walk/walkSites.ts";
import { fadeViewpoints, photoViewpoints } from "../lib/walk/walkViewpoints.ts";
import { SPHINX_ANGLES } from "../lib/walk/sphinxAngles.ts";
import { keys, LOOK_NORTH, near, REST, type Outcome } from "./walkCheckKit.mts";

function sphinxControlChecks(): Outcome[] {
  const site = findWalkSite("Q12508")!;
  const limits = photoMoveLimits(site);
  const start = { position: startPosition(limits), velocity: REST };
  const turn = lookStep({ yawRad: 0, pitchRad: 0, yawRadPerS: 0, pitchRadPerS: 0 }, keys("ArrowRight", "PageUp"), 3, site.photoControls?.lookFactor);
  return [
    ["Sphinx walking reaches 6.6 m/s", near(moveStep(start, "walk", LOOK_NORTH, keys("KeyW"), limits, 3).velocity[2], -6.6)],
    ["Sphinx flight reaches 21 m/s", near(moveStep(start, "fly", LOOK_NORTH, keys("KeyW"), limits, 3).velocity[2], -21)],
    ["Shift still triples flight speed", near(moveStep(start, "fly", LOOK_NORTH, keys("KeyW", "ShiftLeft"), limits, 3).velocity[2], -63)],
    ["the wheel climbs faster within the same ceiling", limits.flyCeilingM === 40 && near(moveStep(start, "fly", LOOK_NORTH, keys(), limits, 1, climbAfterWheel(0, 100)).position[1], site.eyeHeightM + 4.5)],
    ["Sphinx turning and tilt are 30% faster", near(turn.yawRadPerS, -2.08) && near(turn.pitchRadPerS, 1.3)],
    ["the pillar site photographs keep their controls", ["gobekli-tepe", "karahan-tepe"].every((id) => !findWalkSite(id)?.photoControls)],
  ];
}

function sphinxAngleChecks(): Outcome[] {
  const limits = photoMoveLimits(findWalkSite("Q12508")!);
  const cameras = photoViewpoints("Q12508");
  const fade = fadeViewpoints("Q12508");
  return [
    ["the flight angles include views beyond the old blackout distance", SPHINX_ANGLES.some(({ positionM }) => nearestViewpointDistanceM(cameras, positionM) > GONE_BEYOND_M)],
    ["the Sphinx stays visible at every flight angle", SPHINX_ANGLES.every(({ positionM }) => splatOpacityAt(fade, positionM) === 1)],
    ["flight angles fit the dome", SPHINX_ANGLES.every(({ positionM: [x, y, z] }) => Math.hypot(x, z) <= limits.flyRadiusM && y >= limits.flyFloorM && y <= limits.flyCeilingM)],
    ["the pillar sites still fade at altitude", ["gobekli-tepe", "karahan-tepe"].every((id) => splatOpacityAt(fadeViewpoints(id), [0, 100, 0]) === 0)],
  ];
}

/** Every check of this file, as a label and whether it passed. */
export function photoViewpointChecks(): Outcome[] {
  const outcomes = [...sphinxControlChecks(), ...sphinxAngleChecks()];
  const gobekliViewpoints = photoViewpoints("gobekli-tepe");
  const twoCameras = [{ positionM: [0, 2, 0], lookAtM: [0, 0, -10] }, { positionM: [30, 2, 0], lookAtM: [30, 2, -10] }] as const;
  outcomes.push(["the distance to the nearest camera is measured in all three directions", near(nearestViewpointDistanceM(twoCameras, [27, 6, 0]), 5) && nearestViewpointDistanceM([], [0, 0, 0]) === Infinity]);
  outcomes.push(["the splat is whole near a camera and gone far from every one", splatOpacityAt(twoCameras, [0, 2, SHARP_WITHIN_M]) === 1 && splatOpacityAt(twoCameras, [15, 2 + GONE_BEYOND_M, 0]) === 0]);
  const fadingOut = [8, 12, 16, 20].map((away) => splatOpacityAt(twoCameras, [0, 2, away]));
  outcomes.push(["between the two it fades steadily, with no jump", fadingOut.every((opacity, index) => opacity > 0 && opacity < 1 && (index === 0 || opacity < fadingOut[index - 1])) && near(splatOpacityAt(twoCameras, [0, 2, (SHARP_WITHIN_M + GONE_BEYOND_M) / 2]), 0.5)]);
  outcomes.push(["a site with no cameras listed is drawn in full", splatOpacityAt([], [99, 99, 99]) === 1 && photoViewpoints("nowhere").length === 0]);
  outcomes.push(["stepping goes round and round, and starts at the first or the last", steppedViewpointIndex(null, 1, 3) === 0 && steppedViewpointIndex(null, -1, 3) === 2 && steppedViewpointIndex(2, 1, 3) === 0 && steppedViewpointIndex(0, -1, 3) === 2]);
  const stood = standingViewpoint(twoCameras[0], 1.65);
  outcomes.push(["the walker stands under the camera and looks the way it looked", stood.standAt.join() === "0,0" && near(stood.lookAt[1], -0.35) && stood.lookAt[2] === -10]);
  outcomes.push(["each site's photographs have a few dozen viewpoints at most", ["gobekli-tepe", "karahan-tepe"].every((id) => photoViewpoints(id).length > 0 && photoViewpoints(id).length <= 40)]);
  // The Sphinx was photographed by hundreds of visitors over 300 m of walkway, so its list is thinned at 8 m, not 1.5 m.
  const sphinxViewpoints = photoViewpoints("Q12508");
  outcomes.push(["the Sphinx's photographs have under a hundred viewpoints", sphinxViewpoints.length > 0 && sphinxViewpoints.length < 100]);
  outcomes.push(["Giza's photographs are the Sphinx's own files", findWalkSite("Q12508")?.splatUrl === "/splats/giza-sphinx.splat" && findWalkSite("Q12508")?.creditsUrl === "/splats/giza-sphinx.credits.json"]);
  outcomes.push(["the walker starts at a sharp viewpoint", WALK_SITES.every((site) => splatOpacityAt(photoViewpoints(site.id), startPosition(photoMoveLimits(site))) === 1)]);
  outcomes.push(["every landmark placed in the photographs can be read with the splat still showing", placeOnPhotographs(GOBEKLI_TEPE_LANDMARKS).every(({ markerM }) => splatOpacityAt(gobekliViewpoints, [markerM[0], 1.65, markerM[2]]) > 0.25)]);
  return outcomes;
}
