import puppeteer from "puppeteer-core";
const url = process.argv[2] || "http://localhost:4173/";
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"] });
const p = await b.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: "networkidle0" });
await p.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 1. first pointer move loads the 3D hand
await p.mouse.move(200, 400);
await wait(2500);
console.log("live after move:", await p.evaluate(() => document.querySelector(".hero").hasAttribute("data-live")));
await p.mouse.move(1430, 60); await wait(900);
await p.screenshot({ path: "shots/i-right.png" });
await p.mouse.move(10, 890); await wait(900);
await p.screenshot({ path: "shots/i-left.png" });
// grip
await p.mouse.move(1000, 500); await p.mouse.down(); await wait(700);
console.log("gripping:", await p.evaluate(() => document.querySelector(".hero").hasAttribute("data-gripping")));
await p.screenshot({ path: "shots/i-grip.png" });
await p.mouse.up(); await wait(300);
// point via callout hover
const box = await (await p.$(".callout--index a")).boundingBox();
await p.mouse.move(box.x + 10, box.y + 10); await wait(800);
await p.screenshot({ path: "shots/i-point.png" });
// 2. triage: answer all six with the first lane
await p.evaluate(() => document.getElementById("fde").scrollIntoView());
for (let i = 0; i < 6; i++) {
  if (!(await p.$(".lane"))) break;
  await p.click(i % 2 ? ".lane:nth-child(2)" : ".lane");
  await wait(150);
  await p.click(".triage-feedback .btn");
  await wait(150);
}
console.log("triage end:", await p.evaluate(() => document.querySelector(".triage-end")?.innerText.replace(/\n/g, " | ")));
// 3. flex: hold for 1.4s
await p.evaluate(() => document.getElementById("prosthetics").scrollIntoView());
await wait(400);
const fb = await (await p.$(".flex-btn")).boundingBox();
await p.mouse.move(fb.x + 20, fb.y + 20);
await p.mouse.down(); await wait(1400);
console.log("flex closed while held:", await p.evaluate(() => document.querySelector(".flex-toy").hasAttribute("data-closed")));
await p.screenshot({ path: "shots/i-flex.png" });
await p.mouse.up(); await wait(1500);
console.log("flex after release:", await p.evaluate(() => document.querySelector(".flex-toy").hasAttribute("data-closed")), await p.evaluate(() => document.querySelector(".flex-count").innerText));
// 4. keyboard: Tab order starts with the skip link
await p.evaluate(() => scrollTo(0, 0));
await p.keyboard.press("Tab");
console.log("first tab:", await p.evaluate(() => document.activeElement.className + " " + document.activeElement.textContent.trim()));
// 5. sheet counter mid-page
await p.evaluate(() => document.getElementById("glasses").scrollIntoView());
await wait(500);
console.log("sheet:", await p.evaluate(() => document.querySelector(".sheet-counter").innerText.replace(/\n/g, " ")));
await p.screenshot({ path: "shots/i-glasses.png" });
console.log("errors:", errors.length ? errors : "none");
await b.close();
