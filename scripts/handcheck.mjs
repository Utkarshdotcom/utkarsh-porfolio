// node scripts/handcheck.mjs [url] — time-to-live of the 3D hand, finger hover, idle motion
import puppeteer from "puppeteer-core";
const url = process.argv[2] || "http://localhost:3000/";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 3500)); // let the idle prefetch happen
const t0 = Date.now();
await p.mouse.move(300, 300);
await p.waitForSelector(".hero[data-live]", { timeout: 20000 });
console.log("live after first move:", Date.now() - t0, "ms");
// hover the index fingertip on the canvas
const pt = await p.evaluate(() => {
  const A = window.__hand.anchors();
  const r = document.querySelector(".hand-canvas").getBoundingClientRect();
  // a third of the way from the fingertip toward the palm: on the finger itself
  return { x: r.left + A.index.x + (A.palm.x - A.index.x) * 0.22, y: r.top + A.index.y + (A.palm.y - A.index.y) * 0.22 };
});
await p.mouse.move(pt.x, pt.y, { steps: 4 });
await new Promise((r) => setTimeout(r, 400));
console.log("hovering index → pointing:", await p.evaluate(() => document.querySelector(".hero").dataset.pointing ?? "none"));
// callout hover
await p.mouse.move(5, 880);
await new Promise((r) => setTimeout(r, 800));
const box = await (await p.$(".callout--ring a")).boundingBox();
await p.mouse.move(box.x + 10, box.y + 10);
await new Promise((r) => setTimeout(r, 500));
console.log("hovering ring label → pointing:", await p.evaluate(() => document.querySelector(".hero").dataset.pointing ?? "none"), "grip%", await p.evaluate(() => Math.round(window.__hand.grip() * 100)));
// idle: leave the hand alone and sample finger curl over time
await p.mouse.move(5, 880);
const samples = [];
for (let i = 0; i < 16; i++) {
  await new Promise((r) => setTimeout(r, 500));
  samples.push(await p.evaluate(() => Math.round(window.__hand.grip() * 100)));
}
console.log("idle grip% over 8s:", samples.join(" "));
await b.close();
