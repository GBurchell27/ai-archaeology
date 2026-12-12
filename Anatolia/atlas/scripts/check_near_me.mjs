import assert from "node:assert/strict";
import { ATLAS_URL, launchBrowser } from "./atlasBrowser.mjs";

const browser = await launchBrowser({ width: 390, height: 844 });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  page.setDefaultTimeout(90000);
  const leaks = [];
  page.on("request", request => {
    if (/37\.16123|38\.79123/.test(request.url() + request.postData())) leaks.push(request.resourceType());
  });
  await page.evaluateOnNewDocument(() => {
    let calls = 0;
    navigator.geolocation.getCurrentPosition = (success, denied) => {
      if (++calls === 1) return denied({ code: 1 });
      success({ coords: { latitude: 37.16123, longitude: 38.79123 } });
    };
  });
  await page.goto(new URL("/", ATLAS_URL).href, { waitUntil: "domcontentloaded" });
  const click = async selector => (await page.waitForSelector(selector, { visible: true })).click();
  await click('[data-action="open-wonders"]');
  await click('[data-action="near-me"]:enabled');
  const locate = '[data-role="near-me"] button::-p-text(Use my location)';
  await click(locate);
  await page.waitForFunction(() => document.body.innerText.includes("Location unavailable"));
  await click('[data-role="near-me"] button::-p-text(Harran)');
  await page.waitForSelector("[data-near]");
  await click(locate);
  await page.waitForFunction(() => document.querySelector("[data-near]")?.dataset.near === "Q1117607");
  assert.ok(await page.$eval('[data-role="near-me"]', el => el.clientHeight < innerHeight * 0.8));
  if (process.env.NEAR_PREVIEW) await page.screenshot({ path: process.env.NEAR_PREVIEW });
  await click('[data-near="Q214944"] button:last-of-type');
  await page.waitForFunction(() => location.search.includes("stop=Q214944"));
  assert.deepEqual(leaks, []);
  console.log("Near me passed");
} finally {
  await browser.close();
}
