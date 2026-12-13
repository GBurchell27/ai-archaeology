"use client";

import { Edges, Html } from "@react-three/drei";
import { DoubleSide, FrontSide } from "three";
import { OSIRIS_LEVELS, OSIRIS_PARTS, type OsirisPart } from "@/lib/walk/gizaCausewaySites";
import { OSIRIS_CENTRE } from "@/lib/walk/gizaModel";
import { heightAt, type GizaTerrain } from "@/lib/walk/gizaTerrain";
import styles from "./WalkView.module.css";

// Render the measured volumes through the surface without cutting a hole in the walking floor.
function ShaftVolume({ part }: { part: OsirisPart }) {
  const shaft = part.kind === "shaft";
  const floor = part.kind === "floor";
  const [width, height, length] = part.size;
  return (
    <mesh position={part.centre} rotation={[floor ? -Math.PI / 2 : 0, 0, 0]} renderOrder={4}>
      {floor ? <planeGeometry args={[width, length]} /> : <boxGeometry args={[width, height, length]} />}
      <meshBasicMaterial
        transparent opacity={shaft ? 0.79 : 0.72} color={shaft ? "#b26321" : "#12617c"}
        depthTest={false} depthWrite={false} side={floor ? DoubleSide : FrontSide} fog={false} toneMapped={false}
      />
      <Edges renderOrder={5} color={shaft ? "#ffdc8c" : "#a8ecff"} lineWidth={1.2}
        transparent opacity={0.88} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export function OsirisSection({ terrain }: { terrain: GizaTerrain }) {
  const [east, south] = OSIRIS_CENTRE;
  return (
    <group position={[east, heightAt(terrain, east, south), south]}>
      {OSIRIS_PARTS.map(part => <ShaftVolume key={part.kind + part.name} part={part} />)}
      {OSIRIS_LEVELS.map((floor, i) => (
        <Html key={floor} center position={[0, floor, 6]} distanceFactor={39} zIndexRange={[4, 0]} pointerEvents="none" className={styles.landmarkName}>
          Level {i + 1} · {["A", "B–H", "I"][i]} · {Math.abs(floor).toFixed(2)} m
        </Html>
      ))}
    </group>
  );
}
