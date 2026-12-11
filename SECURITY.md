# 安全与隐私说明 (Security Policy)

## 架构设计原则

**SkyLoom** 是一款 **100% 纯前端、零后端、BYOK（Bring Your Own Key）** 应用：

- **零内置密钥**：仓库源码及构建产物中不包含任何默认 API Key。
- **浏览器直连**：你填入的 API Key 仅用于从你的浏览器直接向你所选的 AI 服务商（OpenAI、DeepSeek、Google Gemini、OpenRouter、硅基流动、通义千问或自定义 Base URL）发起 HTTPS 请求，不经过任何作者自建中转服务器。
- **存储严格隔离**：
  - API 配置独立保存在 `localStorage` 的 `skyloom_api_config_v1`。
  - 学习进度独立保存在 `localStorage` 的 `skyloom_apparel_trade_progress_v1`。
  - 在「复习与备份」中导出的 JSON 备份文件**严格不包含任何 API Key**。

## 使用安全建议

- 请勿在公共电脑或共享浏览器中勾选保存高额度主 Key；建议为个人学习创建独立的**低额度子 Key（Restricted / Budget-capped Key）**。
- 在公共设备上使用完毕后，请点击右上角「配置 API」→「清除密钥」。
- 粘贴真实客户询盘进行 AI 解码前，建议先脱敏删除客户公司全称、个人邮箱、电话及银行账号等敏感商业信息。

## 漏洞反馈

如果你发现任何安全隐患（例如密钥意外暴露风险、XSS 漏洞等），请通过 GitHub Security Advisory 或直接在仓库提交 Issue 与维护者联系，我们将尽快响应修复。
