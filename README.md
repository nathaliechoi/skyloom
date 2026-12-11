<p align="center">
  <img src="assets/banner.svg" alt="SkyLoom — 30天全品类服装外贸英文实战学习软件" />
</p>

面向服装外贸业务员、跟单员、面料开发与独立站买手的 **30 天全品类外贸英文实战学习软件**。纯前端、零后端、BYOK（自带 API Key），支持电脑端与手机端 PWA 全屏安装及 HTTPS 语音对练。

在线立即使用：**[https://nathaliechoi.github.io/skyloom/](https://nathaliechoi.github.io/skyloom/)**

---

## 快速开始 (Quick Start)

无需安装客户端，也无需注册账号，3 步即可开始每日实战：

### 1. 打开应用（电脑 / 手机通用）

- **直接访问**：打开 [https://nathaliechoi.github.io/skyloom/](https://nathaliechoi.github.io/skyloom/)
- **手机添加到主屏幕（推荐 PWA 全屏体验）**：
  - **iPhone (Safari)**：打开网址 → 点击底部「分享」→ 选择「添加到主屏幕」。
  - **Android (Chrome / Edge)**：打开网址 → 点击右上角菜单 → 选择「添加到主屏幕 / 安装应用」。

### 2. 配置自己的 AI 模型密钥（BYOK）

点击页面右上角 **「配置 API」**，选择任意一家服务商，填入你的 API Key，点击 **「测试连接」** 通过后保存即可。

> **离线可用说明**：即使暂不配置 API Key，**30 天路线图打卡、95 条中英双语术语库与 TTS 朗读、3 个询盘演示报告、6 大品类核对清单、双向翻转闪卡与 JSON 备份** 均可 100% 免费离线使用。

<details><summary>支持的 AI 服务商与默认端点列表（点击展开）</summary>

| 服务商 | 默认 Base URL | 推荐模型 | 备注 |
| --- | --- | --- | --- |
| **DeepSeek** | `https://api.deepseek.com/v1` | `deepseek-chat` | 性价比高，外贸改写与询盘解码稳定 |
| **OpenAI** | `https://api.openai.com/v1` | `gpt-4o-mini` | 支持官方对话及 Whisper WAV 转写 |
| **Google Gemini** | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.0-flash` | 支持 OpenAI 兼容端点与原生 WAV 音频转写 |
| **OpenRouter** | `https://openrouter.ai/api/v1` | `openai/gpt-4o-mini` | 单 Key 聚合多家主流大模型 |
| **硅基流动 (SiliconFlow)** | `https://api.siliconflow.cn/v1` | `Qwen/Qwen2.5-72B-Instruct` | 国内直连速度快，支持 SenseVoice 语音转写 |
| **通义千问 (DashScope)** | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `qwen-plus` | 阿里云百炼 OpenAI 兼容模式 |
| **自定义兼容接口** | 任意 OpenAI 兼容 `/v1` 地址 | 自定义填写 | 支持私有部署、Ollama 反代或中转站 |

</details>

### 3. 开始每日 15 分钟外贸实战

| 模块 | 核心用法 |
| --- | --- |
| **30天路线图** | 按 4 周 30 天顺序打卡，查看每日大货避坑点，一键直达对应术语分类与 AI 对练场景 |
| **术语与面料库** | 覆盖 9 大品类 95+ 双语词卡，支持全文检索、跨分类匹配提示、14 个高频标签、TTS 朗读与顶部 AI 生成新词卡 |
| **AI 买家对练** | 11 个真实高压外贸场景 + 自定义场景生成器；6 阶段谈判进度条、AI 教练评分与翠绿色地道改写句、全程 3 条可选回复锦囊（支持提词卡跟读与 WAV/免费语音输入） |
| **询盘解码台** | 粘贴客户英文询盘自动提炼双语规格表、橙色高亮「需确认项」、风险预警与英文回复草稿；Tab 2 提供 6 大品类接单核对清单 |
| **快查词典抽屉** | 点击右上角随时呼出，任意中英文词汇即查 IPA、外贸语境与例句，支持一键收录词库 |
| **复习与备份** | 全部 / 已收藏 / 未掌握双向 3D 翻转闪卡、我的外贸地道表达本、无密钥 JSON 导出/导入 |

---

## 本地运行与自主部署 (Self-Hosting & Development)

如果你想在本地二次开发，或 Fork 到自己的 GitHub / Cloudflare Pages / Vercel 部署：

```sh
git clone https://github.com/nathaliechoi/skyloom.git
cd skyloom
npm install
npm run dev      # 启动本地开发服务器
npm run build    # TypeScript 检查并构建生产包至 dist/
```

仓库已内置：
- `vite.config.ts`：`base: './'`，兼容任意子路径静态托管。
- `.github/workflows/deploy-pages.yml`：推送至 `main` 分支自动构建并部署到 GitHub Pages（在仓库 `Settings → Pages → Source` 选择 `GitHub Actions` 即可）。

---

## 安全与隐私 (Security & Privacy)

本项目遵循 **零后端、零内置密钥、本地隔离存储** 原则（详见 [SECURITY.md](SECURITY.md)）：

- **密钥隔离**：API Key 仅保存在本机浏览器 `localStorage` 的 `skyloom_api_config_v1` 中，由浏览器直连你选择的 AI 服务商，绝不经过作者服务器。
- **备份脱敏**：学习进度保存在 `skyloom_apparel_trade_progress_v1`，在「复习与备份」导出的 JSON 文件**绝不包含任何 API Key**，可安全跨设备迁移。
- **使用建议**：建议在各 AI 平台申请设有限额的子 Key 使用；在公共电脑用完后请点「配置 API → 清除密钥」；解码真实客户询盘前建议先脱敏公司名、邮箱与账号信息。

---

## 常见问题排查 (Troubleshooting)

- **点击录音没有反应 / 提示无权限**：浏览器仅在 **HTTPS** 网址（如 GitHub Pages）或 `localhost` 下允许调用麦克风。请确认网址以 `https://` 开头，并在手机浏览器设置中允许麦克风权限。
- **WAV 录音后提示服务商不支持转写**：部分纯文本接口（如 DeepSeek）不提供 `/audio/transcriptions` 端点；此时请直接点击输入框上方的 **「免费语音识别（英文听写）」**（调用浏览器原生 Web Speech API，完全免费）。
- **测试连接报 401 / 404 / CORS 错误**：请检查 API Key 是否多复制了空格、账户是否有余额、Base URL 是否以 `/v1`（或服务商要求的兼容路径）结尾，以及模型名称拼写是否正确。
- **换手机或清理浏览器缓存后进度丢失**：所有数据保存在本地浏览器，建议每周在「复习与备份」导出一次 JSON 文件存至网盘或微信文件传输助手，换设备后一键导入即可恢复。

---

## 免责声明 (Disclaimer)

1. **AI 内容仅供参考**：本软件中由第三方大语言模型生成的翻译、外贸回复草稿、核价拆解、工艺建议、风险预警及条款说明仅用于**外贸英文学习与日常沟通参考**，不构成任何法律、财务、税务、报关或质量检验专业意见。
2. **实际业务请以专业核实为准**：真实订单中的 FOB/DDP 报价、海关 HS 编码与最新关税税率、L/C 信用证审证条款、AQL 验货判定、测试标准（ISO/AATCC/IDFB）及合规证书（RDS/GRS/OEKO-TEX 等），请务必由专业跟单/单证/法务人员复核，并与买方及工厂书面确认。因直接使用本工具生成内容导致的商业纠纷、货损或经济损失，作者不承担任何责任。
3. **第三方 API 费用与合规**：本工具为纯前端开源软件，不提供也不代售任何大模型 API 服务。用户自行接入第三方 API 所产生的调用费用、账号安全及服务条款合规均由用户本人承担。

---

## 开源使用准则 (Open-Source Guidelines)

本项目基于 **[MIT License](LICENSE)** 开源。任何个人、外贸团队或企业在使用、Fork、修改或二次部署时，请遵守以下基本准则：

- **允许自由使用与二次开发**：可免费用于个人学习、外贸公司内部培训、二次功能扩展及合规商业部署。
- **必须保留版权与协议声明**：任何公开分发或二次部署的副本，须保留原项目 `LICENSE` 文件及版权声明（`Copyright (c) 2026 nathaliechoi`）。
- **严禁硬编码密钥与恶意篡改**：二次部署时不得在前端源码中暴露个人或他人 API Key，不得添加窃取用户 `localStorage` 密钥的恶意代码。
- **禁止冒充官方与违法用途**：请勿以原作者名义进行欺诈性收费或冒充官方背书，不得将本软件用于任何违反适用法律法规的用途。
- **按“原样”提供 (AS IS)**：本软件按现状开源提供，不附带任何明示或暗示的担保。

---

## 参与贡献 (Contributing)

欢迎外贸同行和开发者一起完善词库、大货避坑经验与实战场景！请查阅 [CONTRIBUTING.md](CONTRIBUTING.md) 或直接提交 [Issue](https://github.com/nathaliechoi/skyloom/issues)。

## License

[MIT](LICENSE) © 2026 nathaliechoi
