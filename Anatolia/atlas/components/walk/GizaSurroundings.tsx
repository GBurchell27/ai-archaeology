"use client";

import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, DoubleSide, type WebGLProgramParametersWithUniforms } from "three";
import { gizaPyramids } from "@/lib/walk/gizaModel";
import type { PlacedSouthernQueen } from "@/lib/walk/gizaSouthernQueens";
import { sphinxSurface } from "@/lib/walk/gizaSphinxSurface";
import { sphinxFloorLevelM, type PlacedSphinx } from "@/lib/walk/gizaSphinx";
import type { PrecinctOutline } from "@/lib/walk/gizaSphinxPrecinct";
import { gizaSurroundings } from "@/lib/walk/gizaSurroundings";
import { heightAt, type GizaTerrain } from "@/lib/walk/gizaTerrain";
import { STONE_COLOUR } from "./EnclosureStones";
import { stripGeometry } from "./GizaGroundOutlines";
import type { StoneShader } from "./InstancedBlocks";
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
 * coarse grain, each fading before it is finer than a pixel. The sizes are rendering choices,
 * [EST]. That the Sphinx's body shows level beds, the harder ones standing proud, is Lehner 1991, chapter 4; their
 * thickness here is not his.
 */
const WEATHERED_ROCK_TONE = /* glsl */ `
  float rockPixelM = length(fwidth(stoneMetres));
  float rockStains = stoneNoise(stoneMetres / 9.0) - 0.5;
  float rockBeds = (stoneNoise(vec3(stoneMetres.xz / 40.0, stoneMetres.y / 0.9)) - 0.5) * shownAt(1.8, rockPixelM);
  diffuseColor.rgb *= 1.0 + 0.38 * rockStains + 0.42 * rockBeds
    + 0.32 * masonryGrain(0.47, rockPixelM) + 0.25 * masonryGrain(0.135, rockPixelM)
    + 0.21 * masonryGrain(0.038, rockPixelM);
`;

const WEATHERED_ROCK: StoneShader = {
  cacheKey: "giza-weathered-rock",
  compile: (shader: WebGLProgramParametersWithUniforms) => {
    addStoneMetres(shader, STONE_FADE);
    shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n${WEATHERED_ROCK_TONE}`);
  },
};
const weatheredRockKey = () => WEATHERED_ROCK.cacheKey;

// [EST] The masonry covering the paws and lower body has illustrative joints only.
// Above it the eroded beds have irregular ledges. The patinated head has a finer grain.
function sphinxStone(shader: WebGLProgramParametersWithUniforms) {
  addStoneMetres(shader, STONE_FADE);
  shader.vertexShader = "varying vec3 statue;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nstatue = position;");
  shader.fragmentShader = "varying vec3 statue;\n" + shader.fragmentShader.replace("#include <color_fragment>", `
    #include <color_fragment>
    float pixel = length(fwidth(statue));
    float pits = masonryGrain(0.13, pixel);
    float flecks = masonryGrain(0.045, pixel);
    float scar = masonryGrain(0.51, pixel);
    float stain = masonryGrain(2.2, pixel);
    float h = statue.y + 0.13 * stain + 0.035 * scar;
    float ledge = stoneNoise(vec3(statue.xz * 0.1, h * 2.8)) - 0.5;
    float softBed = 1.0 - smoothstep(13.0, 15.0, h);
    float band = ledge * softBed * shownAt(0.48, pixel);
    float row = (statue.y + 0.025 * scar + 0.01 * pits) / 0.275;
    float column = (statue.x + statue.z + 0.055 * scar) / 0.56 + stoneHash(vec3(floor(row)));
    float edge = min(abs(fract(row + 0.5) - 0.5) * 0.275, abs(fract(column + 0.5) - 0.5) * 0.56);
    float joint = (1.0 - smoothstep(0.008, 0.025 + pixel, edge)) * shownAt(0.09, pixel);
    float block = stoneHash(vec3(floor(column), floor(row), 3.0)) - 0.5;
    float facing = 1.0 - smoothstep(2.9, 4.1, h + stain + scar);
    float rock = 0.5 * band + 0.39 * scar + 0.28 * stain;
    float blocks = 0.29 + 0.31 * block * shownAt(0.42, pixel) - 0.29 * joint;
    float cloth = smoothstep(14.4, 14.8, h) * smoothstep(2.35, 2.85, abs(statue.z)) * smoothstep(23.6, 24.0, -statue.x);
    float stripe = fract(4.3 * (statue.y + 0.04 * statue.x + 0.013 * scar));
    float groove = (1.0 - smoothstep(0.02, 0.17, abs(stripe - 0.5))) * shownAt(0.15, pixel);
    diffuseColor.rgb *= 1.0 + mix(rock, blocks, facing) + 0.34 * pits + 0.28 * flecks - 0.39 * cloth * groove;
    diffuseColor.rgb *= 0.61 + 0.39 * smoothstep(0.0, 0.62, statue.y);
  `);
}

/** One indexed limestone surface, with vertex shading for undercuts and the patinated head. */
function Sphinx({ sphinx, terrain }: { sphinx: PlacedSphinx; terrain: GizaTerrain }) {
  const geometry = useMemo(() => {
    const { positions, colours, triangles } = sphinxSurface();
    const stone = new BufferGeometry();
    stone.setAttribute("position", new Float32BufferAttribute(positions, 3));
    stone.setAttribute("color", new Float32BufferAttribute(colours, 3));
    stone.setIndex(triangles);
    stone.computeVertexNormals();
    return stone;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const floor = sphinxFloorLevelM(sphinx, (east, south) => heightAt(terrain, east, south));
  return (
    <mesh geometry={geometry} position={[sphinx.pawTips[0], floor, sphinx.pawTips[1]]} castShadow receiveShadow>
      <meshStandardMaterial color="#e6c399" vertexColors roughness={1} onBeforeCompile={sphinxStone} />
    </mesh>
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
 * What the Giza walk shows around the pyramids from Lehner's survey: the Sphinx as a sculpted approximation, the Sphinx Temple, the
 * valley temple of the Second Pyramid and its causeway as flat outlines, and the three small pyramids south of the
 * Third as plain solids. Everything stands or lies on the walk's ground, with an estimated floor beneath the Sphinx.
 */
export function GizaSurroundings({ terrain }: { terrain: GizaTerrain }) {
  const { sphinx, outlines, southernQueens } = useMemo(() => gizaSurroundings(gizaPyramids()), []);
  return (
    <>
      <Sphinx sphinx={sphinx} terrain={terrain} />
      <PrecinctOutlines outlines={outlines} terrain={terrain} />
      {southernQueens.map((queen) => (
        <SouthernQueen key={queen.id} queen={queen} terrain={terrain} />
      ))}
    </>
  );
}
