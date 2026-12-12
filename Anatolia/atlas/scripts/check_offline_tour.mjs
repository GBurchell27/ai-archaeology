// Run after a production build, with the same ATLAS_DIST_DIR. Stop the server to prove offline use.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { launchBrowser } from "./atlasBrowser.mjs";
import { TAS_TEPELER_TOUR } from "../lib/world/guidedTours.ts";

const origin = "http://127.0.0.1:43129";

async function startServer() {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "43129"],
    { windowsHide: true, stdio: ["ignore", "pipe", "inherit"] });
  for await (const chunk of child.stdout) {
    if (chunk.toString().includes("Ready in")) return child;
  }
  throw new Error("Production server failed to start");
}

async function prepare(page) {
  await page.goto(origin + "/atlas-192.png");
  await page.evaluate(async () => {
    await caches.open("monuments-tour-previous");
    await caches.open("unrelated");
  });
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 60000 });
  const session = await page.createCDPSession();
  const { installabilityErrors } = await session.send("Page.getInstallabilityErrors");
  assert.deepEqual(installabilityErrors, []);
  const paths = await page.evaluate(async () => {
    const all = await caches.keys();
    if (!all.includes("unrelated") || all.includes("monuments-tour-previous")) throw Error("Incorrect cache cleanup");
    const keys = all.filter(key => key.startsWith("monuments-tour-"));
    if (keys.length !== 1) throw Error("Expected one tour version");
    return (await (await caches.open(keys[0])).keys()).map(request => request.url);
  });
  assert.ok(paths.some(url => url.endsWith("/world/core.json")));
  for (const url of paths) {
    assert.equal(new URL(url).origin, origin);
    assert.match(new URL(url).pathname, /^\/(?:_next\/static\/.+|world\/(?:index|core|featured|detail\/\d\d)\.json|atlas-\d+\.png|manifest\.webmanifest)?$/);
  }
  console.log("Installable,", paths.length, "public assets");
}

async function reopen(page) {
  await page.setCacheEnabled(false);
  await page.setOfflineMode(true);
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  const click = async action => (await page.waitForSelector(`[data-action="${action}"]`, { visible: true })).click();
  await click("open-wonders");
  await page.waitForSelector('[data-action="start-tour"]');
  await click("start-tas-tepeler-tour");
  for (const [index, stop] of TAS_TEPELER_TOUR.stops.entries()) {
    if (index) await click("tour-next");
    await page.waitForSelector(`[data-stop="${stop.siteId}"]`);
    await page.waitForFunction(() => document.body.innerText.includes("Open the source record"));
    if (!index) {
      await page.waitForSelector('[data-role="site-news"]');
      if (process.env.TOUR_PREVIEW) await page.screenshot({ path: process.env.TOUR_PREVIEW });
    }
  }
  console.log("Offline tour passed");
}

const browser = await launchBrowser({ width: 430, height: 900 });
try {
  const server = await startServer();
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 900 });
  try {
    await prepare(page);
  } finally {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
  await reopen(page);
  assert.deepEqual(await page.evaluate(async () => {
    const urls = (await Promise.all((await caches.keys()).map(async key => (await caches.open(key)).keys()))).flat();
    return urls.filter(request => /\/(api|splats|terrain)\//.test(request.url)).map(request => request.url);
  }), []);
} finally {
  await browser.close();
}
