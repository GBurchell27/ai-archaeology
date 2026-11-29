"use client";

import { useMemo } from "react";
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, type Plane } from "three";
import { interiorMesh, type InteriorStone, type InteriorVoid } from "@/lib/walk/pyramidInterior";
import { interiorDoorwayShader } from "./pyramidInteriorShader";

/**
 * [EST] The tone each kind of room is drawn in, chosen by eye so that a room reads against the pale cut face: an
 * ochre for limestone, a red for granite, a brown for rooms cut in the rock. The rooms are dark in reality, and these
 * are not the colours of their stone.
 */
const ROOM_TONE: Record<InteriorStone, string> = { limestone: "#b08d57", granite: "#a05a47", rock: "#86694a" };

/** The triangles of every room, each corner coloured with its stone's tone at its face's shade. */
function roomsGeometry(voids: readonly InteriorVoid[]): BufferGeometry {
  const { positions, shades, voidNumbers } = interiorMesh(voids);
  const tones = voids.map((interiorVoid) => new Color(ROOM_TONE[interiorVoid.stone]));
  const colours = shades.flatMap((shade, corner) => tones[voidNumbers[corner]].clone().multiplyScalar(shade).toArray());
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colours, 3));
  geometry.setAttribute("voidNumber", new Float32BufferAttribute(voidNumbers, 1));
  return geometry;
}

/** Drawn before the masonry, so that the openings of a cut can hide the cut face in front of them. */
export const ROOMS_RENDER_ORDER = -6;

/**
 * The passages and chambers of one pyramid as hollow rooms, in one mesh, drawn in the pyramid's own frame: place it
 * in a group at the middle of the base, turned as the pyramid is. Unlit: each face has a fixed shade, so a floor, a
 * wall and a roof can be told apart with no lamp. `cut` takes away what lies beyond the planes of an open cut.
 */
export function PyramidInteriorRooms({ voids, cut }: { voids: readonly InteriorVoid[]; cut: Plane[] | null }) {
  const geometry = useMemo(() => roomsGeometry(voids), [voids]);
  const doorways = useMemo(() => interiorDoorwayShader(voids), [voids]);
  const cacheKey = useMemo(() => () => doorways.cacheKey, [doorways]);
  return (
    <mesh geometry={geometry} renderOrder={ROOMS_RENDER_ORDER} frustumCulled={false}>
      {/* Both sides: a room is seen from inside, and its outside only by someone flying through the masonry. */}
      <meshBasicMaterial vertexColors side={DoubleSide} onBeforeCompile={doorways.compile} customProgramCacheKey={cacheKey} {...(cut ? { clippingPlanes: cut } : {})} />
    </mesh>
  );
}
