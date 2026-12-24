# Changelog / 更新日志

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

本项目的重要变更记录于此。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2026-12-25

### Added / 新增

- Initial public release for Halo `>=2.26.0`, integrating blog, magazine, documentation, series, and portfolio views in one configurable theme. / 面向 Halo `>=2.26.0` 的首次公开发布，将博客、杂志、文档、专题和作品集整合在同一套可配置主题中。
- Declared 23 setting groups, seven custom templates with local preview images, and post, single-page, and category annotations. / 声明 23 个设置分组、7 个带本地预览图的自定义模板，以及文章、独立页面和分类注解。
- Added matching English and Chinese message catalogs, content, taxonomy, author, archive, error, documentation, series, and portfolio templates, plus configurable SEO metadata and structured data. / 增加键一致的中英文消息目录，内容、分类体系、作者、归档、错误页、文档、专题和作品集模板，以及可配置的 SEO 元数据与结构化数据。
- Added optional Search Widget integration, Halo comment component support, privacy and local-storage documentation, and a square theme icon. / 增加可选 Search Widget 集成、Halo 评论组件支持、隐私与本地存储说明，以及方形主题图标。
- Added bilingual project, contribution, conduct, security, issue, and pull-request documentation, static validation, deterministic ZIP packaging, SHA256 verification, CI artifact upload, and Playwright fixture acceptance coverage. / 增加双语项目、贡献、行为准则、安全、Issue 与 PR 文档，静态校验、确定性 ZIP 打包、SHA256 验证、CI 产物上传和 Playwright fixture 验收覆盖。

### Fixed / 修复

- Excluded the current post from related results and restored shared tag/category relevance scoring. / 修复相关阅读混入当前文章的问题，并恢复共同标签与分类的相关度评分。
- Restored documentation tree collapse toggles for categories with direct posts. / 修复含直属文章的文档分类不显示折叠按钮的问题。
- Made manual portfolio items respect the configured display limit. / 修复手工项目不受作品集展示数量限制的问题。
- Stabilized featured and random post counts after excluding the highlighted post, and made empty Hero, subscription, and SEO text fields fall back to their documented defaults. / 稳定精选与随机推荐排除重点文章后的数量，并使留空的 Hero、订阅与 SEO 文本按说明回退。
- Prevented dismissed announcements from staying hidden when dismissal is disabled, and ignored saved reading preferences when those controls are disabled. / 修复不可关闭公告仍受历史关闭状态影响，以及禁用阅读偏好后旧专注状态仍生效的问题。
- Gave the wide global layout a distinct desktop card density without overriding the separate content-width setting. / 让宽屏全局布局在桌面端呈现不同的卡片密度，同时不覆盖独立的内容宽度设置。
- Fixed mobile footer wrapping, copyright year formatting, mobile drawer backdrop behavior, empty Thymeleaf attributes on portfolio pages, and friend-link group filtering. / 修复移动端页脚换行、版权年份格式、移动菜单遮罩行为、作品集页空 Thymeleaf 属性以及友情链接分组筛选。
- Improved light and dark contrast for search and comment plugin controls and removed temporary asset cache suffixes. / 改善搜索与评论控件在深浅色下的对比度，并移除临时资源缓存后缀。

### Verification boundary / 验证边界

- Repository checks are static checks and local browser-fixture tests only; no Halo runtime test is claimed. The current release was deployed to and checked on the live Halo 2.27.4 production site. / 仓库检查仅包括静态检查和本地浏览器 fixture 测试，不声明 Halo 运行测试已通过；当前版本已部署到线上 Halo 2.27.4 站点并完成检查。
- The manifest, package metadata, documentation, and root license consistently declare GPL-3.0 terms. Asset provenance and legal review remain the distributor's responsibility. / 清单、包元数据、文档和根许可证统一声明 GPL-3.0 条款；素材来源确认和法律审查仍由分发方负责。

[1.0.0]: #100---2026-12-25
