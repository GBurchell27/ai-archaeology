import type { WebGLProgramParametersWithUniforms } from "three";

// Worked limestone for instanced blocks: weathering in tall soft patches and a fine grain, computed from world metres,
// so a face in shade is not one flat grey and nothing tiles.

/** A figure as a shader literal, to the millimetre. */
export const glslNumber = (value: number) => value.toFixed(3);

/** The fragment's place in the world and a value noise over it, for any stone shader that starts with `addStoneMetres`. */
const STONE_NOISE = /* glsl */ `
  varying vec3 stoneMetres;
  float stoneHash(vec3 cell) {
    cell = fract(cell * vec3(0.1031, 0.103, 0.0973));
    cell += dot(cell, cell.yxz + 33.33);
    return fract((cell.x + cell.y) * cell.z);
  }
  float stoneNoise(vec3 point) {
    vec3 cell = floor(point);
    vec3 blend = fract(point);
    blend = blend * blend * (3.0 - 2.0 * blend);
    vec2 step = vec2(1.0, 0.0);
    float lowNear = mix(stoneHash(cell), stoneHash(cell + step.xyy), blend.x);
    float highNear = mix(stoneHash(cell + step.yxy), stoneHash(cell + step.xxy), blend.x);
    float lowFar = mix(stoneHash(cell + step.yyx), stoneHash(cell + step.xyx), blend.x);
    float highFar = mix(stoneHash(cell + step.yxx), stoneHash(cell + step.xxx), blend.x);
    return mix(mix(lowNear, highNear, blend.y), mix(lowFar, highFar, blend.y), blend.z);
  }
`;

/**
 * Shader functions for stone seen from arm's length and from a kilometre off: pass them to `addStoneMetres`. A grain
 * that has faded out costs no noise lookup.
 */
export const STONE_FADE = /* glsl */ `
  // Fades a pattern of this size out before it is finer than a pixel, so it never shimmers far away.
  float shownAt(float sizeM, float pixelM) {
    return clamp(2.0 - 2.0 * pixelM / sizeM, 0.0, 1.0);
  }
  float masonryGrain(float sizeM, float pixelM) {
    float shown = shownAt(sizeM, pixelM);
    if (shown <= 0.0) return 0.0;
    return (stoneNoise(stoneMetres / sizeM + sizeM * 57.0) - 0.5) * shown;
  }
`;

// The tone of the pillar sites' stones. Four noise lookups: light enough for an integrated GPU. Its text is left as it
// was, with its own grain, so those sites compile the shader they always did.
const STONE_TONE = /* glsl */ `
  // A grain fades out before it is finer than a pixel, so it never shimmers far away.
  float stoneGrain(float sizeM, float pixelM) {
    return (stoneNoise(stoneMetres / sizeM + sizeM * 57.0) - 0.5) * clamp(2.0 - 2.0 * pixelM / sizeM, 0.0, 1.0);
  }
  float stoneTone() {
    float pixelM = length(fwidth(stoneMetres));
    // Stretched upwards: rain streaks a standing stone from top to bottom.
    float weathering = stoneNoise(stoneMetres * vec3(1.6, 0.45, 1.6)) - 0.5;
    float blotches = stoneNoise(stoneMetres / 0.23 + 17.0) - 0.5;
    return 1.0 + 0.2 * weathering + 0.1 * blotches + 0.12 * stoneGrain(0.05, pixelM) + 0.14 * stoneGrain(0.012, pixelM);
  }
`;

/** Little of the sky reaches the foot of a wall or a standing stone: how much darker it is on the floor, and how high that fades out. */
const FLOOR_CONTACT = { darkening: 0.22, reachM: 0.55 } as const;

/**
 * Shader lines that darken the foot of whatever stands on a floor at `floorM`: a height, or the name of a shader
 * float that holds it. `metres` names the fragment's place in the world.
 */
export const floorContact = (floorM: number | string, metres = "stoneMetres") => /* glsl */ `
  diffuseColor.rgb *= 1.0 - ${FLOOR_CONTACT.darkening} * (1.0 - smoothstep(0.0, ${FLOOR_CONTACT.reachM}, ${metres}.y - (${typeof floorM === "number" ? floorM.toFixed(3) : floorM})));
`;

const WORLD_METRES = /* glsl */ `
  vec4 stonePlace = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    stonePlace = instanceMatrix * stonePlace;
  #endif
  stoneMetres = (modelMatrix * stonePlace).xyz;
`;

/**
 * An `onBeforeCompile` step: gives the fragment shader `stoneMetres`, its place in the world, and `stoneNoise` over
 * it, then the shader functions of `stoneFunctions`, which may use both.
 */
export function addStoneMetres(shader: WebGLProgramParametersWithUniforms, stoneFunctions = ""): void {
  shader.vertexShader = `varying vec3 stoneMetres;\n${shader.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>\n${WORLD_METRES}`);
  shader.fragmentShader = `${STONE_NOISE}${stoneFunctions}\n${shader.fragmentShader}`;
}

/**
 * An `onBeforeCompile` for a standard material: multiplies its colour by the stone tone at each fragment's place in
 * the world. With `floorM`, the height of the floor the stones stand on, they are also darker where they meet it.
 */
export function addStoneGrain(shader: WebGLProgramParametersWithUniforms, floorM: number | null = null): void {
  addStoneMetres(shader, STONE_TONE);
  const contact = floorM === null ? "" : floorContact(floorM);
  shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n  diffuseColor.rgb *= stoneTone();${contact}`);
}
