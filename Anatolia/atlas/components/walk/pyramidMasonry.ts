import { Color, type WebGLProgramParametersWithUniforms } from "three";
import type { StoneShader } from "./InstancedBlocks";
import type { MasonryHollows } from "./pyramidInteriorShader";
import { STONE_FADE, addStoneMetres, floorContact, glslNumber } from "./stoneGrain";
import { addShadedArrises } from "./wornEdges";

/**
 * How the courses of a pyramid's core are shaded so that they read as weathered masonry. Each course is still one
 * box: its division into blocks is drawn, not built. Every figure here is a rendering choice made by eye, [EST], and
 * none is a measurement of any pyramid.
 */
const MASONRY = {
  /** [EST] A drawn block is this many course thicknesses long on average. Course by course and block by block it varies about that. */
  blockLengthInCourses: 1.7,
  /** [EST] The dark line between two drawn blocks, in metres, and how dark it is. */
  jointM: 0.04,
  jointDarkening: 0.59,
  /** [EST] How much the tone differs from block to block, the share of blocks drawn darker as if set back, and by how much. */
  blockToneRange: 0.49,
  setBackShare: 0.16,
  setBackDarkening: 0.2,
  /** [EST] How far each drawn block's face is turned from its neighbours' in the light. */
  blockTilt: 0.34,
  /** [EST] Windblown dust lies on the level top of each step: its colour, and how much of it shows. */
  dustColour: "#d9c9a4",
  dustShare: 0.3,
  /** [EST] Less of the sky reaches the inner corner of a step: how much darker it is there. */
  stepCornerDarkening: 0.41,
  /** [EST] The lowest courses are a little darker, fading out at this height above the foot. */
  footDarkening: 0.29,
  footReachM: 12,
} as const;

/** The mean of the tones `coreCourses` gives its courses (0.9 to 1.04), which a far face takes in place of each. */
const MEAN_COURSE_SHADE = 0.97;

export type CourseMasonry = {
  /** The base colour the courses are drawn in. */
  colour: string;
  /** The height the lowest course stands on. */
  floorM: number;
  /** The slope of the stepped face as a whole, from level, in radians. */
  faceSlopeRad: number;
  /** Nothing of the masonry is drawn inside the pyramid's rooms, where it has any. */
  hollows?: MasonryHollows;
};

/** A display colour as the linear figures a shader multiplies with. */
const glslColour = (colour: string) => `vec3(${new Color(colour).toArray().map(glslNumber).join(", ")})`;

const MASONRY_FUNCTIONS = /* glsl */ `
  varying float courseNumber;
  // The drawn block at a place along a course: its number, and the distance to its nearer joint in metres.
  // Each course starts its blocks somewhere else, and every joint is moved by up to half a block.
  vec2 courseBlock(float alongM, float lengthM, float course) {
    float along = alongM / lengthM + 61.0 * stoneHash(vec3(course, 3.0, 7.0));
    float cell = floor(along);
    float within = along - cell;
    float nearJoint = 0.5 * stoneHash(vec3(cell, course, 1.0));
    float farJoint = 1.0 + 0.5 * stoneHash(vec3(cell + 1.0, course, 1.0));
    return vec2(within < nearJoint ? cell - 1.0 : cell, min(abs(within - nearJoint), farJoint - within) * lengthM);
  }
`;

// Where the fragment is on its course, and which drawn block it is in.
// Reads the block frame that addShadedArrises sets: blockLocalM, blockHalfM and blockViewAxes.
const DRAWN_BLOCK = /* glsl */ `
  float masonryPixelM = length(fwidth(stoneMetres));
  // A whole number again: carried from the vertices it comes back a hair off, and the block pattern would speckle.
  float course = floor(courseNumber + 0.5);
  vec3 inFromSide = blockHalfM - abs(blockLocalM);
  // Which pair of sides is nearer: that is the face this fragment is on, or the edge of the step it lies along.
  bool onEastOrWest = inFromSide.x < inFromSide.z;
  float courseThickM = 2.0 * blockHalfM.y;
  float blockLengthM = ${glslNumber(MASONRY.blockLengthInCourses)} * courseThickM * (0.7 + 0.6 * stoneHash(vec3(course, 13.0, 2.0)));
  vec2 drawnBlock = courseBlock(onEastOrWest ? blockLocalM.z : blockLocalM.x, blockLengthM, course);
  vec3 blockChance = vec3(stoneHash(vec3(drawnBlock.x, course, 5.0)), stoneHash(vec3(drawnBlock.x, course, 11.0)), stoneHash(vec3(drawnBlock.x, course, 17.0)));
  float blocksShown = shownAt(blockLengthM, masonryPixelM);
  // Courses finer than a pixel merge into one sloping face of one tone, or their steps would draw rings on it.
  float coursesMerged = smoothstep(0.25, 0.8, masonryPixelM / courseThickM);
  float onTread = step(blockHalfM.y - 0.002, blockLocalM.y);
`;

// Weathering that belongs to the whole face, whatever the blocks: it is all that is left of the pattern from far off.
const FACE_WEATHERING = /* glsl */ `
  float stains = stoneNoise(stoneMetres / 21.0) - 0.5;
  float mottling = stoneNoise(stoneMetres / 6.0 + 71.0) - 0.5;
  // Runs of courses differ in tone: long level bands.
  float bands = (stoneNoise(stoneMetres * vec3(0.02, 0.22, 0.02) + 9.0) - 0.5) * shownAt(4.5, masonryPixelM);
  // [EST] Keep broken horizontal runs legible after individual blocks merge in the distance.
  float runs = stoneNoise(stoneMetres * vec3(0.15, 0.56, 0.15)) - 0.5;
  float masonryTone = 1.0 + 0.38 * runs * coursesMerged * shownAt(3.2, masonryPixelM) + 0.37 * stains + 0.32 * mottling + 0.39 * bands
    + 0.28 * masonryGrain(2.3, masonryPixelM) + 0.26 * masonryGrain(0.31, masonryPixelM) + 0.2 * masonryGrain(0.045, masonryPixelM);
`;

const blockTone = ({ faceSlopeRad }: CourseMasonry) => /* glsl */ `
  masonryTone *= 1.0 + blocksShown * (${glslNumber(MASONRY.blockToneRange)} * (blockChance.x - 0.5) - ${glslNumber(MASONRY.setBackDarkening)} * step(${glslNumber(1 - MASONRY.setBackShare)}, blockChance.y));
  float jointLine = (1.0 - smoothstep(${glslNumber(MASONRY.jointM / 2)}, ${glslNumber(MASONRY.jointM / 2)} + masonryPixelM, drawnBlock.y)) * min(1.0, ${glslNumber(MASONRY.jointM)} / masonryPixelM);
  masonryTone *= 1.0 - ${glslNumber(MASONRY.jointDarkening)} * jointLine;
  // The inner corner of a step: the foot of each riser, and the back of each tread under the next riser.
  float treadDepthM = courseThickM * ${glslNumber(1 / Math.tan(faceSlopeRad))};
  float intoCorner = mix(1.0 - (blockLocalM.y + blockHalfM.y) / courseThickM, min(inFromSide.x, inFromSide.z) / treadDepthM, onTread);
  masonryTone *= 1.0 - ${glslNumber(MASONRY.stepCornerDarkening)} * (1.0 - coursesMerged) * smoothstep(0.35, 1.0, intoCorner);
`;

const masonryColour = ({ colour, floorM }: CourseMasonry) => /* glsl */ `
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColour(colour)} * ${glslNumber(MEAN_COURSE_SHADE)}, coursesMerged);
  masonryTone *= 1.0 - ${glslNumber(MASONRY.footDarkening)} * (1.0 - smoothstep(0.0, ${glslNumber(MASONRY.footReachM)}, stoneMetres.y - ${glslNumber(floorM)}));
  diffuseColor.rgb *= masonryTone;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColour(MASONRY.dustColour)}, ${glslNumber(MASONRY.dustShare)} * onTread * (1.0 - coursesMerged));
  ${floorContact(floorM)}
`;

const masonryShading = (masonry: CourseMasonry) => `${masonry.hollows?.glsl ?? ""}${DRAWN_BLOCK}${FACE_WEATHERING}${blockTone(masonry)}${masonryColour(masonry)}`;

const masonryNormal = ({ faceSlopeRad }: CourseMasonry) => /* glsl */ `
  // Each drawn block sits a little askew, so a sunlit face is not one flat sheet.
  normal = normalize(normal + blocksShown * ${glslNumber(MASONRY.blockTilt)} * (blockViewAxes * (blockChance - 0.5)));
  vec3 outwards = onEastOrWest ? vec3(sign(blockLocalM.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(blockLocalM.z));
  vec3 wholeFace = blockViewAxes * (outwards * ${glslNumber(Math.sin(faceSlopeRad))} + vec3(0.0, ${glslNumber(Math.cos(faceSlopeRad))}, 0.0));
  normal = normalize(mix(normal, wholeFace, coursesMerged));
`;

function addCourseMasonry(shader: WebGLProgramParametersWithUniforms, masonry: CourseMasonry): void {
  addStoneMetres(shader, `${STONE_FADE}${MASONRY_FUNCTIONS}`);
  shader.vertexShader = `varying float courseNumber;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\n  courseNumber = float(gl_InstanceID);");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <color_fragment>", `#include <color_fragment>\n${masonryShading(masonry)}`)
    .replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>\n${masonryNormal(masonry)}`);
  // Added last and so placed first: it rounds the edges of each course, and gives the block frame read above.
  addShadedArrises(shader);
}

/** Weathered core masonry for the courses of one pyramid, each a plain box in an instanced mesh. */
export function courseMasonryShader(masonry: CourseMasonry): StoneShader {
  const { colour, floorM, faceSlopeRad, hollows } = masonry;
  return { compile: (shader) => addCourseMasonry(shader, masonry), cacheKey: `course-masonry:${colour}:${glslNumber(floorM)}:${glslNumber(faceSlopeRad)}:${hollows?.cacheKey ?? ""}` };
}
