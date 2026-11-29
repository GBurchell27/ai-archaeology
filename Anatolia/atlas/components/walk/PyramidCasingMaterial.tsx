"use client";

import { useMemo } from "react";
import { DoubleSide, FrontSide, type Plane, type WebGLProgramParametersWithUniforms } from "three";
import { STONE_FADE, addStoneMetres, glslNumber } from "./stoneGrain";

/** A lower edge broken off unevenly: nothing is drawn below a line that wanders between the two heights. */
export type RaggedFoot = { lowestM: number; highestM: number };

/**
 * How smooth casing is shaded. Every figure is a rendering choice made by eye, [EST]: the sizes of the stains and of
 * the bites out of a ragged edge are not measurements of any pyramid.
 */
const CASING = {
  /** [EST] A ragged edge is bitten out in pieces this wide, in metres. */
  biteM: 1.6,
  /**
   * [EST] A conjectural casing lets the standing core show through it: more of it close by, where a visitor is
   * looking at the core, and less from far off, where the whole first form is what there is to see.
   */
  seeThrough: { nearShare: 0.42, farShare: 0.74, nearM: 60, farM: 700, moreAtGlance: 0.16 },
  /** In depth-buffer steps. Casing lies under a metre off the core, less than one step at a kilometre: this keeps it in front. */
  depthLead: { conjectural: -6, standing: -12 },
} as const;

const casingTone = (weathering: number, speckle: number) => /* glsl */ `
  float casingPixelM = length(fwidth(stoneMetres));
  float casingStains = stoneNoise(stoneMetres / 13.0) - 0.5;
  // Rain runs down a smooth face and leaves long streaks.
  float casingStreaks = (stoneNoise(stoneMetres * vec3(0.45, 0.05, 0.45) + 31.0) - 0.5) * shownAt(2.2, casingPixelM);
  diffuseColor.rgb *= 1.0 + ${glslNumber(weathering)} * (0.3 * casingStains + 0.24 * casingStreaks + 0.14 * masonryGrain(0.4, casingPixelM))${speckleTerm(speckle)};
`;

/** A speckled stone's own grain. A plain stone gets no term, and so no lookups for it. */
const speckleTerm = (speckle: number) => (speckle > 0 ? ` + ${glslNumber(speckle)} * (masonryGrain(0.6, casingPixelM) + masonryGrain(0.04, casingPixelM))` : "");

const raggedFootDiscard = ({ lowestM, highestM }: RaggedFoot) => /* glsl */ `
  vec3 casingBite = vec3(floor(stoneMetres.xz / ${glslNumber(CASING.biteM)}), 0.0).xzy;
  float bittenOff = 0.6 * stoneNoise(casingBite / 5.0) + 0.4 * stoneHash(casingBite);
  if (stoneMetres.y < mix(${glslNumber(lowestM)}, ${glslNumber(highestM)}, bittenOff)) discard;
`;

const SEE_THROUGH = /* glsl */ `
  float casingFacing = abs(dot(normal, normalize(vViewPosition)));
  float casingAway = smoothstep(${glslNumber(CASING.seeThrough.nearM)}, ${glslNumber(CASING.seeThrough.farM)}, length(vViewPosition));
  diffuseColor.a *= mix(${glslNumber(CASING.seeThrough.nearShare)}, ${glslNumber(CASING.seeThrough.farShare)}, casingAway) + ${glslNumber(CASING.seeThrough.moreAtGlance)} * (1.0 - casingFacing);
`;

type PyramidCasingMaterialProps = {
  colour: string;
  /** How strongly the stains and streaks show: 1 for casing that has stood in the weather, less for it as first built. */
  weathering: number;
  /** A speckled stone, granite: how strong its grain is. */
  speckle?: number;
  raggedFoot?: RaggedFoot;
  /** A conjecture, drawn see-through over what stands. */
  conjectural?: boolean;
  /** Planes beyond which the casing is not drawn, for a pyramid shown cut open. */
  clippingPlanes?: Plane[] | null;
};

function addCasingStone(shader: WebGLProgramParametersWithUniforms, { weathering, speckle = 0, raggedFoot, conjectural = false }: Omit<PyramidCasingMaterialProps, "clippingPlanes">): void {
  addStoneMetres(shader, STONE_FADE);
  const tone = `${raggedFoot ? raggedFootDiscard(raggedFoot) : ""}${casingTone(weathering, speckle)}`;
  shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n${tone}`);
  if (conjectural) shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>\n${SEE_THROUGH}`);
}

/** Smooth casing stone for a plain mesh: stained and streaked in world metres, with a broken lower edge or see-through on request. */
export function PyramidCasingMaterial(props: PyramidCasingMaterialProps) {
  const { colour, weathering, speckle = 0, raggedFoot, conjectural = false, clippingPlanes } = props;
  const [compile, cacheKey] = useMemo(() => {
    const stone = { colour, weathering, speckle, raggedFoot, conjectural };
    const key = `pyramid-casing:${JSON.stringify(stone)}`;
    return [(shader: WebGLProgramParametersWithUniforms) => addCasingStone(shader, stone), () => key] as const;
  }, [colour, weathering, speckle, raggedFoot, conjectural]);
  return (
    <meshStandardMaterial
      color={colour}
      roughness={conjectural ? 0.6 : 1}
      metalness={0}
      flatShading
      // A broken edge shows the back of the casing behind it.
      side={raggedFoot ? DoubleSide : FrontSide}
      transparent={conjectural}
      depthWrite={!conjectural}
      polygonOffset
      polygonOffsetFactor={-1}
      polygonOffsetUnits={conjectural ? CASING.depthLead.conjectural : CASING.depthLead.standing}
      onBeforeCompile={compile}
      customProgramCacheKey={cacheKey}
      {...(clippingPlanes ? { clippingPlanes } : {})}
    />
  );
}
