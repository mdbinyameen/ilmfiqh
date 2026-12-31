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
  const books = () => button("Four schools").click(), speak = (lang) => page.getByLabel(/^(Language|زبان|اللغة)$/).selectOption(lang);
  await page.goto(url); await shot("home"); await fits("home");
  // A topic opens on hadith with their explanation, in the chosen language.
  await button("Wudu", true).click(); await page.locator(".fatwas a").first().waitFor(); await fits("best"); await button("Hadith", true).click(); await page.locator(".hadith").first().waitFor(); await shot("topic"); await fits("topic");
  await button("Read the explanation").first().click(); await page.getByRole("heading", { name: "Explanation" }).waitFor(); await shot("hadith"); await fits("hadith"); await page.locator(".back").click(); await button("Hadith", true).click();
  for (const lang of ["ur", "ar", "hi", "zh", "ta", "fa", "bn", "ml", "ja", "fr", "de", "es", "id", "tr", "ha", "en"]) {
    await speak(lang); await page.locator(lang === "ar" ? ".hadith .text" : `.hadith .said[lang="${lang}"]`).first().waitFor(); await fits(lang); if (["ur", "ar", "hi"].includes(lang)) await shot("lang-" + lang);
    assert.equal(await page.locator('.glassTabs [aria-pressed="true"]').first().innerText(), { ur: "احادیث", ar: "الأحاديث" }[lang] ?? "Hadith"); // the tab stays open
    assert.equal(await page.evaluate(() => document.documentElement.dir), ["ur", "ar"].includes(lang) ? "rtl" : "ltr");
  }
  // Fatwas are links to the publisher, with no answer in the app. The lens is under the open tab in both directions.
  await button("Fatwas").click(); await page.locator(".fatwas a").first().waitFor(); assert.match(await page.locator(".fatwas a").first().getAttribute("href"), /^https:\/\//); await shot("fatwas"); await fits("fatwas");
  for (const [from, site] of [["maliki", /islamqa\.org\/maliki/], ["council", /dar-alifta\.org|iifa-aifi\.org|muis\.gov\.sg/], ["all", /^https/]]) { await page.getByLabel("From", { exact: true }).selectOption(from); await page.waitForTimeout(100); for (const link of await page.locator(".fatwas a").evaluateAll((all) => all.map(({ href }) => href))) assert.match(link, site); }
  for (const lang of ["ur", "en"]) { await speak(lang); await page.waitForTimeout(700); assert.ok(await page.evaluate(() => { const box = (at) => document.querySelector(at).getBoundingClientRect(); return Math.abs(box("nav .glassLens").left - box("nav [aria-current]").left) < 3; }), "lens in " + lang); }
  // Books of the four schools.
  await books(); await page.locator(".passage").first().waitFor(); assert.equal(await page.locator(".passage").count(), 4); await shot("schools"); await fits("schools");
  await button("Hanafi").click(); assert.ok(await page.locator(".passage").count() > 1); assert.equal(await page.locator('.passage:not([data-school="hanafi"])').count(), 0);
  await page.reload(); await books(); assert.equal(await button("Hanafi").getAttribute("aria-pressed"), "true");
  await button("All", true).click(); await button("Read the chapter").nth(2).click(); await page.locator(".here").waitFor(); await shot("reader"); await fits("reader");
  await button("Next chapter").click(); await page.goBack(); await page.goBack();
  await button("Topics").first().click(); await page.getByRole("searchbox").fill("does sleep break wudu"); await button("Search", true).click(); await page.getByText(/^Looking for/).waitFor(); await page.locator(".fatwas a").first().waitFor(); assert.match(await page.locator(".fatwas").last().innerText(), /sleep.*wud/i); await shot("ask"); await fits("ask"); await books(); await page.locator(".passage").first().waitFor();
  // One tap on a name changes the language, and nonsense finds nothing.
  await page.locator(".speak .wheelBar").click(); await page.locator(".wheelRows > div").nth(1).click(); await page.waitForFunction(() => document.documentElement.lang === "ur"); await page.locator(".speak .wheelBar").click(); await page.locator(".wheelRows > div").first().click(); await page.waitForFunction(() => document.documentElement.lang === "en");
  await page.getByRole("searchbox").fill("asdf qwerty"); await button("Search", true).click(); await page.getByText("Nothing close enough was found").waitFor();
  await page.getByRole("searchbox").fill("bitcoin"); await button("Search", true).click(); await page.locator(".fatwas a").first().waitFor(); await books(); await page.getByText("No passage found").waitFor(); await button("Hadith", true).click(); await page.getByText("No hadith found in this language").waitFor(); await shot("none");
  await button("Books").click(); await shot("books"); await button(/Umdat al-Fiqh/).click(); await button(/باب حد الزنا/).click(); await page.getByText("This copy has no text for this chapter.").waitFor(); await page.locator(".notes summary").click(); await fits("lost");
  for (const school of ["hanafi", "maliki", "shafii", "hanbali"]) { await page.goto(`${url}#book/${school}`); await page.locator(".contents").waitFor(); await fits(school); for (const at of [0, 5, 20]) { await page.goto(`${url}#book/${school}/${at}`); await page.locator(".reader").waitFor(); await fits(school + at); } }
  // The book reader: a book in Arabic that remembers its place, and a topic in the reader's language.
  await page.goto(`${url}#book/hanafi/5`); const title = await page.locator(".reader h1").innerText(); await button("Book view").click(); await page.locator(".paperHead").getByText(title).waitFor(); await page.waitForTimeout(400); await shot("book");
  await page.keyboard.press("PageDown"); await page.waitForTimeout(500); await page.keyboard.press("Escape"); await page.locator(".reader").waitFor(); await page.goto(`${url}#book/hanafi`); await button("Book view").click(); await page.locator(".paperFlow p").first().waitFor(); assert.ok(JSON.parse(await page.evaluate(() => localStorage["fiqh.place.hanafi"])).c >= 5); await page.goBack(); await page.locator(".contents").waitFor();
  await page.goto(`${url}#topic/wudu`); await speak("ur"); await button("احادیث", true).click(); await button("Book view").click(); await page.locator('.paperFlow p[lang="ur"]').first().waitFor(); await page.waitForTimeout(400); await shot("book-ur"); await page.goBack(); await speak("en");
  await page.goto(`${url}#about`); await page.getByText("What has not been checked").waitFor(); await fits("about");
  await page.getByRole("link", { name: "Read the full privacy policy" }).click(); await page.getByRole("heading", { name: /Privacy Policy/ }).waitFor(); await fits("privacy");
  await page.getByRole("link", { name: /^Return to/ }).click(); await page.getByText("What has not been checked").waitFor();
  for (const bad of ["#book/none", "#topic/none", "#book/hanafi/9999", "#read/book/none", "#hadith/x", "#ask/%E0%A4%A"]) { await page.goto(url + bad); await page.locator("h1, .ask, .back").first().waitFor(); }
  assert.deepEqual(errors, []); assert.deepEqual(outside, []); console.log("PASS");
} catch (error) { await shot("failure"); console.error(errors); throw error; } finally { await browser.close(); await server.close(); }
