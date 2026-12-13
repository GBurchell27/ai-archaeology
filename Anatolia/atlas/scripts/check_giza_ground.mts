/**
 * How the Giza ground is drawn: where it pales into the haze, and how far the grain near the eye reaches.
 * Run from Anatolia/atlas: node --experimental-strip-types scripts/check_giza_ground.mts
 */

import { readFileSync } from "node:fs";
import { register } from "node:module";

register(`data:text/javascript,${encodeURIComponent(`
  export function resolve(specifier, context, next) {
    const bare = specifier.startsWith(".") && !specifier.slice(specifier.lastIndexOf("/")).includes(".");
    return next(bare ? specifier + ".ts" : specifier, context);
  }
`)}`);

const { gravelTone, GRAVEL_SIDE } = await import("../lib/walk/gizaGravel.ts");
const { GROUND_GRAIN_REACH, groundEdgeHaze } = await import("../lib/walk/gizaGroundLook.ts");
const { readGizaTerrainRecord } = await import("../lib/walk/gizaTerrain.ts");
const { GIZA_MODEL } = await import("../lib/walk/gizaModel.ts");
const { walkScaleOf } = await import("../lib/walk/walkScale.ts");

let failed = 0;

function check(label: string, condition: boolean): void {
  if (condition) return;
  failed += 1;
  console.error("FAIL", label);
}

const gravel = gravelTone();
check("the seamless gravel fills one square and has highlights and shadows", gravel.length === GRAVEL_SIDE ** 2 && gravel.some(v => v < 60) && gravel.some(v => v > 200));
check("the same ground appears on every visit", Buffer.from(gravel).equals(Buffer.from(gravelTone())));

// A small window with round numbers: 40 by 60 cells of 10 m, its north-west corner at (-100, 50).
const sample = groundEdgeHaze({ width: 40, height: 60, cellM: 10, westM: -100, northM: 50 });
check("the haze ring is centred on the middle of the window", sample.centre[0] === 100 && sample.centre[1] === 350);
check("the ground is all haze one cell short of the nearest side", sample.toM === 190);
check("the ground starts to pale before that", sample.fromM > 0 && sample.fromM < sample.toM);

// The committed window.
const record = readGizaTerrainRecord(JSON.parse(readFileSync(new URL("../public/walk/giza/terrain.json", import.meta.url), "utf8")));
const edge = groundEdgeHaze(record);
const fromMiddle = (east: number, south: number) => Math.hypot(east - edge.centre[0], south - edge.centre[1]);
const eastSideM = record.westM + record.width * record.cellM;
const southSideM = record.northM + record.height * record.cellM;
const sides = [fromMiddle(record.westM, edge.centre[1]), fromMiddle(eastSideM, edge.centre[1]), fromMiddle(edge.centre[0], record.northM), fromMiddle(edge.centre[0], southSideM)];
check("every side of the Giza window is all haze", sides.every((sideM) => sideM >= edge.toM + record.cellM - 1e-6));
// The walker starts at the origin and may go `walkRadiusM` from it.
check("no ground a walker can stand on has begun to pale", fromMiddle(0, 0) + GIZA_MODEL.walkRadiusM < edge.fromM);

const highestGroundM = record.maxM - record.datumM;
check("the grain fades between two distances", GROUND_GRAIN_REACH.fullToM > 0 && GROUND_GRAIN_REACH.fullToM < GROUND_GRAIN_REACH.goneByM);
check("fine sand fades below the fly ceiling", GROUND_GRAIN_REACH.goneByM < walkScaleOf(GIZA_MODEL).highestCeilingM - highestGroundM);

console.log(JSON.stringify({ ok: failed === 0, failed }));
process.exit(failed === 0 ? 0 : 1);
