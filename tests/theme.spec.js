const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");

const root = path.resolve(__dirname, "..");
const themeScript = path.join(root, "templates", "assets", "js", "theme.js");
const fixtureUrl = pathToFileURL(
  path.join(__dirname, "fixtures", "interactions.html")
).href;
let pageErrors = [];

test.beforeAll(() => {
  if (!fs.existsSync(themeScript)) {
    throw new Error(
      `Static browser tests cannot run: ${themeScript} is missing. ` +
        "Build the theme JavaScript first; this is a failure, not a passing skip."
    );
  }
});

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && message.text().startsWith("[CXSL]")) {
      pageErrors.push(message.text());
    }
  });
  await page.addInitScript(() => {
    window.__copiedText = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText(text) {
          window.__copiedText = String(text);
          return Promise.resolve();
        },
        readText() {
          return Promise.resolve(window.__copiedText);
        },
      },
    });
  });
  await page.goto(fixtureUrl);
  await page.waitForLoadState("load");
});

test.afterEach(() => {
  expect(pageErrors, "theme JavaScript must not throw uncaught errors").toEqual([]);
});

test("color scheme choice updates the document and survives reload", async ({ page }) => {
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator(".theme-menu summary").click();
  await page.locator('[data-theme-choice="dark"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme-preference",
    "dark"
  );
  expect(await page.evaluate(() => localStorage.getItem("cxsl-theme"))).toBe(
    "dark"
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("mobile navigation exposes state, closes with Escape, and restores focus", async ({
  page,
}) => {
  const trigger = page.locator("[data-mobile-menu-open]");
  const drawer = page.locator("[data-mobile-menu]");
  await expect(drawer).toBeHidden();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("dismissed announcement remains hidden after reload", async ({ page }) => {
  const announcement = page.locator("[data-announcement]");
  await expect(announcement).toBeVisible();
  await page.locator("[data-dismiss-announcement]").click();
  await expect(announcement).toBeHidden();
  await page.reload();
  await expect(page.locator("[data-announcement]")).toBeHidden();
  await page.goto(fixtureUrl + "?updated=1");
  await expect(page.locator("[data-announcement]")).toBeVisible();
});

test("non-dismissible announcement ignores a previous dismissal", async ({ page }) => {
  const key = await page.locator("[data-announcement]").getAttribute("data-announcement-key");
  const hash = await page.evaluate((value) => {
    let first = 2166136261;
    let second = 2246822519;
    for (let index = 0; index < value.length; index += 1) {
      const code = value.charCodeAt(index);
      first = Math.imul(first ^ code, 16777619);
      second = Math.imul(second ^ code, 3266489917);
    }
    return value.length.toString(36) + "-" + (first >>> 0).toString(36) + "-" + (second >>> 0).toString(36);
  }, key || "");
  await page.evaluate((storageKey) => localStorage.setItem(storageKey, "dismissed"), `cxsl-announcement:${hash}`);
  await page.goto(fixtureUrl + "?announcement=locked");
  await expect(page.locator("[data-announcement]")).toBeVisible();
  await expect(page.locator("[data-dismiss-announcement]")).toHaveCount(0);
});

test("disabled preferences do not restore saved focus or width", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("cxsl-reading", JSON.stringify({ fontSize: 20, width: "wide", focus: true })));
  await page.goto(fixtureUrl + "?preferences=disabled");
  const root = page.locator("html");
  await expect(root).not.toHaveAttribute("data-focus", "true");
  await expect(root).not.toHaveAttribute("data-reading-width", "wide");
  await expect(root).not.toHaveAttribute("style", /--cx-reader-font-size/);
});

test("reading preferences change font, width, and focus and can reset", async ({
  page,
}) => {
  const rootElement = page.locator("html");
  const output = page.locator("[data-font-size-output]");
  await expect(output).toHaveText("17");
  await page.locator("[data-font-increase]").click();
  await expect(output).toHaveText("18");
  await page.locator('[data-reading-width="wide"]').click();
  await expect(rootElement).toHaveAttribute("data-reading-width", "wide");
  await page.locator("[data-focus-toggle]").click();
  await expect(page.locator("[data-focus-toggle]")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await expect(rootElement).toHaveAttribute("data-focus", "true");
  await page.reload();
  await expect(output).toHaveText("18");
  await expect(rootElement).toHaveAttribute("data-reading-width", "wide");
  await expect(rootElement).toHaveAttribute("data-focus", "true");
  await page.locator("[data-preferences-reset]").click();
  await expect(output).toHaveText("17");
  await expect(rootElement).not.toHaveAttribute("data-focus", "true");
  await expect(rootElement).not.toHaveAttribute("data-reading-width", "wide");
});

test("article headings build a TOC and code copy uses the actual theme script", async ({
  page,
}) => {
  const tocLinks = page.locator("[data-toc] a");
  await expect(tocLinks).toHaveCount(2);
  await expect(tocLinks.first()).toHaveAttribute("href", "#first-section");
  const copyButton = page.locator("pre [data-copy-code]");
  await expect(copyButton).toBeVisible();
  await copyButton.click();
  await expect
    .poll(() => page.evaluate(() => window.__copiedText))
    .toContain("const answer = 42;");
});

test("portfolio tag filters hide non-matching projects and restore all", async ({
  page,
}) => {
  const projects = page.locator("[data-portfolio] [data-project]");
  await expect(projects).toHaveCount(2);
  const designFilter = page.locator('[data-portfolio-filter="design"]');
  await expect(designFilter).toBeVisible();
  await designFilter.click();
  await expect(page.locator('[data-project="nebula"]')).toBeVisible();
  await expect(page.locator('[data-project="handbook"]')).toBeHidden();
  await expect(designFilter).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-portfolio-filter="all"]').click();
  await expect(page.locator('[data-project="nebula"]')).toBeVisible();
  await expect(page.locator('[data-project="handbook"]')).toBeVisible();
});

test("article image supports keyboard lightbox open, metadata, and close", async ({
  page,
}) => {
  const image = page.locator("[data-article-content] img");
  const dialog = page.locator("dialog[data-lightbox]");
  await expect(image).toHaveAttribute("role", "button");
  await image.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("[data-lightbox-image]")).toHaveAttribute(
    "alt",
    "Nebula preview"
  );
  await expect(dialog.locator("[data-lightbox-count]")).toHaveText(
    "Image 1 of 1"
  );
  await dialog.locator("[data-close-lightbox]").click();
  await expect(dialog).toBeHidden();
  await expect(image).toBeFocused();
});

test("search without the plugin opens an accessible unavailable-state dialog", async ({
  page,
}) => {
  const dialog = page.locator("[data-search-dialog]");
  await page.locator("[data-search-open]").click();
  await expect(dialog).toBeVisible();
  await expect(
    dialog.locator('[data-search-state="unavailable"]')
  ).toBeVisible();
  await expect(dialog.locator('[data-search-state="unavailable"]')).toContainText(
    "Search unavailable"
  );
  await dialog.locator("[data-close-dialog]").click();
  await expect(dialog).toBeHidden();
});
