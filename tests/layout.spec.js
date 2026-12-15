const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

const fixtureUrl = pathToFileURL(path.join(__dirname, "fixtures", "layout.html")).href;
const interactionFixtureUrl = pathToFileURL(path.join(__dirname, "fixtures", "interactions.html")).href;
const moduleOrder = ["hero", "featured", "latest", "categories", "tags", "stats", "random", "portfolio", "docs", "series", "subscribe"];

for (const width of [375, 768, 1440]) {
  test(`all home modules fit the ${width}px layout without horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(fixtureUrl);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("[data-home-module]")).toHaveCount(moduleOrder.length);
    expect(await page.locator("[data-home-module]").evaluateAll((nodes) => nodes.map((node) => node.dataset.homeModule))).toEqual(moduleOrder);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });
}

test("mobile drawer works with the real responsive CSS", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(fixtureUrl);
  const trigger = page.locator("[data-mobile-menu-open]");
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.locator("[data-mobile-menu]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-mobile-menu]")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("skip link and interactive controls expose visible keyboard focus", async ({ page }) => {
  await page.goto(fixtureUrl);
  await page.keyboard.press("Tab");
  const skip = page.locator(".skip-link");
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS("outline-style", "solid");
  await skip.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("responsive layout fixture has no detectable axe WCAG A/AA violations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(fixtureUrl);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("interaction fixture has no detectable axe WCAG A/AA violations", async ({ page }) => {
  await page.goto(interactionFixtureUrl);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});
