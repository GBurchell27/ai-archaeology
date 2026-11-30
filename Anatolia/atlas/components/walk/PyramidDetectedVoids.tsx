"use client";

import type { DetectedVoid } from "@/lib/walk/pyramidInterior";

/**
 * [EST] A cool tint no stone in the model has, so a detected void is never taken for a room. Drawn through the
 * masonry, over everything, see-through: it is a region where fewer muons were stopped, not a surface anyone has seen.
 */
const DETECTED_LOOK = { colour: "#4f8fd6", opacity: 0.55, renderOrder: 20 } as const;

/** Voids reported from measurements and never entered, as plain tinted blocks in the pyramid's own frame. They cast no shadow. */
export function PyramidDetectedVoids({ voids }: { voids: readonly DetectedVoid[] }) {
  return (
    <>
      {voids.map((detected) => (
        <mesh key={detected.id} position={[...detected.centre]} scale={[...detected.size]} renderOrder={DETECTED_LOOK.renderOrder}>
          <boxGeometry />
          <meshBasicMaterial color={DETECTED_LOOK.colour} transparent opacity={DETECTED_LOOK.opacity} depthTest={false} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </>
  );
}
