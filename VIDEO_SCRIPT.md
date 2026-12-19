# MetricLens — Screen Recording Voiceover Script (≤ 2:00)

> **Devpost Hard Rules Checklist (DO NOT SKIP)**:
> - **Strictly ≤ 2 minutes** (target: **1:50 – 1:55**).
> - **Real human voice narration ONLY** — AI-generated TTS voiceovers are explicitly prohibited.
> - **No copyrighted background music** (quiet room or no music is best).
> - Show the **live browser page** running end-to-end.
> - Upload publicly to **YouTube** and paste the link into Devpost.

---

## English Voiceover Script (Primary — ~1:52 total)

| Time | On-Screen Action | Spoken Narration (Read Naturally) |
| :--- | :--- | :--- |
| **0:00 – 0:15** | Open `https://lajoyazyh.github.io/metriclens/` at 100% zoom. Briefly hover the header badge `OAW MVP 0.3` and the green `100% Local Data · Zero Server Upload` pill. | "Hi, I'm the creator of **MetricLens** — a zero-upload, browser-native multi-agent analytics workbench built for the Open Agentic Web Challenge. Everything you're about to see runs strictly inside the browser with no backend server and no data leaving your machine." |
| **0:15 – 0:30** | Click **Inspect Spec & Trace**. Quickly switch tabs: `agent-manifest.json` → `metriclens.network.json` → `Registered agentTools`, then close. | "MetricLens conforms to Open Agentic Web MVP 0.3. It publishes a public `agent-manifest.json`, a declarative four-agent network compiled from HOCON, and seven typed `actions.agentTools` split across read, write, and irreversible effects." |
| **0:30 – 0:52** | Click **Audit Anomalies + Funnel**. Scroll down briefly to show highlighted rows `SF-15`, `SF-21`, and `SF-22` (`NULL`), plus the live funnel chart and the Trace log. | "To let anyone try it immediately without an API key, I'll click **Audit Anomalies + Funnel**. Behind the scenes, the coordinator reads workspace state, `data_auditor` queries aggregations and flags three real anomalies in the table — a tracking spike, a CAC outlier, and a missing value — and `viz_architect` mounts an interactive conversion funnel." |
| **0:52 – 1:12** | Click **Build Multi-Chart View**. Hover over a bar in the MRR chart and a red anomaly dot in the Scatter chart. | "Next, **Build Multi-Chart View** adds bar, line, and scatter charts rendered as crisp local SVG — notice how the flagged anomalies automatically appear in red on the scatter plot. Every tool call is logged live in the trace panel below." |
| **1:12 – 1:35** | Click **Draft & Publish Report (Confirm Gate)**. Pause when the confirmation modal appears, click `Technical details` briefly, then click **Lock & sign report**. Point to the green signed banner and Download JSON/Markdown buttons. | "Now let's watch the safety boundary. `report_editor` drafts a grounded executive brief, and then proposes `publish_signed_report` — marked **irreversible**. The browser pauses execution, validates the state version, and requires my explicit confirmation before locking the signed snapshot and enabling local JSON and Markdown export." |
| **1:35 – 1:52** | Scroll down to the **MetricLens AI Assistant (BYOK · Official nsDeploy Runtime)** section. Briefly point at the agent panel and **AI model settings**. Toggle `中文` / `EN` quickly at the end (optional). | "Below the canvas sits the official patched `nsDeploy` browser runtime, ready for live BYOK inference with your own API key — plus full English and Chinese support. Zero uploads, portable multi-agent JSON, and real human-in-the-loop safety. Thanks for watching!" |

---

## 中文参考对照（便于练习节奏）

- **0:00 – 0:15**：介绍 MetricLens 是符合 Open Agentic Web MVP 0.3 的零上传纯前端多 Agent 数据分析工作台，无后端服务器。
- **0:15 – 0:30**：打开规范检查器，展示 `agent-manifest.json`、`metriclens.network.json` 和三级 `actions.agentTools`（read / write / irreversible）。
- **0:30 – 0:52**：点击 **Audit Anomalies + Funnel**，展示 4 个 Agent 协作标记异常行 `SF-15`、`SF-21`、`SF-22` 并生成漏斗图与实时追踪日志。
- **0:52 – 1:12**：点击 **Build Multi-Chart View**，悬停展示柱状/折线/散点图与异常红点。
- **1:12 – 1:35**：点击 **Draft & Publish Report**，重点展示不可逆确认弹窗（`Technical details`），点击确认后展示签名快照与本地导出。
- **1:35 – 1:52**：滑到底部展示官方 `nsDeploy` BYOK 实时运行时与中英文切换，收尾致谢。
