import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
await p.goto("http://localhost:4173/");
console.log(await p.evaluate(() => { const d = document.createElement("div"); document.body.append(d); const r = {}; for (const u of ["100vh", "100svh", "100dvh", "100lvh"]) { d.style.height = u; r[u] = d.offsetHeight; } r.inner = innerHeight; r.img = document.querySelector(".hero-visual").getBoundingClientRect().top; r.iw = innerWidth; r.sw = document.documentElement.scrollWidth; r.wide = [...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > 413).slice(0, 8).map(e => e.tagName + "." + (e.className.baseVal ?? e.className) + ":" + Math.round(e.getBoundingClientRect().right)); return JSON.stringify(r); }));
await b.close();
