// Generates public/hand-still.webp, public/og.png, public/apple-touch-icon.png from the running dev site.
// node scripts/assets.mjs http://localhost:3000/
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const url = process.argv[2] || "http://localhost:3000/";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

// 1. still of the hand, from the live canvas (transparent background)
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
await p.goto(url + (url.includes("?") ? "&" : "?") + "hand", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 3000));
// the still matches the 3D hand's first frame (scroll at the top: mostly drawn)
await p.evaluate(() => window.__hand.setProgress(0));
await new Promise((r) => setTimeout(r, 800));
const data = await p.evaluate(() => {
  const c = document.querySelector(".hand-canvas");
  window.__hand.snapshot();
  return c.toDataURL("image/webp", 0.86);
});
fs.writeFileSync("public/hand-still.webp", Buffer.from(data.split(",")[1], "base64"));
// the share card shows it half built
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
await p.evaluate(() => window.__hand.setProgress(0.3));
await new Promise((r) => setTimeout(r, 1200));
const png = await p.evaluate(() => {
  window.__hand.snapshot();
  return document.querySelector(".hand-canvas").toDataURL("image/png");
});
const handPng = png;

// 2. Open Graph card
const og = await b.newPage();
await og.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await og.setContent(`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&family=IBM+Plex+Mono:wght@500&family=Caveat:wght@600&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#EEEAE0;color:#15171C;font-family:Archivo;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(21,23,28,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(21,23,28,.045) 1px,transparent 1px);background-size:24px 24px}
.dots{position:absolute;inset:0;background:radial-gradient(circle,rgba(21,23,28,.2) 1.2px,transparent 1.8px) 0 0/8px 8px;-webkit-mask-image:radial-gradient(ellipse 50% 60% at 0% 100%,#000,transparent 70%)}
svg.orb{position:absolute;left:870px;top:330px;width:1000px;height:1000px;transform:translate(-50%,-50%);overflow:visible}
svg.orb circle{fill:none;stroke:rgba(21,23,28,.16);stroke-width:1}svg.orb line{stroke:rgba(21,23,28,.1)}
.hud{position:absolute;left:64px;right:64px;top:40px;display:flex;justify-content:space-between;font-family:'IBM Plex Mono';font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:#5C5951;padding-bottom:14px;border-bottom:1px solid rgba(21,23,28,.16)}
.txt{position:absolute;left:64px;bottom:70px;width:620px}
h1{font-stretch:72%;font-weight:700;font-size:132px;line-height:.86;letter-spacing:-.04em;margin:0;color:#15171C}
em{font-style:normal;color:#C8381F}
.sub{margin-top:26px;font-size:24px;line-height:1.4;color:#2B2E35;font-weight:400}
.hand{position:absolute;right:40px;top:60px;height:560px}
.note{position:absolute;right:64px;bottom:44px;font-family:Caveat;font-size:30px;color:#A92D17;transform:rotate(-4deg)}
.dot{position:absolute;left:740px;top:470px;width:14px;height:14px;border-radius:50%;background:#C8381F}
</style></head><body><div class="grid"></div><div class="dots"></div>
<svg class="orb" viewBox="-500 -500 1000 1000"><circle r="110"/><circle r="200"/><circle r="290"/><circle r="380"/><circle r="470"/><line x1="-500" x2="500" y1="0" y2="0"/><line y1="-500" y2="500" x1="0" x2="0"/></svg>
<div class="hud"><span>Plate 00 — The builder’s hand</span><span>Bengaluru · 2026</span></div>
<div class="txt"><h1>Utkarsh<br>Shukla <em>builds.</em></h1>
<div class="sub">Founder of Dots. Forward-deployed engineer.<br>Robots, prosthetics, art and the mind.</div></div>
<div class="dot"></div><img class="hand" src="${handPng}"><div class="note">+ drawn, then built</div></body></html>`, { waitUntil: "networkidle0" });
await og.evaluate(() => document.fonts.ready);
await og.screenshot({ path: "public/og.png" });

// 3. apple touch icon
const ic = await b.newPage();
await ic.setViewport({ width: 180, height: 180 });
await ic.setContent(`<body style="margin:0">${fs.readFileSync("public/favicon.svg", "utf8").replace("<svg ", '<svg width="180" height="180" ').replace('rx="7"', 'rx="0"')}</body>`);
await ic.screenshot({ path: "public/apple-touch-icon.png" });
await b.close();
console.log("assets written");
