"use client";

import { GradientTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { BackSide, type Mesh } from "three";

/** Centred on the camera so the entire horizon stays inside its 500 m far plane. */
const BACKDROP_RADIUS_M = 420;
/** From straight up, through the horizon at one half, to straight down. */
const BACKDROP_STOPS = [0, 0.4, 0.5, 0.56, 1];
const BACKDROP_COLOURS = ["#0a0f15", "#18232d", "#34434e", "#161b21", "#0c0f12"];

/**
 * What shows where no photograph looked: a plain dusk gradient with a paler horizon, so a flyer who has turned
 * away from the site still knows which way is level. It draws nothing of the site.
 */
export function SplatBackdrop() {
  const sphere = useRef<Mesh>(null);
  useFrame(({ camera }) => sphere.current?.position.copy(camera.position));
  return (
    <mesh ref={sphere}>
      <sphereGeometry args={[BACKDROP_RADIUS_M, 32, 24]} />
      <meshBasicMaterial side={BackSide} depthWrite={false} toneMapped={false} fog={false}>
        <GradientTexture stops={BACKDROP_STOPS} colors={BACKDROP_COLOURS} />
      </meshBasicMaterial>
    </mesh>
  );
}
