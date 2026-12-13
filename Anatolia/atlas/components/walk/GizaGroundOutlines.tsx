"use client";

import { useMemo } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from "three";
import { pitOutline, pitCrossSections, type GroundStrip } from "@/lib/walk/gizaBoatPits";
import { gizaGroundOutlines, type GroundOutline } from "@/lib/walk/gizaModel";
import { heightAt, type GizaTerrain } from "@/lib/walk/gizaTerrain";

/**
 * How each kind of flat shape is drawn. Every figure is a rendering choice made by eye, [EST]: the dark brown stands
 * for the shade inside an open cutting and the grey for a floor of dark stone, and neither is the colour of anything.
 */
const OUTLINE_LOOK: Record<GroundOutline["kind"], { colour: string; opacity: number }> = {
  temple: { colour: "#60472d", opacity: 0.88 },
  projection: { colour: "#ffce71", opacity: 1 },
  cutting: { colour: "#2a231b", opacity: 0.82 },
  pavement: { colour: "#4b4a4c", opacity: 0.6 },
};
/** A shape lies this far above the ground, which it follows, and is cut across this often. */
const ABOVE_GROUND_M = 0.1;
const SECTION_M = 3;

/** One flat strip that follows the ground: two corners at each cut across the shape, two triangles between cuts. */
export function stripGeometry(strip: GroundStrip, terrain: GizaTerrain): BufferGeometry {
  const corners = pitCrossSections(strip, SECTION_M).flat();
  const positions = corners.flatMap(([east, south]) => [east, heightAt(terrain, east, south) + ABOVE_GROUND_M, south]);
  const triangles = Array.from({ length: corners.length / 2 - 1 }, (_, cut) => [2 * cut, 2 * cut + 1, 2 * cut + 2, 2 * cut + 1, 2 * cut + 3, 2 * cut + 2]).flat();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(triangles);
  return geometry;
}

/** An outline only. Both the buried opening and the estimated temple limits must read as guides. */
function outlineMeshes({ strip, kind }: GroundOutline, terrain: GizaTerrain) {
  const edges = pitOutline(strip);
  const width = kind === "temple" ? 1.15 : 0.15;
  const strips: GroundStrip[] = kind === "projection" || kind === "temple"
    ? edges.map((point, i) => ({ id: strip.id + i, axis: [point, edges[(i + 1) % edges.length]], endWidthsM: [width, width] }))
    : [strip];
  return strips.map(edge => ({ id: edge.id, kind, geometry: stripGeometry(edge, terrain) }));
}

/**
 * The cuttings in the rock east of the Great Pyramid as flat shapes lying on the ground: the three trenches dark, as
 * an open cutting looks from above, and the bed of the basalt pavement grey. Nothing is dug and nothing stands in
 * them. They cast no shadow and stop nobody.
 */
export function GizaGroundOutlines({ terrain }: { terrain: GizaTerrain }) {
  const shapes = useMemo(() => gizaGroundOutlines().flatMap(outline => outlineMeshes(outline, terrain)), [terrain]);
  return (
    <>
      {shapes.map(({ id, kind, geometry }) => (
        <mesh key={id} geometry={geometry} renderOrder={kind === "projection" ? 2 : 0}>
          {/* Unlit, and ahead of the ground in depth: the two are a hand's breadth apart, less than a depth step from the air. */}
          <meshBasicMaterial color={OUTLINE_LOOK[kind].colour} transparent opacity={OUTLINE_LOOK[kind].opacity} depthWrite={false} side={DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-8} />
        </mesh>
      ))}
    </>
  );
}
