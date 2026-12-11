import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => {
  window.__lcp = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lcp.push([Math.round(e.startTime), e.element?.tagName + "." + e.element?.className, e.size]))).observe({ type: "largest-contentful-paint", buffered: true });
});
await p.goto(process.argv[2] || "http://localhost:4173/", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1500));
console.log(JSON.stringify(await p.evaluate(() => [window.__lcp, document.querySelector(".hand-still").getBoundingClientRect().top, document.querySelector(".hero-copy").getBoundingClientRect().height, innerHeight])));
await b.close();
