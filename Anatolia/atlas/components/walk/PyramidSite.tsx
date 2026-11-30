"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, type ReactNode } from "react";
import { Plane, Vector3 } from "three";
import type { HypothesisLayerId } from "@/lib/walk/hypothesisLayers";
import { coursesWestOfCut, interiorToWalk, type PyramidInterior } from "@/lib/walk/pyramidInterior";
import { carriedDown, coreSlopeRad, yawOfAzimuthRad, type Pyramid, type PyramidField, type SquareFrustum } from "@/lib/walk/pyramidModel";
import type { StoneBox } from "@/lib/walk/enclosureModel";
import { STONE_COLOUR } from "./EnclosureStones";
import { InstancedBlocks } from "./InstancedBlocks";
import { PyramidCasingMaterial } from "./PyramidCasingMaterial";
import { PyramidCutaway } from "./PyramidCutaway";
import { PyramidDetectedVoids } from "./PyramidDetectedVoids";
import { PyramidInteriorRooms } from "./PyramidInterior";
import { masonryHollows } from "./pyramidInteriorShader";
import { courseMasonryShader } from "./pyramidMasonry";

/** Weathered casing that still stands, and the two stones of the casing as first built. Chosen by eye. */
const STANDING_CASING_COLOUR = "#cdbfa3";
const AS_BUILT_COLOUR: Record<SquareFrustum["tone"], string> = { limestone: "#f1ead9", granite: "#a98274" };
/** How strongly each stone's own grain shows through the casing as first built. Chosen by eye. */
const AS_BUILT_SPECKLE: Record<SquareFrustum["tone"], number> = { limestone: 0, granite: 0.3 };
/**
 * [EST] The casing that stands ends in a broken edge, drawn hanging up to this far below the level the model gives:
 * 20 ft, so the edge spans Perring's printed range of 130 to 150 ft below the top (`gizaLayout.ts`). No source read
 * gives the line of the edge.
 */
const RAGGED_EDGE_M = 6.1;

function coursesOf(site: PyramidField, pyramid: Pyramid): StoneBox[] {
  return site.courses.filter((course) => course.centre[0] === pyramid.centre[0] && course.centre[2] === pyramid.centre[1]);
}

/** The foot of the lowest course, which is y = 0 until a ground window lifts the pyramid. */
function floorOf(courses: readonly StoneBox[]): number {
  return courses.reduce((lowest, course) => Math.min(lowest, course.centre[1] - course.size[1] / 2), Number.POSITIVE_INFINITY);
}

/** A four-sided cylinder is a diamond in plan: its corners lie half a diagonal out, an eighth of a turn from the sides. */
function Frustum({ frustum, castShadow = false, children }: { frustum: SquareFrustum; castShadow?: boolean; children: ReactNode }) {
  const { centre, bottomM, topM, bottomSideM, topSideM, yawRad } = frustum;
  return (
    <mesh position={[centre[0], (bottomM + topM) / 2, centre[1]]} rotation={[0, Math.PI / 4 + yawRad, 0]} castShadow={castShadow} receiveShadow={!castShadow}>
      <cylinderGeometry args={[topSideM / Math.SQRT2, bottomSideM / Math.SQRT2, topM - bottomM, 4, 1]} />
      {children}
    </mesh>
  );
}

/** The layer that shows a pyramid cut open. It is a measured drawing, not a conjecture (`hypothesisLayers.ts`). */
const CUT_LAYER: HypothesisLayerId = "section";
const UP = new Vector3(0, 1, 0);

/** A pyramid's cut, by the plan centre its drawings share. Null for a pyramid that is whole. */
type CutByCentre = (centre: Pyramid["centre"]) => Plane[] | null;

/** The plane a pyramid is cut open on, facing west: what lies east of it is not drawn. It is upright, so the base level does not move it. */
function cutPlane(pyramid: Pyramid, interior: PyramidInterior): Plane {
  const [east, , south] = interiorToWalk(pyramid, [interior.cutEastM, 0, 0]);
  const westward = new Vector3(-1, 0, 0).applyAxisAngle(UP, yawOfAzimuthRad(pyramid.azimuthArcmin));
  return new Plane().setFromNormalAndCoplanarPoint(westward, new Vector3(east, 0, south));
}

/** The cut of each pyramid that has an interior, while the cut is on. The renderer clips by a material's own planes only then. */
function useCuts(site: PyramidField, isCut: boolean): CutByCentre {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.localClippingEnabled = isCut;
    return () => {
      gl.localClippingEnabled = false;
    };
  }, [gl, isCut]);
  return useMemo(() => {
    const cuts = !isCut ? [] : (site.interiors ?? []).flatMap((interior) => {
      const pyramid = site.pyramids.find((candidate) => candidate.id === interior.pyramidId);
      return pyramid ? [{ centre: pyramid.centre, planes: [cutPlane(pyramid, interior)] }] : [];
    });
    return (centre) => cuts.find((cut) => cut.centre === centre)?.planes ?? null;
  }, [site, isCut]);
}

/** The rooms inside one pyramid, and its cut face while it is cut open, in the pyramid's own frame on its lifted base. */
function PyramidInside({ site, pyramid, interior, cut, hypotheses }: { site: PyramidField; pyramid: Pyramid; interior: PyramidInterior; cut: Plane[] | null; hypotheses: readonly HypothesisLayerId[] }) {
  const baseM = useMemo(() => floorOf(coursesOf(site, pyramid)), [site, pyramid]);
  const detected = site.detectedVoids?.[pyramid.id];
  return (
    <group position={[pyramid.centre[0], baseM, pyramid.centre[1]]} rotation={[0, yawOfAzimuthRad(pyramid.azimuthArcmin), 0]}>
      <PyramidInteriorRooms voids={interior.voids} cut={cut} />
      {cut ? <PyramidCutaway pyramid={pyramid} interior={interior} /> : null}
      {detected && hypotheses.includes(detected.layer) ? <PyramidDetectedVoids voids={detected.voids} /> : null}
    </group>
  );
}

/**
 * The core of one pyramid: its courses as one instanced mesh of plain boxes, shaded as weathered masonry. `cutEastM`
 * ends each course on the plane of an open cut; the boxes themselves are cut, so no clipping plane is needed here.
 */
function PyramidCore({ site, pyramid, cutEastM }: { site: PyramidField; pyramid: Pyramid; cutEastM: number | null }) {
  // Top course first: from the air the upper treads are then drawn first and hide those below, which are not shaded.
  const courses = useMemo(() => {
    const whole = coursesOf(site, pyramid).reverse();
    return cutEastM === null ? whole : coursesWestOfCut(whole, cutEastM);
  }, [site, pyramid, cutEastM]);
  const masonry = useMemo(() => {
    const floorM = floorOf(courses);
    const interior = site.interiors?.find((candidate) => candidate.pyramidId === pyramid.id);
    const hollows = interior ? masonryHollows(interior.voids, { centre: [pyramid.centre[0], floorM, pyramid.centre[1]], yawRad: yawOfAzimuthRad(pyramid.azimuthArcmin) }) : undefined;
    return courseMasonryShader({ colour: STONE_COLOUR.stone, floorM, faceSlopeRad: coreSlopeRad(pyramid), hollows });
  }, [site, courses, pyramid]);
  return (
    <InstancedBlocks blocks={courses} colour={STONE_COLOUR.stone} castShadow={false} grained stoneShader={masonry}>
      <boxGeometry />
    </InstancedBlocks>
  );
}

/** Casing that still stands, with its lower edge broken off unevenly. `cut` ends it on the plane of an open cut. */
function StandingCasing({ frustum, cut }: { frustum: SquareFrustum; cut: Plane[] | null }) {
  const raggedFoot = useMemo(() => ({ lowestM: frustum.bottomM - RAGGED_EDGE_M, highestM: frustum.bottomM }), [frustum]);
  return (
    <Frustum frustum={carriedDown(frustum, RAGGED_EDGE_M)}>
      <PyramidCasingMaterial colour={STANDING_CASING_COLOUR} weathering={1} raggedFoot={raggedFoot} clippingPlanes={cut} />
    </Frustum>
  );
}

/**
 * Pyramids on open ground: each core as its courses in one instanced mesh, the casing that still stands, and the
 * conjectural layers switched on. The courses are finer than the shadow map, so they cast no shadow themselves:
 * a plain solid just inside each core, never drawn, casts it for them. A pyramid with an interior has its rooms
 * inside it, and while the cut is on its courses end on the cut and its casing and shadow solid are clipped there.
 */
export function PyramidSite({ site, hypotheses }: { site: PyramidField; hypotheses: readonly HypothesisLayerId[] }) {
  const asBuilt = hypotheses.flatMap((layerId) => site.layerDrawings[layerId] ?? []);
  const cutOf = useCuts(site, hypotheses.includes(CUT_LAYER));
  return (
    <>
      {site.pyramids.map((pyramid) => (
        <PyramidCore key={pyramid.id} site={site} pyramid={pyramid} cutEastM={cutOf(pyramid.centre) ? site.interiors?.find((interior) => interior.pyramidId === pyramid.id)?.cutEastM ?? null : null} />
      ))}
      {(site.interiors ?? []).map((interior) => {
        const pyramid = site.pyramids.find((candidate) => candidate.id === interior.pyramidId);
        return pyramid ? <PyramidInside key={interior.pyramidId} site={site} pyramid={pyramid} interior={interior} cut={cutOf(pyramid.centre)} hypotheses={hypotheses} /> : null;
      })}
      {site.standingCasing.map((frustum, index) => (
        <StandingCasing key={`standing-${index}`} frustum={frustum} cut={cutOf(frustum.centre)} />
      ))}
      {site.shadowSolids.map((frustum, index) => (
        <Frustum key={`shadow-${index}`} frustum={frustum} castShadow>
          <meshBasicMaterial colorWrite={false} depthWrite={false} {...(cutOf(frustum.centre) ? { clippingPlanes: cutOf(frustum.centre), clipShadows: true } : {})} />
        </Frustum>
      ))}
      {asBuilt.map((frustum, index) => (
        // See-through and casting no shadow, so the core that stands stays in view under it.
        <Frustum key={`as-built-${index}`} frustum={frustum}>
          <PyramidCasingMaterial colour={AS_BUILT_COLOUR[frustum.tone]} weathering={0.25} speckle={AS_BUILT_SPECKLE[frustum.tone]} conjectural clippingPlanes={cutOf(frustum.centre)} />
        </Frustum>
      ))}
    </>
  );
}
