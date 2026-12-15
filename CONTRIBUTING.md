# Contributing / 贡献指南

[English](#english) | [简体中文](#简体中文)

## English

Thank you for improving ChenXiStarLanguage. Contributions should preserve the theme's content-first design, accessibility, localization, and honest verification boundaries.

### Before you start

- Read the [README](README.md), [Code of Conduct](CODE_OF_CONDUCT.md), and [Security Policy](SECURITY.md).
- Search existing issues before creating a duplicate. Use the bilingual bug or feature form.
- Do not post credentials, private customer content, payment QR codes, or vulnerability details in public issues.
- For a substantial behavior or configuration change, discuss the proposal in an issue first.
- Confirm that you have the right to submit the content and code you contribute.

### Development setup

Use Python 3.10+, PyYAML, and Node.js 20+. Install only the test dependencies you need:

```bash
python3 -m pip install PyYAML
python3 scripts/validate.py
npm install
npx playwright install chromium
npm test
```

The Playwright suite uses a static local fixture. It does not start Halo, render Thymeleaf, or verify Finder/plugin APIs. If browser dependencies are unavailable, report the exact failed or unrun command; never mark it as passed.

Build and verify the installable archive with:

```bash
python3 scripts/package.py
python3 scripts/package.py --verify dist/chen-xi-star-language-halo-1.0.1.zip
```

If you changed the version, replace the example archive name with the actual version.

### Change guidelines

- Keep changes focused and consistent with existing HTML, YAML, JavaScript, CSS, and properties-file conventions.
- Preserve valid Thymeleaf syntax and Halo's existing routes. Do not invent custom search or store endpoints.
- Keep `theme.yaml` `spec.version`, `package.json` `version`, and the corresponding `CHANGELOG.md` heading synchronized for releases.
- Add or adjust fields only in the appropriate `settings.yaml` group. Group names and field names must remain unique within their scope.
- When declaring a custom template, include its file, description, content type, and an existing local screenshot.
- Update `i18n/en.properties` and `i18n/zh_CN.properties` together. Preserve matching numbered placeholders such as `{0}`; update `default.properties` where appropriate.
- Avoid empty links/resources, unsafe archive paths, unescaped untrusted output, and changes that break keyboard navigation or reduced-motion behavior.
- Never commit real credentials, `.env` files, browser caches, `node_modules`, test results, or generated `dist` artifacts.
- Update user-facing documentation when behavior, configuration, installation, or verification commands change.

### Tests and evidence

Run all applicable checks and include the exact commands and outcomes in the pull request. Distinguish these categories:

1. **Static checks:** YAML, manifest/settings, template/screenshot existence, i18n, JavaScript syntax, credential patterns, local links.
2. **Browser fixture checks:** static Playwright interactions using the real theme JavaScript.
3. **Halo runtime checks:** separate manual or automated installation/render tests on Halo `>=2.26.0`.

The first two do not prove the third. If you did not run a Halo runtime check, write “Not run” and explain why rather than leaving an ambiguous success claim.

### Pull requests

- Complete the bilingual pull-request template.
- Describe user impact, configuration changes, and any plugin assumptions.
- Include before/after screenshots for visual changes, without exposing private information.
- Link the relevant issue and update `CHANGELOG.md` under `Unreleased` when the change is user-visible.
- Keep generated archives out of the commit; CI uploads validated archives as workflow artifacts.
- Address review feedback with focused changes. Do not force-push unless the maintainer explicitly requests it.

### Private licensing and contribution rights

This is proprietary, privately licensed software. The root [LICENSE](LICENSE), manifest, and package metadata intentionally retain all rights. Submit only original work or material you are legally authorized to contribute, and identify any third-party material and its terms. A pull request does not itself change the project's private license or grant rights to third parties; the maintainer must separately define acceptance and usage rights for contributions.

## 简体中文

感谢你改进宸熙星语。贡献应保持主题内容优先的设计、可访问性、本地化能力以及诚实的验证边界。

### 开始之前

- 阅读 [README](README.zh-CN.md)、[行为准则](CODE_OF_CONDUCT.md) 和[安全策略](SECURITY.md)。
- 创建 Issue 前先搜索已有内容，避免重复，并使用双语缺陷或功能表单。
- 不要在公开 Issue 中提交凭据、私密用户内容、收款码或漏洞细节。
- 对较大的行为或配置变更，请先在 Issue 中讨论方案。
- 确认你有权提交所贡献的内容和代码。

### 开发环境

使用 Python 3.10+、PyYAML 和 Node.js 20+。只安装实际需要的测试依赖：

```bash
python3 -m pip install PyYAML
python3 scripts/validate.py
npm install
npx playwright install chromium
npm test
```

Playwright 测试使用静态本地 fixture，不会启动 Halo、渲染 Thymeleaf 或验证 Finder/插件 API。如果浏览器依赖不可用，请报告具体失败或未运行的命令，绝不能标记为通过。

构建并验证可安装压缩包：

```bash
python3 scripts/package.py
python3 scripts/package.py --verify dist/chen-xi-star-language-halo-1.0.1.zip
```

如果修改了版本号，请将示例中的压缩包名称替换为实际版本。

### 修改规范

- 保持修改聚焦，并遵循现有 HTML、YAML、JavaScript、CSS 和 properties 文件风格。
- 保持 Thymeleaf 语法和 Halo 现有路由有效，不要虚构自定义搜索或商城端点。
- 发布时同步修改 `theme.yaml` 的 `spec.version`、`package.json` 的 `version` 和 `CHANGELOG.md` 对应标题。
- 只在适当的 `settings.yaml` 分组中新增或调整字段；分组名及各自作用域内的字段名必须唯一。
- 声明自定义模板时，同时提供模板文件、描述、内容类型和已存在的本地截图。
- 同步更新 `i18n/en.properties` 和 `i18n/zh_CN.properties`，保持 `{0}` 等编号占位符一致，并在适当时更新 `default.properties`。
- 避免空链接/资源、不安全的压缩包路径、未转义的不可信输出，以及破坏键盘导航或减少动态效果的修改。
- 不得提交真实凭据、`.env`、浏览器缓存、`node_modules`、测试结果或生成的 `dist` 产物。
- 行为、配置、安装或验证命令变化时，同步更新用户文档。

### 测试与证据

运行所有适用检查，并在 PR 中写明实际命令和结果。明确区分：

1. **静态检查：** YAML、清单/设置、模板/截图存在性、i18n、JavaScript 语法、凭据特征、本地链接。
2. **浏览器 fixture 检查：** 使用真实主题 JavaScript 的静态 Playwright 交互测试。
3. **Halo 运行检查：** 在 Halo `>=2.26.0` 上独立进行的人工或自动安装/渲染测试。

前两类不能证明第三类。如果没有运行 Halo 运行检查，请明确写“未运行”并说明原因，不要留下含糊的成功表述。

### Pull Request

- 填写双语 PR 模板。
- 说明用户影响、配置变化和插件前提。
- 视觉修改提供不含隐私信息的前后截图。
- 关联相关 Issue；用户可见变更应更新 `CHANGELOG.md` 的 `Unreleased`。
- 不要提交生成的压缩包；CI 会把验证后的压缩包作为工作流产物上传。
- 用聚焦的修改回应审查意见。除非维护者明确要求，否则不要强制推送。

### 私有许可与贡献权利

本项目采用私有许可。根目录 [LICENSE](LICENSE)、主题清单和包元数据统一保留所有权利。仅可提交原创内容或已获得合法授权的材料，并注明任何第三方材料及其条款。提交 Pull Request 本身不会改变项目私有许可，也不会自动向第三方授权；维护者必须另行明确贡献的接收和使用权限。
