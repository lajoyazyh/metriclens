# Devpost Submission Draft — MetricLens

## Project Title
**MetricLens**

## Tagline (Short Description)
Zero-upload, browser-native multi-agent analytics workbench conforming to Open Agentic Web MVP 0.3 — audit anomalies, build interactive charts, and lock signed reports locally.

## Links
- **Live URL**: https://lajoyazyh.github.io/metriclens/
- **GitHub Repository**: https://github.com/lajoyazyh/metriclens
- **Agent Manifest**: https://lajoyazyh.github.io/metriclens/agent-manifest.json
- **Network JSON**: https://lajoyazyh.github.io/metriclens/metriclens.network.json

---

## Inspiration
Teams constantly want to inspect CSV/JSON datasets, catch tracking anomalies, build quick visuals, and share executive summaries — without uploading sensitive data to yet another cloud backend. The Open Agentic Web MVP 0.3 specification showed how a portable multi-agent network can run directly inside an ordinary browser using declarative JSON, CORS, and explicit `actions.agentTools` safety boundaries.

## What it does
**MetricLens** is a 100% static, zero-backend analytical studio where a 4-agent team operates directly on local browser data:
- **`analyst_coordinator`** *(front agent)* routes goals and synthesizes grounded responses.
- **`data_auditor`** queries aggregations, applies workspace filters, detects outliers/missing values, and flags anomalous rows right inside the Data Explorer table.
- **`viz_architect`** dynamically builds interactive SVG `bar`, `line`, `scatter`, and `funnel` chart cards on the canvas.
- **`report_editor`** drafts a grounded Executive Brief and locks a timestamped, signed report snapshot (`publish_signed_report`) only after explicit human confirmation, then enables local JSON/Markdown export.

Judges can test immediately using **Quick Demo (No API Key Needed)** buttons — which execute the real `site-actions.js` handlers and log every tool call — or scroll down to the embedded official **nsDeploy** browser runtime to run the 4-agent network live with their own BYOK API key.

## How we built it
- **Spec-first architecture**: Authored `metriclens.hocon` and compiled it using the official `skills/agentify-website/scripts/build_network.mjs` to produce `metriclens.network.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, and `bridge/action-bridge.html`.
- **Official browser runtime**: Vendored `cognizant-ai-labs/agentic-web`'s patched `nsDeploy` runtime unchanged in `runtime/` and mounted it in `site.js` with a custom human-in-the-loop confirmation dialog and preflight state-version check (`checkPublishReport`).
- **Zero-bundler frontend**: Pure ES Modules (`index.html`, `styles.css`, `js/state.js`, `js/datasets.js`, `js/charts.js`, `js/i18n.js`, `js/app.js`), featuring 3 realistic built-in datasets, local CSV/JSON file upload, dependency-free SVG charts, instant EN/中文 switching, and a built-in Spec & Trace Inspector modal.

## Challenges we ran into
- Ensuring the single source of truth for workspace state between manual page controls and `site-actions.js` (solved by sharing one ES module `js/state.js`).
- Aligning exact `build_network.mjs` rules so every agent lists only the `website_*` toolbox tools it actually calls, without any leaked references or hardcoded `demo_mode`.
- Designing an irreversible confirmation gate that prevents stale-version commits and never asks twice in chat vs. browser dialog.

## Accomplishments that we're proud of
- Passed `build_network.mjs` with **0 errors and 0 warnings**.
- Passed `check_partner.mjs` and all Stage 1 checks (`S1`, `M1–M5`, `L1`, `N1–N12`, `F1`, `R1`) in `conformance/check_site.mjs`.
- Delivered a cohesive, high-contrast analytical product experience rather than a bare chat box, with zero backend cost and strict client-side privacy.

## What we learned
Declarative multi-agent networks paired with typed `read` / `write` / `irreversible` site actions make browser-native AI dramatically more inspectable, portable, and trustworthy than opaque server-side agents.

## What's next
- Optional cross-site peer agent integration (`allowed_peers`) to compare local SaaS metrics against public industry benchmark agent sites.
- Additional statistical anomaly detectors (IQR, z-score, seasonal decomposition) exposed as pure client-side `query_dataset` options.
- Richer chart export (SVG/PNG download) alongside JSON/Markdown report snapshots.

## Built With
`javascript` `html5` `css3` `svg` `open-agentic-web` `neuro-san` `hocon` `nsdeploy` `github-pages` `byok`

## Screenshot Checklist for Devpost
1. **Hero Workspace**: Top header + Quick Demo bar + KPI strip + Chart Canvas (`Audit Anomalies + Funnel` + `Build Multi-Chart View` clicked).
2. **Flagged Anomalies Table**: Data Explorer scrolled to show `SF-15`, `SF-21`, `SF-22` highlighted with severity pills and `NULL` badge.
3. **Irreversible Confirmation Gate**: Modal dialog showing `Lock and sign this executive report?` with Technical Details expanded.
4. **Spec Inspector & Trace**: `Inspect Spec & Trace` modal showing `agent-manifest.json` or Registered `agentTools`.
5. **Official nsDeploy Runtime**: Bottom Assistant panel showing the connected 4-agent network and BYOK settings panel.
