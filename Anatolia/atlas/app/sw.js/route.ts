import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { TAS_TEPELER_TOUR } from "@/lib/world/guidedTours";
import { detailBucket } from "@/lib/world/catalogueTypes";

export const dynamic = "force-static";

/** Include lazy view chunks too. The globe itself loads after hydration. */
async function shellAssets() {
  const dist = process.env.ATLAS_DIST_DIR || ".next";
  const files = await readdir(join(process.cwd(), dist, "static"), { recursive: true });
  return files.map(file => file.replaceAll("\\", "/"))
    .filter(file => /\.(css|js|woff2)$/.test(file))
    .filter(file => !file.includes("/app/") || /^chunks\/app\/(page|layout)-/.test(file))
    .map(file => "/_next/static/" + file);
}

/** Generated once per production build. Changing the worker triggers a fresh install. */
export async function GET() {
  const worker = await readFile(join(process.cwd(), "app/sw.js/worker.js"), "utf8");
  const details = TAS_TEPELER_TOUR.stops.map(stop => "/world/detail/" + detailBucket(stop.siteId) + ".json");
  const paths = [
    "/", "/manifest.webmanifest", "/atlas-192.png", "/atlas-512.png",
    "/world/index.json", "/world/core.json", "/world/featured.json",
    ...new Set(details), ...await shellAssets(),
  ];
  const config = JSON.stringify({ version: randomUUID(), paths });
  return new Response(`const atlas = ${config};\n${worker}`, {
    headers: { "Content-Type": "application/javascript", "Cache-Control": "no-cache" },
  });
}
