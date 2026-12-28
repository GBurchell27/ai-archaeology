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
  await page.goto(new URL("/?view=globe&lon=31.13&lat=29.98&alt=1400", ATLAS_URL).href, { waitUntil: "domcontentloaded" });
  const click = async selector => (await page.waitForSelector(selector, { visible: true })).click();
  await click('[data-action="open-wonders"]');
  await click('[data-action="near-me"]:enabled');
  await page.waitForFunction(() => document.body.innerText.includes("Near me covers the Taş Tepeler tour stops in south-east Türkiye."));
  const locate = '[data-role="near-me"] button::-p-text(Use my location)';
  await click(locate);
  await page.waitForFunction(() => document.body.innerText.includes("Location unavailable"));
  await click('[data-role="near-me"] button::-p-text(Harran)');
  await page.waitForSelector("[data-near]");
  await page.waitForFunction(() => {
    const query = new URLSearchParams(location.search);
    const lon = Number(query.get("lon"));
    const lat = Number(query.get("lat"));
    return lon > 37 && lon < 41 && lat > 36 && lat < 39;
  });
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
