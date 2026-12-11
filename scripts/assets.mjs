// Generates public/hand-still.webp, public/og.png, public/apple-touch-icon.png from the running dev site.
// node scripts/assets.mjs http://localhost:3123/
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const url = process.argv[2] || "http://localhost:3123/";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

// 1. still of the hand, from the live canvas (transparent background)
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
await p.goto(url + (url.includes("?") ? "&" : "?") + "hand", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 3000));
const data = await p.evaluate(() => {
  const c = document.querySelector(".hand-canvas");
  window.__hand.snapshot();
  return c.toDataURL("image/webp", 0.92);
});
fs.writeFileSync("public/hand-still.webp", Buffer.from(data.split(",")[1], "base64"));
const png = await p.evaluate(() => {
  window.__hand.snapshot();
  return document.querySelector(".hand-canvas").toDataURL("image/png");
});
const handPng = png;

// 2. Open Graph card
const og = await b.newPage();
await og.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await og.setContent(`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,700&family=IBM+Plex+Mono:wght@500&family=Caveat:wght@600&family=Newsreader:ital,opsz@1,6..72&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#EEEAE0;font-family:Archivo;position:relative;overflow:hidden;
background-image:linear-gradient(rgba(21,23,28,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(21,23,28,.05) 1px,transparent 1px);background-size:24px 24px}
.sheet{position:absolute;inset:14px;border:2px solid #15171C}.sheet:before{content:"";position:absolute;inset:12px;border:1px solid rgba(21,23,28,.5)}
.mono{font-family:'IBM Plex Mono';font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#5c5951}
.txt{position:absolute;left:72px;top:78px;width:640px}
h1{font-stretch:68%;font-weight:700;font-size:118px;line-height:.86;letter-spacing:-.02em;text-transform:uppercase;margin:26px 0 0;color:#15171C}
em{font-family:Newsreader;font-style:italic;font-weight:400;text-transform:none;color:#C8381F;font-size:1.05em}
.sub{margin-top:30px;font-family:'IBM Plex Mono';font-size:18px;line-height:1.6;color:#2b2e35}
.hand{position:absolute;right:30px;top:20px;height:600px}
.note{position:absolute;right:70px;bottom:62px;font-family:Caveat;font-size:30px;color:#a92d17;transform:rotate(-4deg)}
.tick{display:inline-block;width:30px;height:2px;background:#C8381F;vertical-align:middle;margin-right:10px}
</style></head><body><div class="sheet"></div>
<div class="txt"><div class="mono"><span class="tick"></span>Field notes · Bengaluru</div>
<h1>Utkarsh<br>Shukla <em>builds.</em></h1>
<div class="sub">Founder of Dots · Forward-deployed engineer<br>Robots, prosthetics, art &amp; the mind</div></div>
<img class="hand" src="${handPng}"><div class="note">press &amp; hold — it grips.</div></body></html>`, { waitUntil: "networkidle0" });
await og.evaluate(() => document.fonts.ready);
await og.screenshot({ path: "public/og.png" });

// 3. apple touch icon
const ic = await b.newPage();
await ic.setViewport({ width: 180, height: 180 });
await ic.setContent(`<body style="margin:0">${fs.readFileSync("public/favicon.svg", "utf8").replace("<svg ", '<svg width="180" height="180" ').replace('rx="7"', 'rx="0"')}</body>`);
await ic.screenshot({ path: "public/apple-touch-icon.png" });
await b.close();
console.log("assets written");
