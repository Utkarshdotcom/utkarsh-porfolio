// Contact sheet: node scripts/sheet.mjs out.png cols width img1 img2 ...
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
const [out, cols, width, ...imgs] = process.argv.slice(2);
const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">${imgs
  .map((p) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${fs.readFileSync(p).toString("base64")}"><b style="position:absolute;top:4px;left:4px;background:#000;color:#fff;font:14px monospace;padding:2px 6px">${path.basename(p)}</b></div>`)
  .join("")}</body>`;
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const p = await b.newPage();
await p.setViewport({ width: Number(width), height: 600 });
await p.setContent(html, { waitUntil: "load" });
await p.screenshot({ path: out, fullPage: true });
await b.close();
