# ChenXiStarLanguage Halo Theme

[简体中文](README.md) | [Contributing](CONTRIBUTING.md) | [Changelog](CHANGELOG.md) | [Security](SECURITY.md)

ChenXiStarLanguage (宸熙星语) is a content-first, dark-technology-inspired theme for [Halo](https://halo.run). The theme manifest describes blogs, magazines, documentation, series, and portfolios in one configurable package.

- **Theme ID:** `chen-xi-star-language-halo`
- **Theme version:** `1.0.0`
- **Required Halo:** `>=2.26.0`
- **Theme setting name:** `chen-xi-star-language-halo-setting`
- **Website:** https://chenxixingyu.com/

## Screenshots

<p align="center">
  <img src="docs/screenshots/01-home.png" alt="Homepage" width="49%" />
  <img src="docs/screenshots/02-article.png" alt="Post detail page" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/03-docs.png" alt="Documentation page" width="49%" />
  <img src="docs/screenshots/04-series.png" alt="Series page" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/05-portfolio.png" alt="Portfolio page" width="49%" />
</p>

> **Validation scope:** this repository provides static validation, package-integrity checks, and Playwright tests against local HTML fixtures. The fixture suite does not install Halo and is not, by itself, evidence of Halo runtime integration. Separately, the current release was deployed to and checked on the live Halo 2.27.4 production site: 26 browser tests passed, 18 routes returned their expected 200/404 responses, and 18 responsive checks found no horizontal overflow. Real iOS Safari/WeChat browsers and authenticated comment workflows still require separate verification. Before supporting another Halo version or plugin combination, repeat the runtime checks on a disposable instance with your intended content and plugins.

## Features

- Responsive site layout with system, light, and dark color preferences.
- Sortable home modules for hero content, featured and latest posts, taxonomies, statistics, random recommendations, portfolio items, documentation, series, and RSS.
- Post cards, post navigation, related posts, table of contents, reading progress, heading anchors, code copy, image preview, sharing, and reading preferences.
- Documentation trees and previous/next navigation driven by categories and integer weight annotations.
- Series directories driven by a selected category or tag.
- Manual or category-driven portfolio presentation.
- Chinese and English message catalogs with matching keys and message placeholders.
- Error, author, archive, category, and tag templates, plus configurable SEO metadata and structured data.
- Optional Search Widget integration. Search results are owned by the official plugin; the theme supplies an unavailable-state fallback and does not invent a custom search route.
- Optional comment integration through Halo's comment component. Comments, search, and other plugin-provided features still require their respective Halo plugins.

## Custom templates

The manifest declares seven custom templates. Their preview images are stored under `templates/assets/images/original-template-previews/`.

| Content type | Display name | Template file |
| --- | --- | --- |
| Post | 文档文章 | `templates/post_documentation.html` |
| Post | 宽屏文章 | `templates/post_wide.html` |
| Category | 文档分类 | `templates/category_documentation.html` |
| Single page | 关于页面 | `templates/page_about.html` |
| Single page | 友情链接 | `templates/page_links.html` |
| Single page | 作品集 | `templates/page_portfolio.html` |
| Single page | 专题系列 | `templates/page_series.html` |

## Installation

1. Download a release archive supplied by the maintainer, or build one locally as described in [Development](#development).
2. Confirm that the archive has one top-level directory named `chen-xi-star-language-halo` and verify its SHA256 sidecar file.
3. Upload the ZIP through Halo's theme installation interface, then activate **宸熙星语 ChenXiStarLanguage**.
4. Open the theme settings and configure menus, home modules, logos, colors, and content sources.
5. Select a custom template for a post, category, or single page only where that content type is appropriate.

Install and enable the official Search Widget separately if search is required. A shopping integration is not bundled; the `shop` group is only a disabled-by-default compatibility switch and does not synchronize an external store or call an unverified Finder.

## Configuration

`settings.yaml` contains 23 groups:

| Group | Purpose |
| --- | --- |
| `basic` | Logos, global layout, content width, back to top |
| `colors` | Default scheme, visitor switching, primary and accent colors |
| `typography` | Font size, line height, card radius, shadows, borders |
| `header` | Sticky header, search and user entries, main menu |
| `announcement` | Announcement content, link, style, dismissal |
| `hero` | Home hero text, background, calls to action, statistics |
| `home` | Home module order, content limits, RSS subscription |
| `cards` | Post card style and visible metadata |
| `post_sidebar` | Table of contents, author card, related posts |
| `portfolio` | Project source, limit, filtering, manual projects |
| `links` | Grouped friend links, avatars, descriptions, and external URLs |
| `docs` | Documentation root, limits, recent items, collapsing |
| `series` | Category/tag source, article limit, series navigation |
| `search` | Search Widget integration and documentation search entry |
| `reading` | Progress, anchors, code copy, lightbox, sharing, previous/next |
| `related` | Related-post limit and random fallback |
| `preferences` | Visitor reading preferences and focus mode |
| `donation` | Optional payment QR images and thank-you message |
| `seo` | Metadata, JSON-LD, Open Graph locale, default image |
| `social` | RSS and custom social links |
| `footer` | Menus, pages, statistics, link groups, registration, trusted HTML |
| `shop` | Disabled-by-default store compatibility switch |
| `advanced` | Trusted custom CSS; reduced motion is always supported through the CSS media query |

### Content annotations

`annotations.yaml` adds post, single-page, and category controls:

- `wide_layout`, `hide_cover`, and `hide_toc` use the string values `"true"` or `"false"` where applicable.
- `doc_weight` and `series_weight` are integer strings; larger values sort first, with title or publication tie-breaking defined by the relevant template.
- Annotation fields must remain strings even when they contain numbers.

### Trusted administrator fields

Footer `custom_html` is emitted as HTML and advanced `custom_css` is emitted as CSS. Only trusted administrators should edit them. Never paste untrusted markup, scripts, access tokens, private keys, or other credentials into theme settings.

## Development

### Requirements

- Python 3.10 or newer.
- PyYAML for YAML parsing (`python3 -m pip install PyYAML`). The validator otherwise uses only the Python standard library.
- Node.js 20 or newer for JavaScript syntax checks and optional browser tests.
- npm and a Playwright-compatible Chromium installation for browser tests.

Run commands from the repository root. No development command starts, deploys, or requires a Halo server.

### Static validation

```bash
python3 scripts/validate.py
```

Validation covers:

- `theme.yaml`, `settings.yaml`, `annotations.yaml`, and `.github/workflows/ci.yml` YAML parsing;
- manifest identity, semantic version, Halo requirement, setting/config names, and version consistency with `package.json` and `CHANGELOG.md`;
- unique, non-empty setting groups and fields;
- every declared custom template and preview image;
- standard theme templates, referenced local assets, and empty `src`/`href` risks;
- English/Chinese i18n key sets and numbered message placeholders;
- `node --check` for repository JavaScript;
- common credential signatures and local Markdown link targets.

Any failed check returns a non-zero exit status. Missing PyYAML or Node.js is reported as an explicit validation failure rather than silently skipped.

### Static browser acceptance tests

The Playwright suite loads `tests/fixtures/interactions.html` and `tests/fixtures/layout.html` directly from disk and executes the real `templates/assets/js/theme.js` and `theme.css`. Fixtures replace Halo-rendered markup only; they do not mock the theme's interaction code. The layout suite covers 375px, 768px, and 1440px viewports, keyboard focus, and an axe WCAG A/AA scan of the static fixture.

```bash
npm ci
npx playwright install chromium
npm test
```

On a headless Linux CI host, browser system dependencies may also be required:

```bash
npx playwright install --with-deps chromium
npm test
```

If npm packages, Chromium, or required system libraries are unavailable, the installation or test command fails with Playwright's diagnostic. Do not record the suite as passed in that environment. These tests intentionally make no claim about Thymeleaf rendering, Halo Finder APIs, plugin lifecycle, or a live Halo installation.

### Build and verify a release archive

```bash
python3 scripts/package.py
```

Outputs are written to `dist/`:

```text
chen-xi-star-language-halo-1.0.0.zip
chen-xi-star-language-halo-1.0.0.zip.sha256
```

The packager runs validation first, includes only runtime theme files plus the root bilingual READMEs and GPL-3.0 license, and creates a deterministic ZIP whose sole root is `chen-xi-star-language-halo/`. It excludes `.git`, `.github`, `tests`, `scripts`, `dist`, `node_modules`, Playwright configuration/results, and other development-only files.

Every build is checked for ZIP CRC errors, duplicate or unsafe paths, forbidden development content, and a matching SHA256 digest. To verify an existing archive and its `.sha256` sidecar without rebuilding:

```bash
python3 scripts/package.py --verify dist/chen-xi-star-language-halo-1.0.0.zip
```

On Linux or macOS, the digest can additionally be compared with `sha256sum`. Because the sidecar records the ZIP filename without a directory, run it from `dist/`:

```bash
cd dist && sha256sum -c chen-xi-star-language-halo-1.0.0.zip.sha256
```

## Optional plugins

- **Search Widget:** install and enable the official plugin to enable `SearchWidget.open()`. Without it, the theme exposes an accessible unavailable dialog and links to core taxonomy pages. Result rendering, keyword highlighting, and filters remain plugin-owned and are not reimplemented by the theme.
- **Comments:** the `halo:comment` component is emitted only when Halo reports that comments are available; post-level comment permissions are respected. No independent comment backend is included.
- **Store integrations:** disabled by default. No unverified store Finder, synchronization service, or backend is included.
- **Authentication:** Halo's default login, registration, recovery, and logout flow remains in control. The theme does not override `gateway_fragments` templates.

## Privacy and external resources

- The theme is front-end only. It contains no backend service, telemetry, analytics, advertising, tracking pixels, crash reporting, or AI analysis, and does not send visitor data to any third party.
- CSS, JavaScript, and images are bundled locally; the theme uses a system font stack and does not load scripts, styles, fonts, or images from external CDNs.
- Theme preferences (color scheme, font size, reading width, focus mode, and announcement dismissal) are stored only in the visitor's browser `localStorage` under `cxsl-theme`, `cxsl-reading`, and `cxsl-announcement:*`. The theme does not set cookies.
- Footer links to `beian.miit.gov.cn` and `beian.mps.gov.cn` appear only when the site owner configures ICP or public-security filing numbers. Administrator-configured menu, social, friend-link, and portfolio links are external links chosen by the site owner.
- Search, comments, and authentication are provided by Halo core or separately installed Halo plugins. Their data handling is governed by those components and the site owner's privacy policy; the theme adds no extra collection.
- Visitors can clear site data in their browser to remove locally stored preferences. Theme settings are stored in Halo theme configuration and can be exported or deleted with Halo's theme management.

## Upgrade

1. Back up the Halo database, uploaded assets, current theme settings, and any trusted custom CSS/HTML before upgrading.
2. Update `theme.yaml`, `package.json`, and `CHANGELOG.md` together when developing a new version; build and verify the new ZIP locally.
3. Install the new package through Halo's theme management interface. Review the release notes before activating it, and keep the previous verified package for rollback.
4. Confirm the menu, home module order, content sources, annotations, custom templates, colors, and visitor preferences. Versioned CSS/JavaScript URLs invalidate old assets automatically; visitor preferences remain in the visitor's browser.
5. Test the core routes and enabled plugins on a staging instance before upgrading production content.

## FAQ

### Why does search show an unavailable message?

Install and enable the official Search Widget. The theme intentionally does not create a private search index or a non-Halo search route.

### Why is the documentation or series panel empty?

Select the matching root category or tag in theme settings, publish content, and choose the documentation or series custom template where appropriate. Ordinary posts and categories are unaffected.

### How do I hide or reorder home modules?

Edit the sortable multiple-select **Home modules → Module visibility and order** field. Drag items to reorder them and remove an item to hide its module. Only a missing legacy value restores the default order; an intentionally empty selection remains empty.

### Do visitors lose theme or reading preferences after an upgrade?

No. Scheme, font size, reading width, and focus preferences are stored in the visitor's localStorage. Clearing site data resets them. Announcement dismissal is keyed by content, so changed announcement content becomes visible again.

### Does the theme provide subscriptions, friend-link applications, or a store backend?

No. RSS uses Halo's core feed, friend links are administrator-managed, and no subscription, application, or store backend is fabricated.

### Can I use it without JavaScript?

Core content, taxonomies, links, and pagination remain server-rendered. Comments follow the client requirements of Halo's own comment component. Enhanced TOC behavior, custom weight ordering, adjacent documentation/series navigation, filtering, dialogs, and preference controls require JavaScript.

## Release checklist

1. Update `spec.version` in `theme.yaml`, `version` in `package.json`, and the matching section in `CHANGELOG.md` together.
2. Run static validation, browser acceptance tests, packaging, and archive verification; preserve the actual output.
3. Inspect the archive and test installation, every custom template, settings persistence, localization, optional plugins, and responsive rendering on an isolated Halo `>=2.26.0` instance.
4. Record Halo runtime results separately from static/browser results. Never imply that CI exercised Halo unless such a job actually ran and passed.
5. Confirm the GPL-3.0 license, bundled-asset provenance, and distribution permission before making a release available.

## License and third-party rights

This project is licensed under the [GNU General Public License v3.0](LICENSE) (`GPL-3.0-only`). `theme.yaml` declares `GPL-3.0`, and the development package uses `GPL-3.0-only`. You may use, modify, and redistribute the theme under the terms of GPL-3.0.

No tooling can guarantee absolute non-infringement. The runtime archive contains original theme code and local assets; Playwright and axe are development-only dependencies and are not bundled. User-supplied brand images, filing-related icons, and derivative preview images require the supplier/distributor to hold the necessary rights and permissions. Third-party names, trademarks, plugins, and development tools remain subject to their own licenses. Review asset provenance and obtain legal advice before distribution where necessary.

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the bilingual [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Do not disclose suspected vulnerabilities in public issues; follow [SECURITY.md](SECURITY.md).
