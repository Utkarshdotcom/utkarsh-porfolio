// node scripts/one.mjs url w h dpr mobile scrollY out [js]
import puppeteer from "puppeteer-core";
const [url, w, h, dpr, mobile, y, out, js] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"] });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: +dpr, isMobile: mobile === "1", hasTouch: mobile === "1" });
await p.goto(url + (url.includes("?") ? "&" : "?") + "hand", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 2500));
await p.evaluate((y) => scrollTo(0, y), +y);
if (js) console.log(await p.evaluate(js));
await new Promise((r) => setTimeout(r, 600));
await p.screenshot({ path: out });
await b.close();
