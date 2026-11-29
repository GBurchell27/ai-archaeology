"use client";

import { useMemo } from "react";
import { BackSide, BufferGeometry, Float32BufferAttribute } from "three";
import { PIT_BELOW_FLOOR_M, coreOnCut, cutOpenings, lowestFloorM, rectangleOnCut, standingCasingOnCut, type PyramidInterior } from "@/lib/walk/pyramidInterior";
import type { Pyramid } from "@/lib/walk/pyramidModel";
import { ROOMS_RENDER_ORDER } from "./PyramidInterior";

/**
 * [EST] How the cut is drawn, every figure a rendering choice made by eye: flat unlit tones, pale for the cut
 * masonry and darker for the rock under the pavement and the pit opened beside it. None is the colour of the stone.
 * The pit goes this far below the lowest floor, and its mouth lies this far above the pyramid's base so that the
 * ground, which is not quite level there, stays under it.
 */
const CUT_LOOK = { masonry: "#ddd3bd", rock: "#b3a07f", pitWall: "#96866b", pitFloor: "#7e7059", mouthAboveBaseM: 0.6 } as const;

/** After the rooms: where the cut passes through a room nothing but depth is written, so the face behind stays open. */
const OPENINGS_RENDER_ORDER = ROOMS_RENDER_ORDER + 1;
const FACE_RENDER_ORDER = ROOMS_RENDER_ORDER + 2;
/** After the pit and before the ground, which is then not drawn over the pit's mouth. */
const MOUTH_RENDER_ORDER = ROOMS_RENDER_ORDER + 3;

function trianglesGeometry(positions: readonly number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

/**
 * Writes depth and no colour: whatever is drawn later behind it is left out. `ahead` brings it some depth steps
 * toward the eye, for the openings, which share the cut face's plane and must win over it wherever they are.
 */
function DepthOnly({ ahead = false }: { ahead?: boolean }) {
  return <meshBasicMaterial colorWrite={false} polygonOffset={ahead} polygonOffsetFactor={0} polygonOffsetUnits={-12} />;
}

/** The face is a few depth steps ahead too, fewer than the openings: the cut ends of the courses lie in its plane, in their own weathered tone. */
function FaceMaterial({ colour }: { colour: string }) {
  return <meshBasicMaterial color={colour} polygonOffset polygonOffsetFactor={0} polygonOffsetUnits={-4} />;
}

/** The pit east of the cut: its floor and three sides, seen from inside. The fourth side is the cut face itself. */
function Pit({ cutEastM, halfSideM, floorM, mouthM }: { cutEastM: number; halfSideM: number; floorM: number; mouthM: number }) {
  // A box's faces come in the order east, west, top, bottom, south, north. The west and the top are left open.
  const faces = [CUT_LOOK.pitWall, null, null, CUT_LOOK.pitFloor, CUT_LOOK.pitWall, CUT_LOOK.pitWall];
  return (
    <mesh position={[(cutEastM + halfSideM) / 2, (floorM + mouthM) / 2, 0]} scale={[halfSideM - cutEastM, mouthM - floorM, 2 * halfSideM]} renderOrder={FACE_RENDER_ORDER}>
      <boxGeometry />
      {faces.map((colour, face) => (
        <meshBasicMaterial key={face} attach={`material-${face}`} color={colour ?? "#000000"} visible={colour !== null} side={BackSide} />
      ))}
    </mesh>
  );
}

/**
 * One pyramid cut open on its interior's plane, drawn in the pyramid's own frame beside its rooms: the cut face of
 * the masonry, course by course, and of any casing that stands over it, the rock below it down to the lowest room, and a pit east of the cut that lets the
 * rooms below the pavement be seen. The half of the pyramid east of the plane is taken away by the scene, which ends
 * each course on the plane. Nothing here is lit or casts a shadow. The ground is not changed: the pit's mouth
 * is written into the depth buffer before the ground is drawn, which keeps the ground out of it.
 */
export function PyramidCutaway({ pyramid, interior }: { pyramid: Pyramid; interior: PyramidInterior }) {
  const { cutEastM, voids } = interior;
  const halfSideM = pyramid.coreBaseM / 2;
  const floorM = lowestFloorM(voids) - PIT_BELOW_FLOOR_M;
  const mouthM = CUT_LOOK.mouthAboveBaseM;
  const openings = useMemo(() => trianglesGeometry(cutOpenings(interior)), [interior]);
  const masonry = useMemo(() => trianglesGeometry([...coreOnCut(pyramid, cutEastM), ...standingCasingOnCut(pyramid, cutEastM)]), [pyramid, cutEastM]);
  const rock = useMemo(() => trianglesGeometry(rectangleOnCut(cutEastM, [floorM, 0], [-halfSideM, halfSideM])), [cutEastM, floorM, halfSideM]);
  return (
    <>
      <mesh geometry={openings} renderOrder={OPENINGS_RENDER_ORDER}>
        <DepthOnly ahead />
      </mesh>
      <mesh geometry={masonry} renderOrder={FACE_RENDER_ORDER}>
        <FaceMaterial colour={CUT_LOOK.masonry} />
      </mesh>
      <mesh geometry={rock} renderOrder={FACE_RENDER_ORDER}>
        <FaceMaterial colour={CUT_LOOK.rock} />
      </mesh>
      <Pit cutEastM={cutEastM} halfSideM={halfSideM} floorM={floorM} mouthM={mouthM} />
      <mesh position={[(cutEastM + halfSideM) / 2, mouthM, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[halfSideM - cutEastM, 2 * halfSideM, 1]} renderOrder={MOUTH_RENDER_ORDER}>
        <planeGeometry />
        <DepthOnly />
      </mesh>
    </>
  );
}
