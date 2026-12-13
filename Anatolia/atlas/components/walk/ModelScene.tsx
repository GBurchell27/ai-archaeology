"use client";

import { Canvas } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import { modelBoxes, type WalkModel } from "@/lib/walk/enclosureModel";
import { boatPitGroundLevelsM } from "@/lib/walk/gizaBoatPits";
import { gizaGroundOutlines } from "@/lib/walk/gizaModel";
import { gizaSurroundGroundLevelsM, gizaSurroundings } from "@/lib/walk/gizaSurroundings";
import type { GizaTerrain } from "@/lib/walk/gizaTerrain";
import { heightAt } from "@/lib/walk/gizaTerrain";
import type { HypothesisLayerId } from "@/lib/walk/hypothesisLayers";
import type { PlacedLandmark } from "@/lib/walk/landmarks";
import { openedFloorUnder } from "@/lib/walk/pyramidInterior";
import { modelObstacles } from "@/lib/walk/modelObstacles";
import { reliefBoxes } from "@/lib/walk/pillarRelief";
import { liftPlacedLandmarks, liftPyramidField, withGroundsOf } from "@/lib/walk/pyramidLift";
import type { PyramidField } from "@/lib/walk/pyramidModel";
import { groundHeightM } from "@/lib/walk/rockCutModel";
import { obstructedBy } from "@/lib/walk/walkObstacles";
import { walkScaleOf } from "@/lib/walk/walkScale";
import { moveLimits, startPosition, type GroundHeight, type MoveMode } from "@/lib/walk/walkMovement";
import { EnclosureFloors } from "./EnclosureFloors";
import { EnclosureStones } from "./EnclosureStones";
import { OsirisSection } from "./OsirisSection";
import { GizaGroundOutlines } from "./GizaGroundOutlines";
import { GizaGround } from "./GizaGround";
import { GizaSurroundings } from "./GizaSurroundings";
import { HypothesisRoofs } from "./HypothesisRoofs";
import { LandmarkMarkers } from "./LandmarkMarkers";
import { LandmarkWatcher } from "./LandmarkWatcher";
import { ModelBackdrop } from "./ModelBackdrop";
import { PyramidSite } from "./PyramidSite";
import { RockCutSite } from "./RockCutSite";
import { ShownSignal } from "./ShownSignal";
import { SteppePlants } from "./SteppePlants";
import { useGizaGround } from "./useGizaGround";
import { WalkControls, type WalkerHandle } from "./WalkControls";

/** Beyond the sky dome of a site of buildings; a larger site sets it further off with the rest of its backdrop. */
const FAR_PLANE_M = 1000;
/**
 * The nearest thing drawn. A walker's eye may come within 0.3 m of a wall (`WALKER_RADIUS_M`). On a ground kilometres
 * wide the plane stands nearly three times further off, which makes depth as many times finer at every distance. Its
 * corners are 2.04 times as far from the eye as its middle in a 21:9 window at this field of view: 0.29 m, still short
 * of that wall.
 */
const NEAR_PLANE_M = { buildings: 0.05, terrain: 0.14 } as const;

/** [EST] The ring that marks a room on a cut face is this many times the size of one over a pillar: a room is metres across. */
const ROOM_MARKER_SCALE = 4;

type ModelSceneProps = {
  model: WalkModel;
  eyeHeightM: number;
  mode: MoveMode;
  landmarks: readonly PlacedLandmark[];
  /** The conjectural layers switched on. */
  hypotheses: readonly HypothesisLayerId[];
  onNearestLandmark: (landmarkId: string | null) => void;
  onLockChange: (locked: boolean) => void;
  onLiftOff: () => void;
  onShown: () => void;
  /** Lets the chrome stand the walker somewhere. */
  walker?: RefObject<WalkerHandle | null>;
};

/** The modelled reconstruction of one site with a walker inside it. Default export so the view can load it lazily. */
export default function ModelScene(props: ModelSceneProps) {
  const giza = useGizaGround(props.model.terrainId === "giza");
  if (props.model.terrainId === "giza" && giza.error) throw giza.error;
  if (props.model.terrainId === "giza" && !giza.terrain) return null;
  return <ModelCanvas {...props} terrain={giza.terrain} />;
}

function ModelCanvas({ model, eyeHeightM, mode, landmarks, hypotheses, onNearestLandmark, onLockChange, onLiftOff, onShown, walker, terrain }: ModelSceneProps & { terrain: GizaTerrain | null }) {
  const { enclosures, rockCut, pyramidField } = model;
  const field = useMemo(
    () => (pyramidField && terrain ? liftPyramidField(pyramidField, terrain.baseOffsetM) : pyramidField),
    [pyramidField, terrain],
  );
  const placed = useMemo(
    () => (terrain && pyramidField ? liftPlacedLandmarks(landmarks, cardGroundsM(pyramidField, terrain)) : landmarks),
    [landmarks, pyramidField, terrain],
  );
  const scale = useMemo(() => walkScaleOf(model), [model]);
  const boxes = useMemo(() => [...modelBoxes(enclosures), ...reliefBoxes(enclosures)], [enclosures]);
  const ground = useMemo(() => groundUnder(model, terrain), [model, terrain]);
  const cutOpen = hypotheses.includes("section");
  const limits = useMemo(
    () => ({ ...moveLimits(eyeHeightM, model.walkRadiusM, ground, obstructedBy(modelObstacles(model), ground), scale), flyGroundHeightM: cutOpen ? flyGroundOf(pyramidField, terrain, ground) : undefined }),
    [eyeHeightM, ground, model, scale, cutOpen, pyramidField, terrain],
  );
  const start = useMemo(() => [...startPosition(limits)] as [number, number, number], [limits]);
  const surroundingsShown = hypotheses.includes("surroundings");
  // A room inside a pyramid has no ring over it: its name floats on the cut face, and only while the pyramid is cut open.
  const openAir = useMemo(() => placed.filter((card) => !card.insideAnother), [placed]);
  const rooms = useMemo(() => (hypotheses.includes("section") ? placed.filter((card) => card.insideAnother) : []), [placed, hypotheses]);
  return (
    // The explicit rotation stops the canvas aiming a new camera at the origin, which is the walker's own feet.
    <Canvas shadows="soft" camera={{ position: start, rotation: [0, 0, 0], fov: 70, near: terrain ? NEAR_PLANE_M.terrain : NEAR_PLANE_M.buildings, far: FAR_PLANE_M * scale.backdropFactor }} dpr={[1, 1.5]}>
      <ModelBackdrop grassed={surroundingsShown} groundLevelM={rockCut?.lowGroundM} shadowCastersKey={hypotheses.join(" ")} scale={scale} ground={terrain ? "terrain" : "flat"} />
      {terrain ? <GizaGround terrain={terrain} /> : null}
      {terrain ? <GizaGroundOutlines terrain={terrain} /> : null}
      {terrain ? <GizaSurroundings terrain={terrain} /> : null}
      {terrain && hypotheses.includes("osiris") ? <OsirisSection terrain={terrain} /> : null}
      <EnclosureFloors enclosures={enclosures} />
      <EnclosureStones boxes={boxes} />
      {rockCut ? <RockCutSite site={rockCut} hypotheses={hypotheses} /> : null}
      {field ? <PyramidSite site={field} hypotheses={hypotheses} /> : null}
      {hypotheses.includes("roofs") ? <HypothesisRoofs enclosures={enclosures} /> : null}
      {surroundingsShown ? <SteppePlants enclosures={enclosures} /> : null}
      <LandmarkMarkers landmarks={openAir} showNames={mode === "fly"} scale={terrain && mode === "walk" ? scale.markerScale * 0.32 : scale.markerScale} groundAt={ground} />
      <LandmarkMarkers landmarks={rooms} showNames={mode === "fly"} scale={ROOM_MARKER_SCALE} groundAt={ground} />
      <LandmarkWatcher landmarks={placed} onNearest={onNearestLandmark} />
      <WalkControls mode={mode} limits={limits} onLockChange={onLockChange} onLiftOff={onLiftOff} walker={walker} />
      <ShownSignal onShown={onShown} />
    </Canvas>
  );
}

/** What each card on the Giza ground is raised by: a pyramid's by its base, a flat shape's by the ground at its middle. */
function cardGroundsM(field: PyramidField, terrain: GizaTerrain): Record<string, number> {
  const outlines = gizaGroundOutlines().map(({ strip }) => strip);
  const groundAt = (east: number, south: number) => heightAt(terrain, east, south);
  return { ...withGroundsOf(field, terrain.baseOffsetM), ...boatPitGroundLevelsM(outlines, groundAt), ...gizaSurroundGroundLevelsM(gizaSurroundings(field.pyramids), groundAt) };
}

/** While the pyramids are cut open, a flyer may go down into the opened ground under each one that has rooms. */
function flyGroundOf(field: PyramidField | undefined, terrain: GizaTerrain | null, ground: GroundHeight): GroundHeight {
  const openedFloor = openedFloorUnder(field?.pyramids ?? [], field?.interiors ?? [], terrain?.baseOffsetM ?? {});
  return (east, south) => openedFloor(east, south) ?? ground(east, south);
}

function groundUnder(model: WalkModel, terrain: GizaTerrain | null): GroundHeight {
  if (terrain) return (east, south) => heightAt(terrain, east, south);
  const rockCut = model.rockCut;
  return rockCut ? (east, south) => groundHeightM(rockCut, east, south) : () => 0;
}
