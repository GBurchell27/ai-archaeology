"use client";

import { useMemo } from "react";
import type { Texture, WebGLProgramParametersWithUniforms } from "three";
import { GROUND_GRAIN_REACH, type GroundEdgeHaze } from "@/lib/walk/gizaGroundLook";
import { STONE_FADE, addStoneMetres, glslNumber } from "./stoneGrain";

// Sand and gravel grain near the eye. A rendering choice, not a record of the plateau's surface: a 10 m satellite
// pixel is a smear underfoot, and this stands in for what it cannot show. It uses the stones' world-metre noise, so it
// neither tiles nor needs a texture, and each size fades out before it is finer than a pixel. Every weight and size
// is [EST], chosen by eye. The grain is its own, not the shared `masonryGrain`: it is read on turned axes.
const SAND_TONE = /* glsl */ `
  // Read on axes turned away from level, or the square cells of the noise would show on the ground.
  const mat3 SAND_AXES = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
  float sandGrain(vec3 turned, float sizeM, float pixelM) {
    return (stoneNoise(turned / sizeM + sizeM * 31.0) - 0.5) * shownAt(sizeM, pixelM);
  }
  vec3 sandTone() {
    float nearEye = 1.0 - smoothstep(${glslNumber(GROUND_GRAIN_REACH.fullToM)}, ${glslNumber(GROUND_GRAIN_REACH.goneByM)}, distance(stoneMetres, cameraPosition));
    float pixelM = length(fwidth(stoneMetres));
    // Beyond the reach every term below is multiplied by zero: skip the lookups. The derivative above stays before the branch.
    if (nearEye <= 0.0) return vec3(1.0);
    vec3 turned = SAND_AXES * stoneMetres;
    // Broad patches a few paces across, then drifts, ripples and grit.
    float patches = 0.3 * sandGrain(turned, 11.0, pixelM) + 0.22 * sandGrain(turned, 2.7, pixelM);
    float grain = 0.2 * sandGrain(turned, 0.6, pixelM) + 0.16 * sandGrain(turned, 0.13, pixelM) + 0.14 * sandGrain(turned, 0.03, pixelM);
    // Scattered stones: only the darkest specks of a fine lookup show. Read level, or the specks are drawn out into streaks.
    float stones = (1.0 - smoothstep(0.06, 0.16, stoneNoise(vec3(stoneMetres.xz / 0.07, 0.5)))) * shownAt(0.07, pixelM);
    return vec3(1.0 + nearEye * (patches + grain - 0.25 * stones));
  }
`;

/** Adds the grain to the drape, and after the haze pales the ground into it toward the window's edge. */
function addSandAndEdgeHaze(shader: WebGLProgramParametersWithUniforms, { centre, fromM, toM }: GroundEdgeHaze): void {
  addStoneMetres(shader, `${STONE_FADE}${SAND_TONE}`);
  const fromMiddle = `distance(stoneMetres.xz, vec2(${glslNumber(centre[0])}, ${glslNumber(centre[1])}))`;
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <map_fragment>", "#include <map_fragment>\n  diffuseColor.rgb *= sandTone();")
    .replace(
      "#include <fog_fragment>",
      `#include <fog_fragment>\n  #ifdef USE_FOG\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(${glslNumber(fromM)}, ${glslNumber(toM)}, ${fromMiddle}));\n  #endif`,
    );
}

/**
 * The plateau's surface: the satellite drape, grained near the eye, and the colour of the haze at the window's edge
 * so that the ground ends in the horizon and not in a cliff.
 */
export function GizaGroundMaterial({ drape, edgeHaze }: { drape: Texture; edgeHaze: GroundEdgeHaze }) {
  const [compile, cacheKey] = useMemo(() => {
    const key = `giza-ground:${JSON.stringify(edgeHaze)}`;
    return [(shader: WebGLProgramParametersWithUniforms) => addSandAndEdgeHaze(shader, edgeHaze), () => key] as const;
  }, [edgeHaze]);
  return <meshStandardMaterial map={drape} roughness={1} metalness={0} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} onBeforeCompile={compile} customProgramCacheKey={cacheKey} />;
}
