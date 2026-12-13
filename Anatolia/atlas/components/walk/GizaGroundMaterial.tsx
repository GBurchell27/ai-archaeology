"use client";

import { useEffect, useMemo } from "react";
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, type Texture, type WebGLProgramParametersWithUniforms } from "three";
import { GRAVEL_SIDE, gravelTone } from "@/lib/walk/gizaGravel";
import { gizaPyramids } from "@/lib/walk/gizaModel";
import { gizaSurroundings } from "@/lib/walk/gizaSurroundings";
import { GROUND_GRAIN_REACH, type GroundEdgeHaze } from "@/lib/walk/gizaGroundLook";
import { STONE_FADE, addStoneMetres, glslNumber } from "./stoneGrain";

// Sand and gravel grain near the eye. A rendering choice, not a record of the plateau's surface: a 10 m satellite
// pixel is a smear underfoot, and this stands in for what it cannot show. It uses the stones' world-metre noise, with
// a generated gravel texture at three scales. Each size fades before it is finer than a pixel. Every weight and size
// is [EST], chosen by eye. The grain is its own, not the shared `masonryGrain`: it is read on turned axes.
const SAND_TONE = /* glsl */ `
  uniform sampler2D gravel;
  float footShade(vec2 p, vec2 extent, float reach) {
    float gap = length(max(abs(p) - extent, vec2(0.0)));
    return 0.62 + 0.38 * smoothstep(0.0, reach, gap);
  }
  // Read on axes turned away from level, or the square cells of the noise would show on the ground.
  const mat3 SAND_AXES = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
  float sandGrain(vec3 turned, float sizeM, float pixelM) {
    return (stoneNoise(turned / sizeM + sizeM * 31.0) - 0.5) * shownAt(sizeM, pixelM);
  }
  // [EST] Broad streaks of sand cross rougher, darker patches of exposed ground.
  // Warp the axes at two scales so contours do not follow the DEM cells.
  vec3 sandTone(out float relief) {
    float rangeM = distance(stoneMetres, cameraPosition);
    float nearEye = 1.0 - smoothstep(${glslNumber(GROUND_GRAIN_REACH.fullToM)}, ${glslNumber(GROUND_GRAIN_REACH.goneByM)}, rangeM);
    float pixelM = length(fwidth(stoneMetres));
    vec3 p = SAND_AXES * stoneMetres;
    float wash = sandGrain(p, 95.0, pixelM);
    float drift = sandGrain(p + 38.0 * wash, 26.0, pixelM);
    vec3 wind = vec3(p.x * 0.43, p.y, p.z * 1.8) + 9.0 * drift;
    float ridge = sandGrain(wind, 8.0, pixelM);
    float shelf = sandGrain(wind + ridge * 2.0, 3.2, pixelM);
    float grit = sandGrain(p, 1.25, pixelM);
    float rough = smoothstep(-0.23, 0.22, drift + wash + 0.46 * ridge + 0.29 * shelf + 0.23 * grit);
    float coarse = 0.37 * ridge + 0.32 * shelf + 0.29 * grit;
    relief = 1.35 * drift + 0.52 * ridge + 0.22 * shelf + 0.11 * grit;
    // Separate scales and orientations keep repeated stones from forming a visible grid.
    vec2 uv = stoneMetres.xz;
    float flakes = texture2D(gravel, uv / 33.7).r - 0.5;
    float rubble = texture2D(gravel, mat2(0.8, 0.6, -0.6, 0.8) * uv / 9.3).r - 0.5;
    float dust = texture2D(gravel, uv / 1.77).r - 0.5;
    coarse += 0.8 * flakes + 0.89 * rubble + 0.84 * dust;
    float fine = 0.0;
    if (nearEye > 0.0) {
      float chips = sandGrain(p, 0.31, pixelM);
      float gravel = sandGrain(p, 0.085, pixelM);
      float sand = sandGrain(p, 0.022, pixelM);
      fine = nearEye * (0.52 * chips + 0.55 * gravel + 0.4 * sand);
      relief += nearEye * (0.044 * chips + 0.015 * gravel + 0.003 * sand);
    }
    float strength = mix(0.46, 1.07, rough);
    relief *= strength * 0.7;
    vec3 tint = mix(vec3(1.13, 1.09, 1.03), vec3(0.72, 0.69, 0.66), rough);
    return mix(vec3(1.0), tint * (1.0 + strength * (coarse + fine)), 1.0 - smoothstep(980.0, 2200.0, rangeM));
  }
  // Surface gradient in view space, so highlights track the light as the camera moves.
  vec3 sandNormal(vec3 n, vec3 point, float relief) {
    vec3 dx = dFdx(point), dy = dFdy(point);
    vec3 u = cross(dy, n), v = cross(n, dx);
    float det = dot(dx, u);
    vec3 slope = (dFdx(relief) * u + dFdy(relief) * v) / max(abs(det), 1e-8);
    return normalize(n - sign(det) * slope / (1.0 + length(slope)));
  }
`;

function contactShade() {
  const pyramids = gizaPyramids();
  const { sphinx } = gizaSurroundings(pyramids);
  const point = (x: number, z: number) => `stoneMetres.xz - vec2(${glslNumber(x)}, ${glslNumber(z)})`;
  const shadows = pyramids.map(({ centre, coreBaseM }) =>
    `footShade(${point(...centre)}, vec2(${glslNumber(coreBaseM / 2)}), 13.0)`);
  for (const part of sphinx.parts.filter(p => p.bottomM === 0)) {
    const [start, end] = part.fromPawTipsM;
    const centre = point(sphinx.pawTips[0] - (start + end) / 2, sphinx.pawTips[1] + part.southOfAxisM);
    shadows.push(`footShade(${centre}, vec2(${glslNumber((end - start) / 2)}, ${glslNumber(part.widthM / 2)}), 1.6)`);
  }
  return shadows.join(" * ");
}

function makeGravel() {
  const gravel = new DataTexture(gravelTone(), GRAVEL_SIDE, GRAVEL_SIDE, RedFormat);
  gravel.wrapS = gravel.wrapT = RepeatWrapping;
  gravel.generateMipmaps = true;
  gravel.magFilter = LinearFilter;
  gravel.minFilter = LinearMipmapLinearFilter;
  gravel.anisotropy = 4;
  gravel.needsUpdate = true;
  return gravel;
}

/** Adds the grain to the drape, and after the haze pales the ground into it toward the window's edge. */
function addSandAndEdgeHaze(shader: WebGLProgramParametersWithUniforms, gravel: Texture, { centre, fromM, toM }: GroundEdgeHaze): void {
  shader.uniforms.gravel = { value: gravel };
  addStoneMetres(shader, `${STONE_FADE}${SAND_TONE}`);
  const fromMiddle = `distance(stoneMetres.xz, vec2(${glslNumber(centre[0])}, ${glslNumber(centre[1])}))`;
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <map_fragment>", "#include <map_fragment>\n  float relief; diffuseColor.rgb *= sandTone(relief) * " + contactShade() + ";")
    .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n  normal = sandNormal(normal, -vViewPosition, relief);")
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
  const gravel = useMemo(makeGravel, []);
  useEffect(() => () => gravel.dispose(), [gravel]);
  const [compile, cacheKey] = useMemo(() => {
    const key = `giza-ground:${JSON.stringify(edgeHaze)}`;
    return [(shader: WebGLProgramParametersWithUniforms) => addSandAndEdgeHaze(shader, gravel, edgeHaze), () => key] as const;
  }, [edgeHaze, gravel]);
  return <meshStandardMaterial map={drape} roughness={1} metalness={0} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} onBeforeCompile={compile} customProgramCacheKey={cacheKey} />;
}
