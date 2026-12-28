// Clicks through the built app in a phone-sized browser: npx vite build && node test/smoke.mjs [folder for pictures]
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({ preview: { port: 0 } }), url = server.resolvedUrls.local[0], shots = process.argv[2];
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [], outside = [];
page.setDefaultTimeout(8000);
page.on("pageerror", (error) => errors.push(error.message)); page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
page.on("request", (request) => !request.url().startsWith(url) && !request.url().startsWith("data:") && outside.push(request.url()));
const button = (name, exact) => page.getByRole("button", { name, exact }), shot = (name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
const fits = async (name) => assert.ok(await page.evaluate(() => { const main = document.querySelector("main"); return main.scrollWidth <= main.clientWidth + 1; }), name + " is wider than the screen");
try {
  await page.goto(url); await shot("home"); await fits("home");
  await button(/^Wudu/).click(); await page.locator(".passage").first().waitFor(); assert.equal(await page.locator(".passage").count(), 4); await shot("topic"); await fits("topic");
  await button("Hanafi").click(); assert.ok(await page.locator(".passage").count() > 1); assert.equal(await page.locator('.passage:not([data-school="hanafi"])').count(), 0);
  await page.reload(); assert.equal(await button("Hanafi").getAttribute("aria-pressed"), "true");
  await button("All four").click(); await button("Read the chapter").nth(2).click(); await page.locator(".here").waitFor(); await shot("reader"); await fits("reader");
  await button("Next chapter").click(); await page.goBack(); await page.goBack();
  await button("Topics").first().click(); await page.getByRole("searchbox").fill("does sleep break wudu"); await button("Search").click(); await page.getByText(/^Looking for/).waitFor(); await shot("ask"); await fits("ask");
  await page.getByRole("searchbox").fill("bitcoin"); await button("Search").click(); await page.getByText("No passage found").waitFor(); await shot("none");
  await button("Books").click(); await shot("books"); await button(/Umdat al-Fiqh/).click(); await button(/باب حد الزنا/).click(); await page.getByText("This copy has no text for this chapter.").waitFor(); await page.locator(".notes summary").click(); await shot("lost"); await fits("lost");
  for (const school of ["hanafi", "maliki", "shafii", "hanbali"]) { await page.goto(`${url}#book/${school}`); await page.locator(".contents").waitFor(); await fits(school); for (const at of [0, 5, 20]) { await page.goto(`${url}#book/${school}/${at}`); await page.locator(".reader").waitFor(); await fits(school + at); } }
  await page.goto(`${url}#about`); await page.getByText("What has not been checked").waitFor(); await fits("about");
  for (const bad of ["#book/none", "#topic/none", "#book/hanafi/9999", "#ask/%E0%A4%A"]) { await page.goto(url + bad); await page.locator("h1, .ask").first().waitFor(); }
  assert.deepEqual(errors, []); assert.deepEqual(outside, []); console.log("PASS");
} catch (error) { await shot("failure"); console.error(errors); throw error; } finally { await browser.close(); await server.close(); }
