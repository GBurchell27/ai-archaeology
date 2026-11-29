import type { WebGLProgramParametersWithUniforms } from "three";
import { profileHalfWidthM, profileHeightM, voidRun, voidsExtent, type InteriorVoid } from "@/lib/walk/pyramidInterior";
import type { StoneShader } from "./InstancedBlocks";

/** A figure as GLSL, finer than the stones' three decimals: a slope is carried a hundred metres. */
const glslNumber = (value: number) => value.toFixed(6);

/** A wall is left out where it lies this far inside another void or nearer, so two faces that share a plane both open. Metres. */
const DOORWAY_TOLERANCE_M = 0.005;
/** The masonry stops this far short of a room's walls, behind them, so that the end of a course never flickers on a wall. Metres. */
const MASONRY_CLEAR_OF_ROOM_M = 0.06;

/**
 * One test: is the point `interiorMetres`, in the pyramid's own frame, inside this void's box? The box is the void's
 * greatest width and height carried along its sloping run, which is a little more than a pointed or stepped room
 * fills, and `beyondM` more on every side. `unless` is a condition that spares the fragment, such as its being part
 * of this very void.
 */
function insideVoid(interiorVoid: InteriorVoid, unless: string | null, beyondM: number): string {
  const { lengthM, heading, riseM } = voidRun(interiorVoid);
  const [east, up, south] = interiorVoid.from.map((part) => glslNumber(part));
  const reach = [lengthM, profileHalfWidthM(interiorVoid.profile), profileHeightM(interiorVoid.profile)].map((sizeM) => glslNumber(sizeM + beyondM));
  return /* glsl */ `
  {
    vec3 fromEnd = interiorMetres - vec3(${east}, ${up}, ${south});
    vec2 heading = vec2(${glslNumber(heading[0])}, ${glslNumber(heading[1])});
    float along = dot(fromEnd.xz, heading);
    float above = fromEnd.y - along * ${glslNumber(riseM / lengthM)};
    if (${unless ? `!(${unless}) && ` : ""}along > ${glslNumber(-beyondM)} && along < ${reach[0]}
      && abs(fromEnd.x * heading.y - fromEnd.z * heading.x) < ${reach[1]} && above > ${glslNumber(-beyondM)} && above < ${reach[2]}) discard;
  }`;
}

function addDoorways(shader: WebGLProgramParametersWithUniforms, voids: readonly InteriorVoid[]): void {
  const tests = voids.map((interiorVoid, number) => insideVoid(interiorVoid, `abs(interiorVoid - ${glslNumber(number)}) < 0.5`, DOORWAY_TOLERANCE_M));
  shader.vertexShader = `attribute float voidNumber;\nvarying float interiorVoid;\nvarying vec3 interiorMetres;\n${shader.vertexShader}`.replace(
    "#include <begin_vertex>",
    "#include <begin_vertex>\n  interiorVoid = voidNumber;\n  interiorMetres = position;",
  );
  shader.fragmentShader = `varying float interiorVoid;\nvarying vec3 interiorMetres;\n${shader.fragmentShader}`.replace(
    "#include <clipping_planes_fragment>",
    `#include <clipping_planes_fragment>\n${tests.join("\n")}`,
  );
}

/**
 * Opens the rooms into one another: no wall of a passage or chamber is drawn where it lies inside another, so a
 * passage that meets a chamber leaves a doorway in its wall, and one that rises out of another leaves a hole in its
 * roof. The mesh must carry each corner's void in a `voidNumber` attribute and be drawn in the pyramid's own frame.
 */
export function interiorDoorwayShader(voids: readonly InteriorVoid[]): StoneShader {
  return { compile: (shader) => addDoorways(shader, voids), cacheKey: `interior-doorways:${voids.map((interiorVoid) => interiorVoid.id).join()}` };
}

/** Where a pyramid stands in the scene: the middle of its base, and how far it is turned. */
export type InteriorFrame = { centre: readonly [eastM: number, baseM: number, southM: number]; yawRad: number };

/** Shader lines for a stone drawn in world metres, and a key that tells them from any other's. */
export type MasonryHollows = { glsl: string; cacheKey: string };

/**
 * Hollows the masonry of a pyramid where its rooms are: a course is one solid block from face to face, and its top
 * would otherwise lie across every room it passes through. The lines read `stoneMetres`, the fragment's place in the
 * world, and belong at the start of the masonry's colour step. Only the strip of the pyramid the rooms lie in is tested.
 */
export function masonryHollows(voids: readonly InteriorVoid[], { centre, yawRad }: InteriorFrame): MasonryHollows {
  const { least, greatest } = voidsExtent(voids);
  const [west, east] = [least[0] - MASONRY_CLEAR_OF_ROOM_M, greatest[0] + MASONRY_CLEAR_OF_ROOM_M].map((reachM) => glslNumber(reachM));
  const glsl = /* glsl */ `
  {
    vec3 fromCentre = stoneMetres - vec3(${centre.map((part) => glslNumber(part)).join(", ")});
    vec3 interiorMetres = vec3(fromCentre.x * ${glslNumber(Math.cos(yawRad))} - fromCentre.z * ${glslNumber(Math.sin(yawRad))}, fromCentre.y, fromCentre.x * ${glslNumber(Math.sin(yawRad))} + fromCentre.z * ${glslNumber(Math.cos(yawRad))});
    if (interiorMetres.x > ${west} && interiorMetres.x < ${east}) {
      ${voids.map((interiorVoid) => insideVoid(interiorVoid, null, MASONRY_CLEAR_OF_ROOM_M)).join("\n")}
    }
  }`;
  return { glsl, cacheKey: `${voids.map((interiorVoid) => interiorVoid.id).join()}@${centre.map((part) => part.toFixed(3)).join()}:${yawRad.toFixed(6)}` };
}
