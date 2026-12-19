// Main UI controller for MetricLens
import { App } from "./state.js";
import { I18N } from "./i18n.js";
import { renderChartSvg } from "./charts.js";
import { parseUploadedFile } from "./datasets.js";
import { AssistantMount } from "../site.js";

const el = (id) => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function t(key, vars = {}) {
  const dict = I18N[App.page.lang] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function setText(id, text) {
  const node = el(id);
  if (node) node.textContent = text;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function showToast(message, tone = "info") {
  const toast = el("ml-toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = `ml-toast show ${tone}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.className = "ml-toast";
  }, 3400);
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function formatReportMarkdown(report) {
  const lines = [
    `# ${report.brief.title}`,
    "",
    `- **Report ID**: \`${report.reportId}\``,
    `- **Signed By**: ${report.author}`,
    `- **Signed At**: ${report.signedAt}`,
    `- **Dataset**: ${report.dataset.name} (${report.dataset.filteredRows}/${report.dataset.totalRows} rows)`,
    `- **Fingerprint**: \`${report.fingerprint}\``,
    "",
    "## Executive Summary",
    report.brief.summary,
    "",
  ];
  if (report.brief.keyFindings.length) {
    lines.push("## Key Findings");
    for (const f of report.brief.keyFindings) lines.push(`- ${f}`);
    lines.push("");
  }
  if (report.brief.recommendations.length) {
    lines.push("## Recommendations");
    for (const r of report.brief.recommendations) lines.push(`- ${r}`);
    lines.push("");
  }
  const anomalyEntries = Object.entries(report.anomalies);
  if (anomalyEntries.length) {
    lines.push("## Flagged Anomalies");
    for (const [id, info] of anomalyEntries) {
      lines.push(`- \`${id}\` (**${info.severity}**): ${info.reason}`);
    }
    lines.push("");
  }
  if (report.charts.length) {
    lines.push("## Charts Included");
    for (const c of report.charts) {
      lines.push(`- **${c.title}** (\`${c.type}\`)`);
    }
  }
  return lines.join("\n");
}

function renderI18nStatic() {
  document.documentElement.lang = App.page.lang === "zh" ? "zh-CN" : "en";
  setText("brand-subtitle", t("brandSubtitle"));
  setText("spec-badge", t("specBadge"));
  setText("btn-lang", t("langToggle"));
  setText("btn-inspect-spec", t("btnInspectSpec"));
  setText("btn-upload-label", t("btnUploadCsv"));
  setText("btn-reset", t("btnResetWorkspace"));
  setText("dataset-label", t("datasetLabel"));
  setText("privacy-pill", t("privacyPill"));
  setText("demo-banner-title", t("demoBannerTitle"));
  setText("demo-banner-desc", t("demoBannerDesc"));
  setText("demo-btn-funnel", t("demoBtnFunnel"));
  setText("demo-btn-viz", t("demoBtnViz"));
  setText("demo-btn-publish", t("demoBtnPublish"));
  setText("kpi-rows-label", t("kpiRows"));
  setText("kpi-anomalies-label", t("kpiAnomalies"));
  setText("kpi-charts-label", t("kpiCharts"));
  setText("kpi-version-label", t("kpiVersion"));
  setText("kpi-status-label", t("kpiStatus"));
  setText("section-charts-title", t("sectionCharts"));
  setText("section-charts-hint", t("sectionChartsHint"));
  setText("section-brief-title", t("sectionBrief"));
  setText("section-brief-hint", t("sectionBriefHint"));
  setText("btn-publish-manual", t("btnPublishManual"));
  setText("btn-download-json", t("btnDownloadJson"));
  setText("btn-download-md", t("btnDownloadMd"));
  setText("section-table-title", t("sectionTable"));
  const searchEl = el("table-search");
  if (searchEl) searchEl.placeholder = t("searchPlaceholder");
  setText("btn-clear-filters", t("clearFilters"));
  setText("filter-all-btn", t("allRows"));
  setText("filter-flagged-btn", t("flaggedOnly"));
  setText("section-trace-title", t("sectionTrace"));
  setText("section-trace-hint", t("traceHint"));
  setText("btn-clear-trace", t("clearTrace"));
  setText("assistant-heading", t("sectionAssistant"));
  setText("assistant-intro", t("assistantIntro"));
  setText("assistant-privacy-note", t("assistantPrivacyNote"));
  setText("spec-modal-title", t("specModalTitle"));
  setText("spec-tab-manifest", t("specTabManifest"));
  setText("spec-tab-network", t("specTabNetwork"));
  setText("spec-tab-tools", t("specTabTools"));
  setText("spec-close-btn", t("specClose"));
}

function renderDatasetSelector() {
  const select = el("dataset-select");
  if (!select) return;
  const current = App.page.datasetId;
  select.innerHTML = App.page.datasets
    .map(
      (ds) =>
        `<option value="${escapeHtml(ds.id)}" ${ds.id === current ? "selected" : ""}>${escapeHtml(ds.name)}</option>`
    )
    .join("");

  const desc = el("dataset-desc");
  if (desc) {
    const active = App.page.getActiveDataset();
    const localized = I18N[App.page.lang]?.datasetDescriptions?.[active.id];
    desc.textContent = localized || active.description;
  }
}

function renderKpis() {
  const ds = App.page.getActiveDataset();
  const filtered = App.page.getFilteredRows();
  setText("kpi-rows-val", `${filtered.length} / ${ds.rows.length}`);
  setText("kpi-anomalies-val", String(Object.keys(App.page.anomalies).length));
  setText("kpi-charts-val", String(App.page.charts.length));
  setText("kpi-version-val", `v${App.page.version}`);

  const statusNode = el("kpi-status-val");
  if (statusNode) {
    if (App.page.publishedReport) {
      statusNode.textContent = t("statusLocked");
      statusNode.className = "kpi-val status-locked";
    } else if (App.page.brief) {
      statusNode.textContent = t("statusDraft");
      statusNode.className = "kpi-val status-draft";
    } else {
      statusNode.textContent = t("statusNone");
      statusNode.className = "kpi-val";
    }
  }
}

function renderCharts() {
  const grid = el("charts-grid");
  if (!grid) return;
  if (App.page.charts.length === 0) {
    grid.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyCharts"))}</div>`;
    return;
  }
  const labels = I18N[App.page.lang]?.chartTypeLabel || I18N.en.chartTypeLabel;
  grid.innerHTML = App.page.charts
    .map(
      (chart) => `
      <article class="chart-card">
        <div class="chart-card-head">
          <div>
            <span class="chart-type-badge">${escapeHtml(labels[chart.type] || chart.type)}</span>
            <h3>${escapeHtml(chart.title)}</h3>
          </div>
          <button type="button" class="btn-ghost btn-xs" data-remove-chart="${escapeHtml(chart.id)}">${escapeHtml(t("removeChart"))}</button>
        </div>
        <div class="chart-svg-wrap">${renderChartSvg(chart)}</div>
      </article>`
    )
    .join("");

  grid.querySelectorAll("[data-remove-chart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      App.page.removeChartCard(btn.getAttribute("data-remove-chart"));
    });
  });
}

function renderBrief() {
  const container = el("brief-content");
  const publishBtn = el("btn-publish-manual");
  const downloadJsonBtn = el("btn-download-json");
  const downloadMdBtn = el("btn-download-md");
  const lockedBanner = el("published-banner");

  if (!container) return;
  if (!App.page.brief) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyBrief"))}</div>`;
    if (publishBtn) publishBtn.disabled = true;
    if (downloadJsonBtn) downloadJsonBtn.hidden = true;
    if (downloadMdBtn) downloadMdBtn.hidden = true;
    if (lockedBanner) lockedBanner.hidden = true;
    return;
  }

  const b = App.page.brief;
  const findingsHtml = b.keyFindings.length
    ? `<div class="brief-list"><h4>${App.page.lang === "zh" ? "核心发现" : "Key Findings"}</h4><ul>${b.keyFindings
        .map((f) => `<li>${escapeHtml(f)}</li>`)
        .join("")}</ul></div>`
    : "";
  const recHtml = b.recommendations.length
    ? `<div class="brief-list"><h4>${App.page.lang === "zh" ? "行动建议" : "Recommendations"}</h4><ul>${b.recommendations
        .map((r) => `<li>${escapeHtml(r)}</li>`)
        .join("")}</ul></div>`
    : "";

  container.innerHTML = `
    <div class="brief-body">
      <h3>${escapeHtml(b.title)}</h3>
      <p class="brief-summary">${escapeHtml(b.summary)}</p>
      <div class="brief-cols">${findingsHtml}${recHtml}</div>
    </div>`;

  if (publishBtn) publishBtn.disabled = false;
  const isPublished = Boolean(App.page.publishedReport);
  if (downloadJsonBtn) downloadJsonBtn.hidden = !isPublished;
  if (downloadMdBtn) downloadMdBtn.hidden = !isPublished;
  if (lockedBanner) {
    lockedBanner.hidden = !isPublished;
    if (isPublished) {
      lockedBanner.textContent = `${t("publishedBanner")} ${App.page.publishedReport.signedAt} · ID: ${App.page.publishedReport.reportId} · Signed by ${App.page.publishedReport.author}`;
    }
  }
}

function renderTable() {
  const ds = App.page.getActiveDataset();
  const filtered = App.page.getFilteredRows();
  const wrap = el("data-table-wrap");
  const countEl = el("table-count");
  const filtersBar = el("active-filters-bar");
  const filtersChips = el("active-filters-chips");

  if (countEl) {
    countEl.textContent = t("showingRows", { shown: filtered.length, total: ds.rows.length });
  }

  const activeEntries = Object.entries(App.page.filters).filter(([, v]) => v !== "" && v !== null);
  if (filtersBar && filtersChips) {
    filtersBar.hidden = activeEntries.length === 0;
    filtersChips.innerHTML = activeEntries
      .map(
        ([col, val]) => `<span class="filter-chip">${escapeHtml(col)} = ${escapeHtml(val)}</span>`
      )
      .join("");
  }

  const allBtn = el("filter-all-btn");
  const flaggedBtn = el("filter-flagged-btn");
  if (allBtn && flaggedBtn) {
    allBtn.classList.toggle("active", !App.page.flaggedOnly);
    flaggedBtn.classList.toggle("active", App.page.flaggedOnly);
  }

  if (!wrap) return;
  const headerHtml = ds.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("");
  const rowsHtml = filtered
    .slice(0, 60)
    .map((row) => {
      const anomaly = App.page.anomalies[row.row_id];
      const cls = anomaly ? `row-anomaly sev-${anomaly.severity}` : "";
      const cells = ds.columns
        .map((col) => {
          const raw = row[col];
          if (col === "row_id" && anomaly) {
            return `<td><span class="row-id-cell">${escapeHtml(raw)}</span><span class="anomaly-pill ${escapeHtml(anomaly.severity)}" title="${escapeHtml(anomaly.reason)}">${escapeHtml(t("anomalyBadge"))}</span></td>`;
          }
          if (raw === null || raw === undefined) {
            return `<td class="cell-null">NULL</td>`;
          }
          return `<td>${escapeHtml(raw)}</td>`;
        })
        .join("");
      return `<tr class="${cls}" title="${anomaly ? escapeHtml(anomaly.reason) : ""}">${cells}</tr>`;
    })
    .join("");

  wrap.innerHTML = `<table class="ml-table"><thead><tr>${headerHtml}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
}

function renderTrace() {
  const list = el("trace-list");
  if (!list) return;
  if (App.page.trace.length === 0) {
    list.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyTrace"))}</div>`;
    return;
  }
  list.innerHTML = App.page.trace
    .map(
      (item) => `
      <div class="trace-item">
        <span class="trace-time">${escapeHtml(item.timestamp)}</span>
        <span class="effect-pill ${escapeHtml(item.effect)}">${escapeHtml(t(`effect${item.effect[0].toUpperCase()}${item.effect.slice(1)}`))}</span>
        <span class="trace-agent">${escapeHtml(item.agent)}</span>
        <code class="trace-tool">${escapeHtml(item.tool)}</code>
        <span class="trace-summary">${escapeHtml(item.summary)}</span>
      </div>`
    )
    .join("");
}

function renderAll() {
  renderI18nStatic();
  renderDatasetSelector();
  renderKpis();
  renderCharts();
  renderBrief();
  renderTable();
  renderTrace();
}

// ---- Zero-Key Guided Multi-Agent Demo Runner (calls REAL App.page / site-actions handlers!) ----

async function runAuditAndFunnelDemo() {
  const ds = App.page.getActiveDataset();
  showToast(t("demoRunning"), "info");
  App.page.getState();
  App.page.logTrace({
    agent: "analyst_coordinator",
    tool: "website_get_workspace_state",
    effect: "read",
    status: "succeeded",
    summary: `Loaded "${ds.name}" (v${App.page.version}) and delegated audit to data_auditor`,
  });
  await sleep(280);

  if (ds.id === "saas_funnel_q4") {
    App.page.queryDataset({ groupBy: "channel", metricColumn: "cac_usd", agg: "avg" });
    App.page.logTrace({
      agent: "data_auditor",
      tool: "website_query_dataset",
      effect: "read",
      status: "succeeded",
      summary: "Computed avg cac_usd grouped by channel",
    });
    await sleep(300);
    App.page.flagAnomalyRows({
      clearExisting: true,
      items: [
        {
          rowId: "SF-15",
          severity: "high",
          reason: "Tracking spike: 1,180 signups vs ~400 baseline while paid fell to 19; CAC surged to $540.",
        },
        {
          rowId: "SF-21",
          severity: "high",
          reason: "Paid Social NA CAC outlier at $485 (2.5x normal Paid Social range).",
        },
        {
          rowId: "SF-22",
          severity: "medium",
          reason: "Missing value: cac_usd is NULL in Paid Social EU W43.",
        },
      ],
    });
    await sleep(300);
    App.page.addChartCard({
      type: "funnel",
      title: "Q4 Conversion Funnel (Signups → Activated → Paid)",
    });
  } else if (ds.id === "ab_checkout_exp") {
    App.page.flagAnomalyRows({
      clearExisting: true,
      items: [
        { rowId: "AB-08", severity: "high", reason: "Mobile Treatment p95 latency jumped to 1,620ms (+3x vs Control)." },
        { rowId: "AB-16", severity: "high", reason: "Mobile Treatment latency peaked at 1,710ms with lower conversions." },
        { rowId: "AB-12", severity: "medium", reason: "Mobile Treatment revenue dropped vs Control on D03." },
      ],
    });
    await sleep(280);
    App.page.addChartCard({
      type: "bar",
      title: "Total Revenue by Variant",
      groupBy: "variant",
      metricColumn: "revenue_usd",
      agg: "sum",
    });
  } else {
    App.page.flagAnomalyRows({
      clearExisting: true,
      items: [
        { rowId: "EG-08", severity: "high", reason: "Central wind drop (210 MWh) pushed carbon intensity to 388 g/kWh." },
        { rowId: "EG-12", severity: "high", reason: "Peak East demand (1,850 MWh) drove carbon spike to 412 g/kWh." },
      ],
    });
    await sleep(280);
    App.page.addChartCard({
      type: "bar",
      title: "Average Carbon Intensity by Region",
      groupBy: "region",
      metricColumn: "carbon_g_kwh",
      agg: "avg",
    });
  }
  showToast(t("demoDone"), "success");
}

async function runMultiChartDemo() {
  const ds = App.page.getActiveDataset();
  showToast(t("demoRunning"), "info");
  if (ds.id === "saas_funnel_q4") {
    App.page.addChartCard({
      type: "bar",
      title: "Total MRR by Acquisition Channel",
      groupBy: "channel",
      metricColumn: "mrr_usd",
      agg: "sum",
    });
    await sleep(260);
    App.page.addChartCard({
      type: "line",
      title: "Weekly MRR Trend (W40–W45)",
      groupBy: "week",
      metricColumn: "mrr_usd",
      agg: "sum",
    });
    await sleep(260);
    App.page.addChartCard({
      type: "scatter",
      title: "Signups vs CAC Outlier Map",
      xKey: "signups",
      yKey: "cac_usd",
    });
  } else if (ds.id === "ab_checkout_exp") {
    App.page.addChartCard({
      type: "bar",
      title: "Revenue by Device Segment",
      groupBy: "segment",
      metricColumn: "revenue_usd",
      agg: "sum",
    });
    await sleep(260);
    App.page.addChartCard({
      type: "scatter",
      title: "p95 Latency vs Conversions",
      xKey: "p95_latency_ms",
      yKey: "conversions",
    });
  } else {
    App.page.addChartCard({
      type: "line",
      title: "Weekly Demand Trend (MWh)",
      groupBy: "week",
      metricColumn: "demand_mwh",
      agg: "sum",
    });
    await sleep(260);
    App.page.addChartCard({
      type: "scatter",
      title: "Wind Generation vs Carbon Intensity",
      xKey: "wind_mwh",
      yKey: "carbon_g_kwh",
    });
  }
  showToast(t("demoDone"), "success");
}

async function openPublishConfirmation({ authorName = "MetricLens Analyst" } = {}) {
  const check = App.page.checkPublishReport({
    authorName,
    expectedVersion: App.page.version,
  });
  if (!check.ok) {
    showToast(check.reason, "error");
    return false;
  }
  const content = {
    title: t("manualConfirmTitle"),
    sentence: t("manualConfirmSentence"),
    confirm: t("manualConfirmBtn"),
    decline: t("manualDeclineBtn"),
    details: {
      Dataset: check.datasetName,
      "Brief title": check.briefTitle,
      Charts: check.chartCount,
      "Flagged anomalies": check.anomalyCount,
      "Signed by": check.authorName,
      "State version": check.version,
    },
    exact: `publish_signed_report on ${window.location.origin} (irreversible)\n${JSON.stringify(
      { authorName: check.authorName, expectedVersion: check.version },
      null,
      2
    )}`,
  };
  const confirmed = await new Promise((resolve) => AssistantMount.openDialog(content, resolve));
  if (!confirmed) {
    App.page.logTrace({
      agent: "report_editor",
      tool: "website_publish_signed_report",
      effect: "irreversible",
      status: "cancelled",
      summary: "Cancelled by user confirmation gate — no state changed",
    });
    showToast(t("demoCancelled"), "info");
    return false;
  }
  const result = App.page.publishSignedReport({
    authorName: check.authorName,
    expectedVersion: check.version,
  });
  if (!result.ok) {
    showToast(result.reason, "error");
    return false;
  }
  showToast(`Locked & signed report ${result.reportId}`, "success");
  return true;
}

async function runDraftAndPublishDemo() {
  const ds = App.page.getActiveDataset();
  const anomalyCount = Object.keys(App.page.anomalies).length;
  if (anomalyCount === 0) {
    await runAuditAndFunnelDemo();
    await sleep(250);
  }
  if (ds.id === "saas_funnel_q4") {
    const channelMrr = App.page.queryDataset({ groupBy: "channel", metricColumn: "mrr_usd", agg: "sum" });
    const summaryText = channelMrr.ok
      ? channelMrr.results.map((r) => `${r.group}: $${r.value.toLocaleString()}`).join(" | ")
      : "Channel MRR computed locally.";
    App.page.draftExecutiveBrief({
      title: "Q4 SaaS Funnel Diagnostic & Budget Reallocation Brief",
      summary: `Zero-upload browser audit across ${ds.rows.length} rows identified ${Object.keys(App.page.anomalies).length} data anomalies. Total MRR by channel — ${summaryText}. Organic Search and Partner Referral deliver the strongest unit economics while Paid Social shows severe CAC spikes.`,
      keyFindings: [
        "SF-15 (W42 Paid Social NA) shows a 1,180 signup tracking spike with only 19 paid conversions ($540 CAC).",
        "SF-21 (W43 Paid Social NA) reached $485 CAC — more than 2.5x normal Paid Social levels.",
        "SF-22 (W43 Paid Social EU) is missing cac_usd and requires ETL backfill before Q4 close.",
        "Organic Search remains the highest-MRR, lowest-CAC acquisition channel.",
      ],
      recommendations: [
        "Audit W42 Paid Social NA tracking pixels and filter bot traffic from cohort attribution.",
        "Cap Paid Social NA spend pending creative refresh and shift 20% budget toward Partner Referral.",
        "Backfill missing cac_usd for SF-22 before locking board finance reporting.",
      ],
    });
  } else {
    const metrics = App.page.computeSummary(App.page.getFilteredRows());
    const firstMetric = Object.keys(metrics)[0];
    const m = metrics[firstMetric];
    App.page.draftExecutiveBrief({
      title: `${ds.name} — Multi-Agent Executive Brief`,
      summary: `Analyzed ${ds.rows.length} rows locally in the browser with ${Object.keys(App.page.anomalies).length} flagged anomalies. ${firstMetric ? `Baseline ${firstMetric}: sum=${m.sum}, avg=${m.avg}, max=${m.max}.` : ""}`,
      keyFindings: Object.entries(App.page.anomalies)
        .slice(0, 4)
        .map(([id, info]) => `${id} (${info.severity}): ${info.reason}`),
      recommendations: [
        "Investigate high-severity flagged rows before rolling out broad changes.",
        "Export this signed snapshot locally for auditability.",
      ],
    });
  }
  await sleep(280);
  await openPublishConfirmation({ authorName: "MetricLens Demo Reviewer" });
}

// ---- Spec Inspector Modal ----
let specCache = { manifest: null, network: null };

async function openSpecModal(initialTab = "manifest") {
  const modal = el("spec-modal");
  if (!modal) return;
  if (!specCache.manifest) {
    try {
      const [mRes, nRes] = await Promise.all([
        fetch("./agent-manifest.json"),
        fetch("./metriclens.network.json"),
      ]);
      specCache.manifest = await mRes.json();
      specCache.network = await nRes.json();
    } catch (err) {
      showToast(`Failed to load spec JSON: ${err.message}`, "error");
    }
  }
  switchSpecTab(initialTab);
  modal.showModal();
}

function switchSpecTab(tab) {
  ["manifest", "network", "tools"].forEach((name) => {
    el(`spec-tab-${name}`)?.classList.toggle("active", name === tab);
  });
  const body = el("spec-modal-body");
  if (!body) return;
  if (tab === "manifest") {
    body.innerHTML = `<pre class="spec-pre">${escapeHtml(JSON.stringify(specCache.manifest, null, 2))}</pre>`;
  } else if (tab === "network") {
    body.innerHTML = `<pre class="spec-pre">${escapeHtml(JSON.stringify(specCache.network, null, 2))}</pre>`;
  } else {
    const tools = [
      { name: "website_get_workspace_state", effect: "read", agent: "all agents", desc: "Reads dataset schema, KPIs, filters, charts, anomalies, and state version." },
      { name: "website_query_dataset", effect: "read", agent: "data_auditor", desc: "Runs in-browser filtering, groupBy, and numeric aggregations." },
      { name: "website_apply_filters", effect: "write", agent: "data_auditor", desc: "Applies or clears column filters on the live workspace." },
      { name: "website_flag_anomaly_rows", effect: "write", agent: "data_auditor", desc: "Highlights anomalous row_id entries with severity and reason." },
      { name: "website_add_chart_card", effect: "write", agent: "viz_architect", desc: "Mounts bar, line, scatter, or funnel SVG chart cards on the canvas." },
      { name: "website_draft_executive_brief", effect: "write", agent: "report_editor", desc: "Writes or updates the grounded executive brief." },
      { name: "website_publish_signed_report", effect: "irreversible", agent: "report_editor", desc: "Pauses for explicit user confirmation, then locks a signed snapshot." },
    ];
    body.innerHTML = `<table class="ml-table"><thead><tr><th>Tool</th><th>Effect</th><th>Agent</th><th>Description</th></tr></thead><tbody>${tools
      .map(
        (row) => `<tr><td><code>${escapeHtml(row.name)}</code></td><td><span class="effect-pill ${row.effect}">${row.effect}</span></td><td>${escapeHtml(row.agent)}</td><td>${escapeHtml(row.desc)}</td></tr>`
      )
      .join("")}</tbody></table>`;
  }
}

function wireEvents() {
  el("btn-lang")?.addEventListener("click", () => {
    App.page.setLang(App.page.lang === "en" ? "zh" : "en");
  });

  el("dataset-select")?.addEventListener("change", (e) => {
    App.page.setDataset(e.target.value);
  });

  el("btn-reset")?.addEventListener("click", () => {
    App.page.reset(App.page.datasetId);
    showToast("Workspace reset", "info");
  });

  el("file-upload-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const dataset = parseUploadedFile(file.name, text);
      App.page.addCustomDataset(dataset);
      showToast(t("uploadSuccess", { name: dataset.name, count: dataset.rows.length }), "success");
    } catch (err) {
      showToast(t("uploadError", { error: err.message }), "error");
    } finally {
      e.target.value = "";
    }
  });

  el("demo-btn-funnel")?.addEventListener("click", runAuditAndFunnelDemo);
  el("demo-btn-viz")?.addEventListener("click", runMultiChartDemo);
  el("demo-btn-publish")?.addEventListener("click", runDraftAndPublishDemo);

  el("btn-publish-manual")?.addEventListener("click", () => openPublishConfirmation());
  el("btn-download-json")?.addEventListener("click", () => {
    if (!App.page.publishedReport) return;
    downloadFile(
      `${App.page.publishedReport.reportId}.json`,
      JSON.stringify(App.page.publishedReport, null, 2),
      "application/json"
    );
  });
  el("btn-download-md")?.addEventListener("click", () => {
    if (!App.page.publishedReport) return;
    downloadFile(
      `${App.page.publishedReport.reportId}.md`,
      formatReportMarkdown(App.page.publishedReport),
      "text/markdown"
    );
  });

  el("table-search")?.addEventListener("input", (e) => {
    App.page.setSearch(e.target.value);
  });
  el("btn-clear-filters")?.addEventListener("click", () => {
    App.page.applyFilters({ clear: true });
  });
  el("filter-all-btn")?.addEventListener("click", () => App.page.setFlaggedOnly(false));
  el("filter-flagged-btn")?.addEventListener("click", () => App.page.setFlaggedOnly(true));
  el("btn-clear-trace")?.addEventListener("click", () => App.page.clearTrace());

  el("btn-inspect-spec")?.addEventListener("click", () => openSpecModal("manifest"));
  el("spec-close-btn")?.addEventListener("click", () => el("spec-modal")?.close());
  el("spec-tab-manifest")?.addEventListener("click", () => switchSpecTab("manifest"));
  el("spec-tab-network")?.addEventListener("click", () => switchSpecTab("network"));
  el("spec-tab-tools")?.addEventListener("click", () => switchSpecTab("tools"));
}

App.page.subscribe(renderAll);
wireEvents();
renderAll();
