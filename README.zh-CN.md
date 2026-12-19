[English](./README.md) | [简体中文](./README.zh-CN.md)

# MetricLens

**面向 [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) 打造的零上传、浏览器端原生多 Agent 数据分析与实验台。**

- **在线演示（GitHub Pages）**：https://lajoyazyh.github.io/metriclens/
- **Agent Manifest 清单**：https://lajoyazyh.github.io/metriclens/agent-manifest.json
- **可移植网络定义 JSON**：https://lajoyazyh.github.io/metriclens/metriclens.network.json
- **规范兼容**：Open Agentic Web MVP Profile 0.3（`cognizant-ai-labs/agentic-web`）
- **界面语言**：默认英文，右上角一键切换简体中文

---

## 核心特色

- **100% 纯前端零上传**：内置 3 份真实场景数据集（Q4 SaaS 增长漏斗、结账 A/B 实验、清洁能源电网调度），同时支持在浏览器本地导入 CSV/JSON 文件。
- **完整 4 Agent 协作网络**：基于官方 `metriclens.hocon` 编译为纯声明式 `metriclens.network.json`：
  - `analyst_coordinator`（入口协调者）
  - `data_auditor`（数据审计、聚合查询、筛选与异常标记）
  - `viz_architect`（动态生成交互式 SVG 柱状/折线/散点/漏斗图）
  - `report_editor`（撰写决策简报并执行不可逆签名锁定）
- **三级 `actions.agentTools` 闭环**：完整覆盖 `read` / `write` / `irreversible`，其中 `publish_signed_report` 配备版本校验与显式用户确认门（Confirm Gate），可导出本地 JSON 与 Markdown 快照。
- **零 Key 一键演示 + 官方 BYOK 实时模式**：页面顶部提供无需 API Key 的 Quick Demo 按钮（直接调用真实 `site-actions.js` 工具并实时展示追踪日志）；下方完整挂载官方 `nsDeploy` 浏览器运行时，填入自有 Key 即可实时体验多 Agent 对话与工具调用。
- **内置规范检查器**：点击顶部 **Inspect Spec & Trace** 可随时查看 `agent-manifest.json`、`metriclens.network.json` 与全部已注册 `agentTools`。

---

## 本地运行与合规性检查

无需构建打包，使用支持 CORS 的静态服务器启动即可：

```bash
node <path-to-agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --port 8187
# 打开 http://localhost:8187
```

规范校验：

```bash
node <path-to-agentic-web>/skills/agentify-website/scripts/build_network.mjs metriclens.hocon --manifest agent-manifest.json --check
node <path-to-agentic-web>/conformance/check_site.mjs https://lajoyazyh.github.io/metriclens/metriclens
```

---

## 隐私与安全说明

- 所有数据与上传文件仅在浏览器内存处理，不上传任何自建服务器。
- 在 BYOK 实时模式下，API Key 仅保存在浏览器本地，不会写入 URL、manifest、网络定义或追踪日志。
- 不可逆操作 `publish_signed_report` 在执行前必须通过预检与显式用户确认弹窗。

## 开源许可与致谢

- MetricLens 自有代码采用 [MIT License](./LICENSE) © 2026 `lajoyazyh`。
- `runtime/` 目录原样引用自 [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web)（基于 `cognizant-ai-labs/nsdeploy`，Apache-2.0，详见 `runtime/LICENSE.txt`）。
