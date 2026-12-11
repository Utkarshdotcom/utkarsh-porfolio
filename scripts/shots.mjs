// Screenshot the site at several widths: node scripts/shots.mjs [url] [outdir]
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const url = process.argv[2] || "http://localhost:3123/";
const out = process.argv[3] || "shots";
const only = process.argv[4]; // optional width filter
fs.mkdirSync(out, { recursive: true });
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sizes = [
  [1440, 900, 1, false],
  [1024, 768, 1, false],
  [768, 1024, 1, true],
  [390, 844, 2, true],
].filter((s) => !only || String(s[0]) === only);

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
});
for (const [w, h, dpr, mobile] of sizes) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
  await page.goto(url + (url.includes("?") ? "&" : "?") + "hand", { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: `${out}/hero-${w}.png` });
  // walk the page in viewport-sized steps
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = h; y < H; y += Math.round(h * 0.95)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: `${out}/s${w}-${String(++i).padStart(2, "0")}.png` });
  }
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".table-scroll"))
      .slice(0, 6)
      .map((e) => `${e.tagName}.${e.className}`)
  );
  console.log(w, "height", H, "steps", i, overflow.length ? "OVERFLOW " + overflow.join(", ") : "no overflow");
  await page.close();
}
await browser.close();
