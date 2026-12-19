# Changelog / 更新日志

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

本项目的重要变更记录于此。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased] / 未发布

### Added / 新增

- Added bilingual project, contribution, conduct, security, issue, and pull-request documentation. / 增加双语项目、贡献、行为准则、安全、Issue 与 PR 文档。
- Added static validation, deterministic ZIP packaging, SHA256 verification, CI artifact upload, and Playwright fixture acceptance coverage. / 增加静态校验、确定性 ZIP 打包、SHA256 验证、CI 产物上传和 Playwright fixture 验收覆盖。

### Verification boundary / 验证边界

- Repository checks are static checks and local browser-fixture tests only; no Halo runtime test is claimed. / 仓库检查仅包括静态检查和本地浏览器 fixture 测试，不声明 Halo 运行测试已通过。
- The manifest, package metadata, documentation, and root license consistently declare GPL-3.0 terms. Asset provenance and legal review remain the distributor's responsibility. / 清单、包元数据、文档和根许可证统一声明 GPL-3.0 条款；素材来源确认和法律审查仍由分发方负责。

## [1.0.5] - 2026-12-20

### Changed / 变更

- Added a square theme icon at `templates/assets/images/theme-icon.png` and pointed `theme.yaml` `logo` to its absolute asset URL so Halo Console displays the theme logo. / 新增 `templates/assets/images/theme-icon.png` 方形主题图标，并将 `theme.yaml` 的 `logo` 改为该资源的绝对地址，使 Halo 控制台正确显示主题 Logo。

## [1.0.4] - 2026-12-20

### Changed / 变更

- Updated the theme author website and project documentation to use `https://chenxixingyu.com/`. / 将主题作者网站和项目文档中的站点地址更新为 `https://chenxixingyu.com/`。

## [1.0.3] - 2026-12-19

### Changed / 变更

- Relicensed the theme from a private license to `GPL-3.0-only` and replaced the root `LICENSE` with the GNU GPL v3.0 text. / 将主题从私有许可改为 `GPL-3.0-only`，并将根目录 `LICENSE` 替换为 GNU GPL v3.0 全文。
- Added `homepage`, `repo`, `issues`, and author website metadata to `theme.yaml`, and updated package metadata and bilingual documentation for open-source distribution. / 在 `theme.yaml` 中补充 `homepage`、`repo`、`issues` 和作者网站元数据，并更新包元数据与双语文档以适配开源分发。
- Documented privacy, local storage, and external-resource behavior in both READMEs. / 在中英文 README 中补充隐私、本地存储和外部资源说明。

## [1.0.2] - 2026-12-16

### Fixed / 修复

- Excluded the current post from related results and restored shared tag/category relevance scoring. / 修复相关阅读混入当前文章的问题，并恢复共同标签与分类的相关度评分。
- Restored documentation tree collapse toggles for categories with direct posts. / 修复含直属文章的文档分类不显示折叠按钮的问题。
- Made manual portfolio items respect the configured display limit. / 修复手工项目不受作品集展示数量限制的问题。
- Stabilized featured and random post counts after excluding the highlighted post. / 修复精选与随机推荐排除重点文章后数量不足或漂移的问题。
- Made empty Hero, subscription, and SEO text fields fall back to their documented defaults. / 修复 Hero、订阅及 SEO 文本留空后未按说明回退的问题。
- Prevented previously dismissed announcements from staying hidden when dismissal is disabled, and ignored saved reading preferences when those controls are disabled. / 修复不可关闭公告仍受历史关闭状态影响，以及禁用阅读偏好后旧专注状态仍生效的问题。
- Gave the wide global layout a distinct desktop card density without overriding the separate content-width setting. / 让宽屏全局布局在桌面端呈现不同的卡片密度，同时不覆盖独立的内容宽度设置。

## [1.0.1] - 2026-12-15

### Added / 新增

- Added automatic registration links, optional registration icons, and a footer attribution toggle. / 增加自动备案链接、可选备案图标和页脚版权链接开关。
- Added current-page login return links and a clearer gradient login action. / 增加当前页面登录返回链接和更清晰的渐变登录按钮。

### Fixed / 修复

- Fixed mobile footer wrapping, copyright year formatting, and mobile drawer backdrop behavior. / 修复移动端页脚换行、版权年份格式和移动菜单遮罩行为。
- Fixed empty Thymeleaf attributes that broke portfolio pages when covers were configured. / 修复配置作品封面后由空 Thymeleaf 属性导致的页面中断。
- Fixed friend-link group filtering and improved homepage descriptions and default share-image fallbacks. / 修复友情链接分组筛选，并完善首页描述和默认分享图回退。
- Improved light and dark contrast for search and comment plugin controls without changing plugin assets. / 在不修改插件资源的情况下改善搜索和评论控件的深浅色对比度。
- Removed temporary asset cache suffixes and added validation for empty Thymeleaf expressions. / 移除临时资源缓存后缀，并增加空 Thymeleaf 表达式校验。

## [1.0.0] - 2026-12-13

### Added / 新增

- Declared the initial ChenXiStarLanguage theme manifest for Halo `>=2.26.0`. / 声明适用于 Halo `>=2.26.0` 的宸熙星语初始主题清单。
- Declared 23 setting groups and post, single-page, and category annotations. / 声明 23 个设置分组以及文章、独立页面和分类注解。
- Declared seven custom post, category, and single-page templates with local preview images. / 声明 7 个文章、分类和独立页面自定义模板及本地预览图。
- Added matching English and Chinese message catalogs. / 增加键一致的中英文消息目录。
- Added content, taxonomy, author, archive, error, documentation, series, and portfolio template structure. / 增加内容、分类体系、作者、归档、错误、文档、专题和作品集模板结构。

[Unreleased]: #unreleased--未发布
[1.0.5]: #105---2026-12-20
[1.0.4]: #104---2026-12-20
[1.0.3]: #103---2026-12-19
[1.0.2]: #102---2026-12-16
[1.0.1]: #101---2026-12-15
[1.0.0]: #100---2026-12-13
