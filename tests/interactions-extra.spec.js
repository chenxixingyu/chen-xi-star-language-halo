const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");

const fixtureUrl = pathToFileURL(path.join(__dirname, "fixtures", "interactions.html")).href;

test.beforeEach(async ({ page }) => {
  await page.goto(fixtureUrl);
  await page.waitForLoadState("load");
});

test("user menu supports Escape and returns focus to its summary", async ({ page }) => {
  const menu = page.locator("[data-user-menu]");
  const summary = menu.locator("summary");
  await summary.click();
  await expect(menu).toHaveAttribute("open", "");
  await menu.locator("a").first().focus();
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
});

test("available Search Widget is called without opening the fallback dialog", async ({ page }) => {
  await page.evaluate(() => {
    window.__searchOpened = false;
    window.SearchWidget = { open() { window.__searchOpened = true; } };
  });
  await page.locator("[data-search-open]").click();
  await expect.poll(() => page.evaluate(() => window.__searchOpened)).toBe(true);
  await expect(page.locator("[data-search-dialog]")).toBeHidden();
});

test("related posts sort by relevance, deduplicate IDs, and honor the limit", async ({ page }) => {
  const cards = page.locator("[data-related-grid] .post-card");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toHaveAttribute("data-post-id", "story-a");
  await expect(cards.nth(1)).toHaveAttribute("data-post-id", "story-b");
});

test("documentation sorts by descending weight and builds adjacent navigation", async ({ page }) => {
  await expect(page.locator("[data-doc-previous]")).toHaveAttribute("href", "/docs/advanced");
  await expect(page.locator("[data-doc-next]")).toHaveAttribute("href", "/docs/intro");
  await expect(page.locator("[data-docs-recent] li")).toHaveText(["Newest", "Middle"]);
  const toggle = page.locator("[data-doc-toggle]");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAttribute("aria-label", "Expand");
  await expect(page.locator(".docs-post-list")).toBeHidden();
  await toggle.click();
  await expect(page.locator(".docs-post-list")).toBeVisible();
});

test("series sorts by weight and reports current progress and adjacent stories", async ({ page }) => {
  await expect(page.locator("[data-series-list] a")).toHaveText(["Three", "Two", "One"]);
  await expect(page.locator("[data-series-progress]")).toHaveText("3 stories; currently reading 2");
  await expect(page.locator("[data-series-previous]")).toHaveAttribute("href", "/series/three");
  await expect(page.locator("[data-series-next]")).toHaveAttribute("href", "/series/one");
});

test("donation dialog opens, closes with Escape, and restores focus", async ({ page }) => {
  const trigger = page.locator("[data-donation-open]");
  const dialog = page.locator("[data-donation-dialog]");
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("reading progress reaches completion and back-to-top restores the viewport", async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator("[data-reading-progress]")).toHaveAttribute("data-progress", "100");
  const backToTop = page.locator("[data-back-to-top]");
  await expect(backToTop).toBeVisible();
  await backToTop.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("article tables are keyboard scrollable and external blank links are protected", async ({ page }) => {
  await expect(page.locator("[data-article-content] table")).toHaveAttribute("tabindex", "0");
  const rel = await page.locator("[data-article-content] a[target='_blank']").getAttribute("rel");
  expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
});

test("comment mount point, RSS, and social links remain available", async ({ page }) => {
  await expect(page.locator("[data-comments-region]")).toBeVisible();
  await expect(page.locator("[data-rss-link]")).toHaveAttribute("href", "/rss.xml");
  await expect(page.locator("[data-social-link]")).toHaveAttribute("rel", "noopener noreferrer");
});
