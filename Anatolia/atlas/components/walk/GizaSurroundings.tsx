"use client";

import { useMemo } from "react";
import { DoubleSide, type WebGLProgramParametersWithUniforms } from "three";
import { gizaPyramids } from "@/lib/walk/gizaModel";
import type { PlacedSouthernQueen } from "@/lib/walk/gizaSouthernQueens";
import { sphinxBlocks, sphinxFloorLevelM, type PlacedSphinx } from "@/lib/walk/gizaSphinx";
import type { PrecinctOutline } from "@/lib/walk/gizaSphinxPrecinct";
import { gizaSurroundings } from "@/lib/walk/gizaSurroundings";
import { heightAt, type GizaTerrain } from "@/lib/walk/gizaTerrain";
import { STONE_COLOUR } from "./EnclosureStones";
import { stripGeometry } from "./GizaGroundOutlines";
import { InstancedBlocks, type StoneShader } from "./InstancedBlocks";
import { STONE_FADE, addStoneMetres } from "./stoneGrain";

/**
 * How each kind of flat shape is drawn. Every figure is a rendering choice made by eye, [EST]: a grey-brown darker
 * than the sand, so that a footprint reads on bright ground, and neither is the colour of anything.
 */
const OUTLINE_LOOK: Record<PrecinctOutline["kind"], { colour: string; opacity: number }> = {
  temple: { colour: "#6e6252", opacity: 0.6 },
  causeway: { colour: "#857a68", opacity: 0.55 },
};

/**
 * Weathered rock and ruined masonry seen from the air: broad stains, level beds of harder and softer stone, and a
 * coarse grain, each fading before it is finer than a pixel. Three noise lookups. The sizes are rendering choices,
 * [EST]. That the Sphinx's body shows level beds, the harder ones standing proud, is Lehner 1991, chapter 4; their
 * thickness here is not his.
 */
const WEATHERED_ROCK_TONE = /* glsl */ `
  float rockPixelM = length(fwidth(stoneMetres));
  float rockStains = stoneNoise(stoneMetres / 9.0) - 0.5;
  float rockBeds = (stoneNoise(vec3(stoneMetres.xz / 40.0, stoneMetres.y / 0.9)) - 0.5) * shownAt(1.8, rockPixelM);
  diffuseColor.rgb *= 1.0 + 0.22 * rockStains + 0.2 * rockBeds + 0.12 * masonryGrain(0.5, rockPixelM);
`;

const WEATHERED_ROCK: StoneShader = {
  cacheKey: "giza-weathered-rock",
  compile: (shader: WebGLProgramParametersWithUniforms) => {
    addStoneMetres(shader, STONE_FADE);
    shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n${WEATHERED_ROCK_TONE}`);
  },
};
const weatheredRockKey = () => WEATHERED_ROCK.cacheKey;

/** The Sphinx as ten plain boxes in one instanced mesh, standing on the lowest ground under it. No face is drawn. */
function SphinxMassing({ sphinx, terrain }: { sphinx: PlacedSphinx; terrain: GizaTerrain }) {
  const blocks = useMemo(() => sphinxBlocks(sphinx, sphinxFloorLevelM(sphinx, (east, south) => heightAt(terrain, east, south))), [sphinx, terrain]);
  return (
    <InstancedBlocks blocks={blocks} colour={STONE_COLOUR.rock} grained stoneShader={WEATHERED_ROCK}>
      <boxGeometry />
    </InstancedBlocks>
  );
}

/** The two temples and the causeway as flat shapes on the ground, built as the trenches are. They cast no shadow and stop nobody. */
function PrecinctOutlines({ outlines, terrain }: { outlines: readonly PrecinctOutline[]; terrain: GizaTerrain }) {
  const shapes = useMemo(() => outlines.map(({ strip, kind }) => ({ id: strip.id, kind, geometry: stripGeometry(strip, terrain) })), [outlines, terrain]);
  return (
    <>
      {shapes.map(({ id, kind, geometry }) => (
        <mesh key={id} geometry={geometry}>
          {/* Unlit, and ahead of the ground in depth, like the trenches. */}
          <meshBasicMaterial color={OUTLINE_LOOK[kind].colour} transparent opacity={OUTLINE_LOOK[kind].opacity} depthWrite={false} side={DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-8} />
        </mesh>
      ))}
    </>
  );
}

/** One small pyramid as its stages, each a four-sided solid standing on the ground at the pyramid's middle. */
function SouthernQueen({ queen, terrain }: { queen: PlacedSouthernQueen; terrain: GizaTerrain }) {
  const [east, south] = queen.centre;
  const groundM = heightAt(terrain, east, south);
  return (
    <>
      {queen.stages.map(({ bottomM, topM, bottomSideM, topSideM }, stage) => (
        // A four-sided cylinder is a diamond in plan: its corners lie half a diagonal out, an eighth of a turn from the sides.
        <mesh key={stage} position={[east, groundM + (bottomM + topM) / 2, south]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[topSideM / Math.SQRT2, bottomSideM / Math.SQRT2, topM - bottomM, 4, 1]} />
          <meshStandardMaterial color={STONE_COLOUR.stone} roughness={1} metalness={0} flatShading onBeforeCompile={WEATHERED_ROCK.compile} customProgramCacheKey={weatheredRockKey} />
        </mesh>
      ))}
    </>
  );
}

/**
 * What the Giza walk shows around the pyramids from Lehner's survey: the Sphinx as a massing, the Sphinx Temple, the
 * valley temple of the Second Pyramid and its causeway as flat outlines, and the three small pyramids south of the
 * Third as plain solids. Everything stands or lies on the walk's ground, which does not show the Sphinx's hollow.
 */
export function GizaSurroundings({ terrain }: { terrain: GizaTerrain }) {
  const { sphinx, outlines, southernQueens } = useMemo(() => gizaSurroundings(gizaPyramids()), []);
  return (
    <>
      <SphinxMassing sphinx={sphinx} terrain={terrain} />
      <PrecinctOutlines outlines={outlines} terrain={terrain} />
      {southernQueens.map((queen) => (
        <SouthernQueen key={queen.id} queen={queen} terrain={terrain} />
      ))}
    </>
  );
}
