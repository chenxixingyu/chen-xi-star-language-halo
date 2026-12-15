# Security Policy / 安全策略

[English](#english) | [简体中文](#简体中文)

## English

### Reporting a vulnerability

Do not open a public issue, pull request, discussion, or screenshot containing an unfixed vulnerability or sensitive proof of concept.

Use the repository host's private vulnerability-reporting feature when it is available. Otherwise, use the maintainer's verified private contact channel listed on the repository host's official project profile. Do not send secrets or exploit details to unverified third parties.

Include, where possible:

- affected theme version, Halo version, browser, and relevant optional plugin versions;
- a minimal reproduction and the expected security boundary;
- the type of impact, such as cross-site scripting, credential exposure, unsafe package content, or unauthorized data access;
- sanitized logs or template fragments with all tokens, cookies, personal data, and private URLs removed.

Do not run tests against systems you do not own or have explicit permission to assess. Do not access, retain, or share real user data to demonstrate an issue. No acknowledgment or fix timeline is guaranteed, but reporters should receive a clear response when the maintainer has assessed the report.

### Scope and support

Security fixes are considered for the current maintained release and the main development branch. Older releases may require an upgrade; this document does not promise long-term support for every version.

This theme runs within Halo and may expose optional Search Widget or comment integration. Reports should identify whether the suspected defect is in this theme, Halo itself, or a separate plugin. Do not report a third-party component solely because it is compatible with the theme.

### Security-sensitive configuration

- `footer.custom_html` emits administrator-supplied HTML. `advanced.custom_css` emits administrator-supplied CSS. These are trusted-administrator fields, not sanitization boundaries for untrusted users.
- Limit theme-setting administration to trusted accounts. Do not paste untrusted markup, scripts, credentials, session cookies, or private keys into settings.
- Donation QR images and site logos may contain sensitive information; use only assets intended for publication.
- The theme does not provide an independent shopping backend and must not be treated as an authorization layer for a separate store.
- Release archives must preserve the expected single root and exclude development files. Verify both ZIP integrity and SHA256 before installation.

### Verification expectations

The repository validator includes common credential-pattern scanning and package checks, but no scanner proves that a repository is secret-free or vulnerability-free. Static validation and Playwright fixture tests are not Halo security tests. Any runtime security verification must be reported separately with the exact environment and commands actually used.

## 简体中文

### 报告漏洞

不要通过公开 Issue、PR、讨论或截图披露尚未修复的漏洞或敏感概念验证内容。

优先使用代码托管平台的私密漏洞报告功能（如可用）。否则，请使用代码托管平台项目官方资料中列出的已核验维护者私密联系方式报告。不要向未经核验的第三方发送秘密信息或漏洞细节。

请尽可能提供：

- 受影响的主题版本、Halo 版本、浏览器以及相关可选插件版本；
- 最小复现步骤和预期安全边界；
- 影响类型，例如跨站脚本、凭据泄露、压缩包内容不安全或未授权数据访问；
- 脱敏后的日志或模板片段，并移除所有令牌、Cookie、个人数据和私密 URL。

不要测试你不拥有或未获明确授权评估的系统。不要为了证明问题而访问、保留或传播真实用户数据。我们不承诺固定的确认或修复时限，但维护者完成评估后应向报告者给出明确回应。

### 范围与支持

安全修复面向当前维护的发布版本和主开发分支。旧版本可能需要升级；本文档不承诺长期支持所有版本。

本主题运行于 Halo，并可集成可选的 Search Widget 或评论能力。报告应说明疑似缺陷位于本主题、Halo 本身还是独立插件。不要仅因第三方组件与主题兼容，就把该组件的问题报告为本主题漏洞。

### 安全敏感配置

- `footer.custom_html` 会输出管理员提供的 HTML，`advanced.custom_css` 会输出管理员提供的 CSS。它们是可信管理员字段，不是针对不可信用户的净化边界。
- 只允许可信账号管理主题设置。不要粘贴不可信标记、脚本、凭据、会话 Cookie 或私钥。
- 打赏二维码和站点 Logo 可能包含敏感信息，只使用计划公开的资源。
- 主题不提供独立商城后端，也不得被视为独立商城的授权层。
- 发布压缩包必须保留预期的唯一顶层目录并排除开发文件。安装前同时验证 ZIP 完整性和 SHA256。

### 验证要求

仓库校验器包含常见凭据特征扫描和打包检查，但任何扫描器都不能证明仓库完全无秘密或无漏洞。静态校验与 Playwright fixture 测试不是 Halo 安全测试。任何运行态安全验证都必须单独报告实际环境和实际执行的命令。
