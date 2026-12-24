# 宸熙星语 ChenXiStarLanguage Halo 主题

[简体中文](README.md) | [English](README.en.md) | [贡献指南](CONTRIBUTING.md) | [更新日志](CHANGELOG.md) | [安全策略](SECURITY.md)

宸熙星语（ChenXiStarLanguage）是一款内容优先、具有暗色科技感的 [Halo](https://halo.run) 主题。主题清单将博客、杂志、文档、专题与作品集整合在同一套可配置主题中。

- **主题 ID：** `chen-xi-star-language-halo`
- **主题版本：** `1.0.5`
- **Halo 要求：** `>=2.26.0`
- **主题设置名称：** `chen-xi-star-language-halo-setting`
- **站点地址：** https://chenxixingyu.com/

## 界面预览

<p align="center">
  <img src="docs/screenshots/01-home.png" alt="首页" width="49%" />
  <img src="docs/screenshots/02-article.png" alt="文章详情页" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/03-docs.png" alt="文档页" width="49%" />
  <img src="docs/screenshots/04-series.png" alt="专题页" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/05-portfolio.png" alt="作品集页" width="70%" />
</p>

> **验证范围：** 本仓库提供静态校验、安装包完整性检查，以及基于本地 HTML fixture 的 Playwright 测试。fixture 测试本身不安装 Halo，也不能单独证明 Halo 运行集成已经通过。另外，1.0.2 已部署到线上 Halo 2.27.4 站点并完成检查：26 项浏览器测试通过，18 个路由返回预期的 200/404，18 组响应式检查未发现横向溢出。真实 iOS Safari/微信浏览器和登录后的评论流程仍需另行验证。支持其他 Halo 版本或插件组合前，请在隔离实例中使用目标内容与插件重新完成运行时检查。

## 功能概览

- 响应式布局，支持跟随系统、浅色与深色配色偏好。
- 首页模块可排序、可移除，涵盖首屏、精选与最新文章、分类、标签、统计、随机推荐、作品、文档、专题和 RSS。
- 文章卡片、上下篇、相关文章、目录、阅读进度、标题锚点、代码复制、图片预览、分享与阅读偏好。
- 文档树及上一篇/下一篇导航，由分类和整数权重注解决定内容与顺序。
- 通过指定分类或标签组织专题目录。
- 支持手工配置或分类驱动的作品集。
- 中英文消息目录具有一致的键和消息占位符。
- 错误页、作者、归档、分类、标签模板，以及可配置的 SEO 元数据和结构化数据。
- 可选 Search Widget 集成。搜索结果由官方插件负责；主题提供不可用状态的降级说明，不会虚构自定义搜索路由。
- 通过 Halo 评论组件提供可选评论集成。评论、搜索等插件能力仍要求安装并启用相应的 Halo 插件。

## 自定义模板

清单声明了 7 个自定义模板，预览图位于 `templates/assets/images/original-template-previews/`。

| 内容类型 | 显示名称 | 模板文件 |
| --- | --- | --- |
| 文章 | 文档文章 | `templates/post_documentation.html` |
| 文章 | 宽屏文章 | `templates/post_wide.html` |
| 分类 | 文档分类 | `templates/category_documentation.html` |
| 独立页面 | 关于页面 | `templates/page_about.html` |
| 独立页面 | 友情链接 | `templates/page_links.html` |
| 独立页面 | 作品集 | `templates/page_portfolio.html` |
| 独立页面 | 专题系列 | `templates/page_series.html` |

## 安装

1. 获取维护者提供的发布压缩包，或按照[开发](#开发)章节在本地构建。
2. 确认压缩包只有一个名为 `chen-xi-star-language-halo` 的顶层目录，并校验随附的 SHA256 文件。
3. 通过 Halo 的主题安装界面上传 ZIP，然后启用 **宸熙星语 ChenXiStarLanguage**。
4. 打开主题设置，配置菜单、首页模块、Logo、配色与内容来源。
5. 仅在匹配的内容类型上选择相应自定义模板：文章、分类或独立页面。

如需搜索，请另外安装并启用官方 Search Widget。主题不捆绑商城；`shop` 分组只是默认关闭的兼容开关，不会同步独立商城，也不会调用未经核验的 Finder。

## 配置说明

`settings.yaml` 包含 23 个分组：

| 分组 | 用途 |
| --- | --- |
| `basic` | Logo、全局布局、内容宽度、返回顶部 |
| `colors` | 默认配色、访客切换、主色与辅助色 |
| `typography` | 字号、行距、卡片圆角、阴影与边框 |
| `header` | 吸顶页头、搜索和用户入口、主菜单 |
| `announcement` | 公告内容、链接、样式和关闭行为 |
| `hero` | 首页首屏文案、背景、操作按钮和统计 |
| `home` | 首页模块排序、内容数量、RSS 订阅 |
| `cards` | 文章卡片样式和元数据显隐 |
| `post_sidebar` | 目录、作者卡片、相关文章 |
| `portfolio` | 项目来源、数量、筛选和手工项目 |
| `links` | 分组友情链接、头像、描述与外部地址 |
| `docs` | 文档根分类、数量、最近更新、折叠 |
| `series` | 分类/标签来源、文章上限和专题导航 |
| `search` | Search Widget 集成与文档搜索入口 |
| `reading` | 进度、锚点、代码复制、灯箱、分享、上下篇 |
| `related` | 相关文章数量与随机兜底 |
| `preferences` | 访客阅读偏好与专注模式 |
| `donation` | 可选收款码与感谢语 |
| `seo` | 元数据、JSON-LD、Open Graph 区域和默认图片 |
| `social` | RSS 与自定义社交链接 |
| `footer` | 菜单、页面、统计、链接分组、备案、可信 HTML |
| `shop` | 默认关闭的商城兼容开关 |
| `advanced` | 可信自定义 CSS；减少动态效果始终由 CSS 系统偏好媒体查询支持 |

### 内容注解

`annotations.yaml` 为文章、独立页面和分类增加以下控制项：

- 在适用的内容类型中，`wide_layout`、`hide_cover`、`hide_toc` 使用字符串 `"true"` 或 `"false"`。
- `doc_weight` 与 `series_weight` 是整数字符串；数值越大越靠前，其余顺序由相应模板按标题或发布时间处理。
- 即使注解内容是数字，字段也必须保持字符串类型。

### 管理员可信字段

页脚 `custom_html` 会按 HTML 输出，高级设置中的 `custom_css` 会按 CSS 输出。只允许可信管理员编辑。不要把不可信标记、脚本、访问令牌、私钥或其他凭据粘贴到主题设置中。

## 开发

### 环境要求

- Python 3.10 或更高版本。
- 用于解析 YAML 的 PyYAML（`python3 -m pip install PyYAML`）。除此之外，校验器只使用 Python 标准库。
- Node.js 20 或更高版本，用于 JavaScript 语法检查和可选浏览器测试。
- 浏览器测试还需要 npm 和 Playwright 可用的 Chromium。

所有命令均在仓库根目录执行。开发命令不会启动、部署或依赖 Halo 服务。

### 静态校验

```bash
python3 scripts/validate.py
```

校验范围包括：

- `theme.yaml`、`settings.yaml`、`annotations.yaml` 和 `.github/workflows/ci.yml` 的 YAML 解析；
- 清单标识、语义化版本、Halo 要求、设置/ConfigMap 名称，以及与 `package.json`、`CHANGELOG.md` 的版本一致性；
- 设置分组与字段唯一且非空；
- 每个已声明的自定义模板及预览图；
- 标准主题模板、引用的本地静态资源，以及空 `src`/`href` 风险；
- 中英文 i18n 键集合与编号消息占位符；
- 对仓库 JavaScript 执行 `node --check`；
- 常见凭据特征和 Markdown 本地链接目标。

任一检查失败都会返回非零退出码。缺少 PyYAML 或 Node.js 时会明确报错，不会静默跳过。

### 静态浏览器验收测试

Playwright 测试直接从磁盘加载 `tests/fixtures/interactions.html` 与 `tests/fixtures/layout.html`，并执行真实的 `templates/assets/js/theme.js` 和 `theme.css`。fixture 只代替 Halo 渲染后的页面结构，不会模拟主题交互代码。布局套件覆盖 375px、768px、1440px 视口、键盘焦点，以及静态 fixture 的 axe WCAG A/AA 扫描。

```bash
npm ci
npx playwright install chromium
npm test
```

无界面的 Linux CI 主机可能还需要浏览器系统依赖：

```bash
npx playwright install --with-deps chromium
npm test
```

如果 npm 依赖、Chromium 或所需系统库不可用，安装或测试命令会失败并显示 Playwright 诊断信息。此时不得把测试记录为通过。这些测试不验证 Thymeleaf 渲染、Halo Finder API、插件生命周期或真实 Halo 安装，也不作此类通过声明。

### 构建与验证发布包

```bash
python3 scripts/package.py
```

输出位于 `dist/`：

```text
chen-xi-star-language-halo-1.0.5.zip
chen-xi-star-language-halo-1.0.5.zip.sha256
```

打包器先运行校验，只包含主题运行时文件以及根目录双语 README 和 GPL-3.0 许可证，并生成确定性的 ZIP，唯一顶层目录为 `chen-xi-star-language-halo/`。`.git`、`.github`、`tests`、`scripts`、`dist`、`node_modules`、Playwright 配置/结果及其他开发专用文件均会排除。

每次构建都会检查 ZIP CRC、重复或不安全路径、禁止打入的开发内容以及 SHA256 是否匹配。若要在不重新构建的情况下验证已有压缩包及其 `.sha256` 边车文件：

```bash
python3 scripts/package.py --verify dist/chen-xi-star-language-halo-1.0.5.zip
```

在 Linux 或 macOS 上还可使用系统工具比较摘要。由于边车文件只记录 ZIP 文件名，请先进入 `dist/`：

```bash
cd dist && sha256sum -c chen-xi-star-language-halo-1.0.5.zip.sha256
```

## 可选插件

- **Search Widget：** 安装并启用官方插件后，主题调用 `SearchWidget.open()`。未安装时显示可访问的不可用对话框和核心分类入口。搜索结果、关键词高亮与筛选由插件负责，主题不重复实现全文索引。
- **评论：** 仅在 Halo 报告评论可用时输出 `halo:comment`，并尊重文章评论权限；主题不包含独立评论后端。
- **商城：** 默认关闭，不接入未经核验的商城 Finder、同步服务或业务后端。
- **认证：** 登录、注册、找回密码和退出继续由 Halo 默认流程控制，主题不覆盖 `gateway_fragments` 模板。

## 隐私与外部资源

- 本主题仅包含前台模板与静态资源，不包含后端服务、遥测、统计、广告、追踪像素、崩溃上报或 AI 分析，也不会向第三方发送访客数据。
- CSS、JavaScript 和图片均随主题本地打包；主题使用系统字体栈，不加载外部 CDN 的脚本、样式、字体或图片。
- 主题偏好（配色、字号、阅读宽度、专注模式和公告关闭状态）仅保存在访客浏览器的 `localStorage` 中，键名为 `cxsl-theme`、`cxsl-reading` 和 `cxsl-announcement:*`。主题不设置 Cookie。
- 仅当站长填写 ICP 备案号或公安备案号时，页脚才会显示指向 `beian.miit.gov.cn` 与 `beian.mps.gov.cn` 的链接。站长配置的菜单、社交、友情链接和作品集链接属于站长自行选择的外部链接。
- 搜索、评论和认证由 Halo 核心或另行安装的 Halo 插件提供，其数据处理受对应组件和站长隐私政策约束；主题不额外收集数据。
- 访客可在浏览器中清除站点数据以移除本地偏好。主题设置保存在 Halo 主题配置中，可通过 Halo 主题管理导出或删除。

## 升级

1. 升级前备份 Halo 数据库、上传资源、现有主题设置，以及可信的自定义 CSS/HTML。
2. 开发新版本时同步更新 `theme.yaml`、`package.json` 与 `CHANGELOG.md`，并在本地构建和校验新的 ZIP。
3. 通过 Halo 主题管理界面上传并安装更新。启用前阅读更新日志，保留上一版已验证的安装包以便回滚。
4. 核对菜单、首页模块顺序、内容来源、注解、自定义模板、配色和访客偏好。带版本号的 CSS/JavaScript URL 会自动更新缓存；访客偏好仍保存在各自浏览器中。
5. 先在测试实例验证核心路由和已启用插件，再升级生产内容。

## 常见问题

### 为什么搜索显示不可用？

请安装并启用官方 Search Widget。主题不会创建私有全文索引，也不会虚构非 Halo 搜索路由。

### 为什么文档或专题区域为空？

请在主题设置中选择对应的文档根分类或专题分类/标签，发布内容，并在需要时选择文档或专题自定义模板。普通文章和普通分类不受影响。

### 如何隐藏或排序首页模块？

编辑“首页模块 → 模块显隐与排序”的可排序多选字段。拖动调整顺序，移除项目即可隐藏。只有旧配置缺失才恢复默认顺序；管理员主动清空的数组会保持为空。

### 升级后访客的配色和阅读偏好会丢失吗？

不会。配色、字号、阅读宽度和专注模式保存在访客 localStorage 中；清除站点数据会重置。公告关闭状态按内容摘要记录，公告内容变化后会重新显示。

### 主题提供订阅、友链申请或商城后端吗？

不提供。RSS 使用 Halo 核心 Feed，友链由管理员维护；主题不虚构订阅、申请或商城后端。

### 无 JavaScript 时可以使用吗？

正文、分类、链接和分页仍由服务端渲染；评论遵循 Halo 评论组件自身的客户端要求。目录交互、自定义权重排序、文档/专题相邻导航、筛选、弹窗和阅读偏好控制需要 JavaScript。

## 发布检查单

1. 同步更新 `theme.yaml` 的 `spec.version`、`package.json` 的 `version` 以及 `CHANGELOG.md` 的对应章节。
2. 运行静态校验、浏览器验收测试、打包和压缩包验证，并保留真实输出。
3. 检查压缩包，并在隔离的 Halo `>=2.26.0` 实例中验证安装、每个自定义模板、设置持久化、本地化、可选插件和响应式渲染。
4. 将 Halo 运行验证结果与静态/浏览器结果分开记录。除非相应任务实际运行并通过，否则不得暗示 CI 已验证 Halo。
5. 分发前确认 GPL-3.0 许可、内置素材来源和相应分发权限。

## 许可与第三方权利

本项目采用 [GNU 通用公共许可证 v3.0](LICENSE)（`GPL-3.0-only`）。`theme.yaml` 声明 `GPL-3.0`，开发包使用 `GPL-3.0-only`。你可以在 GPL-3.0 条款下使用、修改和再分发本主题。

任何工具都无法保证绝对不侵权。运行时压缩包包含主题代码和本地素材；Playwright 与 axe 仅为开发依赖，不会打入主题。用户提供的品牌图片、备案相关图标及衍生预览图，需要素材提供方或分发方确认已取得必要权利和授权。第三方名称、商标、插件及开发工具仍受其各自许可约束。分发前应核查素材来源，必要时取得专业法律意见。

## 贡献与安全

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 和双语 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。不要在公开 Issue 中披露疑似漏洞，请遵循 [SECURITY.md](SECURITY.md)。
