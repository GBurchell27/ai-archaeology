"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { Vector3 } from "three";
import type { PlacedLandmark } from "@/lib/walk/landmarks";
import { markerName, nameWidthPx, unclutteredNameIds, type NameTag } from "@/lib/walk/markerNames";

const NO_NAMES: ReadonlySet<string> = new Set();
/** [EST] With the eye under the ground, in a room or in the rock, only the names this near show: the rest are behind rock. */
const UNDERGROUND_NAME_REACH_M = 100;

/**
 * The ids of the landmarks whose names fit on screen without covering one another, checked each frame from where
 * the camera is. `nameLiftM` is how far above its marker a name floats. The state changes only when the set does.
 * `groundAt`, where given, is the ground's height: with the eye below it, far names are left out.
 */
export function useUnclutteredNames(landmarks: readonly PlacedLandmark[], nameLiftM: number, enabled: boolean, groundAt?: (east: number, south: number) => number): ReadonlySet<string> {
  const [shownIds, setShownIds] = useState(NO_NAMES);
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }) => {
    if (!enabled) return;
    const reachM = groundAt && camera.position.y < groundAt(camera.position.x, camera.position.z) ? UNDERGROUND_NAME_REACH_M : Infinity;
    const tags = landmarks.flatMap(({ landmark, markerM }): NameTag[] => {
      point.set(markerM[0], markerM[1] + nameLiftM, markerM[2]);
      const distanceM = point.distanceTo(camera.position);
      point.project(camera);
      // Past the far plane after projection means behind the camera.
      if (point.z > 1 || distanceM > reachM) return [];
      const [xPx, yPx] = [(point.x * 0.5 + 0.5) * size.width, (0.5 - point.y * 0.5) * size.height];
      return [{ id: landmark.id, xPx, yPx, widthPx: nameWidthPx(markerName(landmark.name)), distanceM }];
    });
    const ids = unclutteredNameIds(tags, shownIds);
    if (ids.length !== shownIds.size || ids.some((id) => !shownIds.has(id))) setShownIds(new Set(ids));
  });

  return enabled ? shownIds : NO_NAMES;
}
