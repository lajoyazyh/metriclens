// Shared reactive workspace state for MetricLens (used by both UI and site-actions.js)
// Keeping one single ES module guarantees zero duplicate state between page buttons and agents.
import { BUILTIN_DATASETS } from "./datasets.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

class WorkspaceStore {
  constructor() {
    this.datasets = BUILTIN_DATASETS.map((d) => clone(d));
    this.listeners = new Set();
    this.lang = "en";
    this.search = "";
    this.flaggedOnly = false;
    this.reset(this.datasets[0].id);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      fn(this);
    }
  }

  reset(datasetId) {
    const target = this.datasets.find((d) => d.id === datasetId) || this.datasets[0];
    this.datasetId = target.id;
    this.version = 1;
    this.filters = {};
    this.anomalies = {}; // { [row_id]: { severity, reason } }
    this.charts = [];
    this.brief = null;
    this.publishedReport = null;
    this.trace = [];
    this.search = "";
    this.flaggedOnly = false;
    this.emit();
  }

  addCustomDataset(dataset) {
    this.datasets.push(dataset);
    this.reset(dataset.id);
    this.logTrace({
      agent: "workspace",
      tool: "local_upload",
      effect: "write",
      status: "succeeded",
      summary: `Loaded ${dataset.name} (${dataset.rows.length} rows) locally`,
    });
  }

  setDataset(datasetId) {
    if (!this.datasets.some((d) => d.id === datasetId)) return;
    this.reset(datasetId);
  }

  setLang(lang) {
    this.lang = lang === "zh" ? "zh" : "en";
    this.emit();
  }

  setSearch(text) {
    this.search = String(text || "");
    this.emit();
  }

  setFlaggedOnly(flag) {
    this.flaggedOnly = Boolean(flag);
    this.emit();
  }

  getActiveDataset() {
    return this.datasets.find((d) => d.id === this.datasetId) || this.datasets[0];
  }

  getFilteredRows() {
    const ds = this.getActiveDataset();
    return ds.rows.filter((row) => {
      for (const [col, val] of Object.entries(this.filters)) {
        if (val === null || val === undefined || val === "") continue;
        if (String(row[col]) !== String(val)) return false;
      }
      if (this.flaggedOnly && !this.anomalies[row.row_id]) return false;
      if (this.search.trim() !== "") {
        const needle = this.search.trim().toLowerCase();
        const hay = Object.values(row).join(" ").toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }

  computeSummary(rows) {
    const ds = this.getActiveDataset();
    const metrics = {};
    for (const col of ds.numericColumns) {
      const nums = rows.map((r) => r[col]).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (nums.length > 0) {
        const sum = nums.reduce((a, b) => a + b, 0);
        metrics[col] = {
          count: nums.length,
          missing: rows.length - nums.length,
          sum: round2(sum),
          avg: round2(sum / nums.length),
          min: round2(Math.min(...nums)),
          max: round2(Math.max(...nums)),
        };
      }
    }
    return metrics;
  }

  logTrace(entry) {
    this.trace.unshift({
      id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString().slice(11, 19),
      ...entry,
    });
    if (this.trace.length > 40) {
      this.trace.length = 40;
    }
    this.emit();
  }

  clearTrace() {
    this.trace = [];
    this.emit();
  }

  // ---- Action methods shared by UI and site-actions.js ----

  getState() {
    const ds = this.getActiveDataset();
    const filtered = this.getFilteredRows();
    const state = {
      datasetId: ds.id,
      datasetName: ds.name,
      description: ds.description,
      version: this.version,
      columns: ds.columns,
      numericColumns: ds.numericColumns,
      categoryColumns: ds.categoryColumns,
      totalRows: ds.rows.length,
      filteredRows: filtered.length,
      activeFilters: clone(this.filters),
      metricsSummary: this.computeSummary(filtered),
      chartCount: this.charts.length,
      charts: this.charts.map((c) => ({ id: c.id, type: c.type, title: c.title })),
      anomalyCount: Object.keys(this.anomalies).length,
      anomalies: clone(this.anomalies),
      hasBrief: Boolean(this.brief),
      briefTitle: this.brief ? this.brief.title : null,
      publishedReport: this.publishedReport
        ? {
            reportId: this.publishedReport.reportId,
            signedAt: this.publishedReport.signedAt,
            author: this.publishedReport.author,
          }
        : null,
      sampleRows: filtered.slice(0, 6),
    };
    return state;
  }

  queryDataset({ filterColumn, filterValue, groupBy, metricColumn, agg = "sum" } = {}) {
    const ds = this.getActiveDataset();
    let rows = ds.rows.slice();
    if (filterColumn && filterValue !== undefined && filterValue !== "") {
      if (!ds.columns.includes(filterColumn)) {
        return { ok: false, reason: `Unknown column "${filterColumn}". Available: ${ds.columns.join(", ")}` };
      }
      rows = rows.filter((r) => String(r[filterColumn]) === String(filterValue));
    }

    if (metricColumn && !ds.columns.includes(metricColumn)) {
      return { ok: false, reason: `Unknown metric column "${metricColumn}".` };
    }

    const validAggs = ["sum", "avg", "count", "min", "max"];
    const op = validAggs.includes(agg) ? agg : "sum";

    const computeAgg = (bucket) => {
      if (op === "count" || !metricColumn) return bucket.length;
      const nums = bucket.map((r) => r[metricColumn]).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (nums.length === 0) return 0;
      if (op === "sum") return round2(nums.reduce((a, b) => a + b, 0));
      if (op === "avg") return round2(nums.reduce((a, b) => a + b, 0) / nums.length);
      if (op === "min") return round2(Math.min(...nums));
      return round2(Math.max(...nums));
    };

    if (groupBy) {
      if (!ds.columns.includes(groupBy)) {
        return { ok: false, reason: `Unknown groupBy column "${groupBy}".` };
      }
      const groups = new Map();
      for (const row of rows) {
        const key = String(row[groupBy] ?? "Unknown");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      const results = Array.from(groups.entries()).map(([group, bucket]) => ({
        group,
        rows: bucket.length,
        value: computeAgg(bucket),
      }));
      return {
        ok: true,
        datasetId: ds.id,
        rowCount: rows.length,
        groupBy,
        metricColumn: metricColumn || null,
        agg: op,
        results,
      };
    }

    return {
      ok: true,
      datasetId: ds.id,
      rowCount: rows.length,
      metricColumn: metricColumn || null,
      agg: op,
      value: computeAgg(rows),
      sampleRows: rows.slice(0, 12),
    };
  }

  applyFilters({ filters = {}, clear = false } = {}) {
    const ds = this.getActiveDataset();
    if (clear) {
      this.filters = {};
    } else {
      const next = { ...this.filters };
      for (const [col, val] of Object.entries(filters)) {
        if (!ds.columns.includes(col)) {
          return { ok: false, reason: `Unknown column "${col}". Available: ${ds.columns.join(", ")}` };
        }
        if (val === null || val === "" || val === undefined) {
          delete next[col];
        } else {
          next[col] = String(val);
        }
      }
      this.filters = next;
    }
    this.version += 1;
    const filteredCount = this.getFilteredRows().length;
    this.logTrace({
      agent: "data_auditor",
      tool: "website_apply_filters",
      effect: "write",
      status: "succeeded",
      summary: clear ? "Cleared all filters" : `Filters applied → ${filteredCount} rows match`,
    });
    this.emit();
    return {
      ok: true,
      version: this.version,
      activeFilters: clone(this.filters),
      filteredRows: filteredCount,
    };
  }

  addChartCard({ type = "bar", title, groupBy, metricColumn, xKey, yKey, agg = "sum" } = {}) {
    const ds = this.getActiveDataset();
    const allowedTypes = ["bar", "line", "scatter", "funnel"];
    if (!allowedTypes.includes(type)) {
      return { ok: false, reason: `Unsupported chart type "${type}". Choose one of: ${allowedTypes.join(", ")}` };
    }
    const rows = this.getFilteredRows();
    let data = [];
    let resolvedX = xKey || groupBy || ds.categoryColumns[0];
    let resolvedY = yKey || metricColumn || ds.numericColumns[0];

    if (type === "funnel") {
      const stageCols = ds.numericColumns.slice(0, 3);
      if (stageCols.length < 2) {
        return { ok: false, reason: "Funnel chart requires at least 2 numeric stage columns." };
      }
      data = stageCols.map((col) => ({
        label: col,
        value: round2(
          rows.reduce((acc, r) => acc + (typeof r[col] === "number" ? r[col] : 0), 0)
        ),
      }));
    } else if (type === "scatter") {
      if (!ds.numericColumns.includes(resolvedX) || !ds.numericColumns.includes(resolvedY)) {
        resolvedX = ds.numericColumns[0];
        resolvedY = ds.numericColumns[1] || ds.numericColumns[0];
      }
      data = rows
        .filter((r) => typeof r[resolvedX] === "number" && typeof r[resolvedY] === "number")
        .map((r) => ({
          x: r[resolvedX],
          y: r[resolvedY],
          label: r.row_id,
          flagged: Boolean(this.anomalies[r.row_id]),
        }));
    } else {
      const gCol = ds.columns.includes(resolvedX) ? resolvedX : ds.categoryColumns[0];
      const mCol = ds.numericColumns.includes(resolvedY) ? resolvedY : ds.numericColumns[0];
      const queryRes = this.queryDataset({ groupBy: gCol, metricColumn: mCol, agg });
      if (!queryRes.ok) return queryRes;
      data = queryRes.results.map((r) => ({ label: r.group, value: r.value }));
      resolvedX = gCol;
      resolvedY = mCol;
    }

    const card = {
      id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      type,
      title: title || `${type.toUpperCase()}: ${resolvedY || "Metrics"}`,
      xKey: resolvedX,
      yKey: resolvedY,
      agg,
      data,
    };
    this.charts.push(card);
    this.version += 1;
    this.logTrace({
      agent: "viz_architect",
      tool: "website_add_chart_card",
      effect: "write",
      status: "succeeded",
      summary: `Added ${type} chart "${card.title}"`,
    });
    this.emit();
    return {
      ok: true,
      version: this.version,
      chartId: card.id,
      title: card.title,
      chartCount: this.charts.length,
    };
  }

  removeChartCard(chartId) {
    const before = this.charts.length;
    this.charts = this.charts.filter((c) => c.id !== chartId);
    if (this.charts.length !== before) {
      this.version += 1;
      this.emit();
    }
  }

  flagAnomalyRows({ items = [], clearExisting = false } = {}) {
    const ds = this.getActiveDataset();
    if (!Array.isArray(items) || items.length === 0) {
      return { ok: false, reason: "Provide at least one anomaly item with rowId, severity, and reason." };
    }
    const validIds = new Set(ds.rows.map((r) => r.row_id));
    const next = clearExisting ? {} : { ...this.anomalies };
    const flagged = [];
    for (const item of items) {
      if (!item || !validIds.has(item.rowId)) {
        return { ok: false, reason: `Unknown rowId "${item?.rowId}" in active dataset.` };
      }
      const severity = ["high", "medium", "low"].includes(item.severity) ? item.severity : "medium";
      next[item.rowId] = {
        severity,
        reason: String(item.reason || "Flagged by data_auditor").slice(0, 180),
      };
      flagged.push(item.rowId);
    }
    this.anomalies = next;
    this.version += 1;
    this.logTrace({
      agent: "data_auditor",
      tool: "website_flag_anomaly_rows",
      effect: "write",
      status: "succeeded",
      summary: `Flagged ${flagged.length} anomaly row(s): ${flagged.join(", ")}`,
    });
    this.emit();
    return {
      ok: true,
      version: this.version,
      flaggedRowIds: flagged,
      totalFlagged: Object.keys(this.anomalies).length,
    };
  }

  draftExecutiveBrief({ title, summary, keyFindings = [], recommendations = [] } = {}) {
    if (!title || !summary) {
      return { ok: false, reason: "Both title and summary are required to draft an executive brief." };
    }
    this.brief = {
      title: String(title).slice(0, 140),
      summary: String(summary).slice(0, 1200),
      keyFindings: Array.isArray(keyFindings) ? keyFindings.map((s) => String(s)).slice(0, 6) : [],
      recommendations: Array.isArray(recommendations) ? recommendations.map((s) => String(s)).slice(0, 6) : [],
      updatedAt: new Date().toISOString(),
    };
    this.version += 1;
    this.logTrace({
      agent: "report_editor",
      tool: "website_draft_executive_brief",
      effect: "write",
      status: "succeeded",
      summary: `Drafted brief "${this.brief.title}"`,
    });
    this.emit();
    return {
      ok: true,
      version: this.version,
      title: this.brief.title,
      findingsCount: this.brief.keyFindings.length,
    };
  }

  // Read-only preflight check called by BOTH reviewDetails() and publishSignedReport()
  checkPublishReport({ authorName = "MetricLens Analyst", expectedVersion } = {}) {
    if (!this.brief) {
      return { ok: false, reason: "No executive brief exists yet. Call website_draft_executive_brief first." };
    }
    if (typeof expectedVersion === "number" && expectedVersion !== this.version) {
      return {
        ok: false,
        reason: `Workspace version mismatch (expected ${expectedVersion}, current ${this.version}). Read state again first.`,
      };
    }
    const cleanAuthor = String(authorName || "").trim();
    if (!cleanAuthor) {
      return { ok: false, reason: "Author name is required to sign the report." };
    }
    const ds = this.getActiveDataset();
    return {
      ok: true,
      datasetName: ds.name,
      briefTitle: this.brief.title,
      chartCount: this.charts.length,
      anomalyCount: Object.keys(this.anomalies).length,
      authorName: cleanAuthor,
      version: this.version,
    };
  }

  publishSignedReport(args = {}) {
    const check = this.checkPublishReport(args);
    if (!check.ok) {
      return check;
    }
    const ds = this.getActiveDataset();
    const signedAt = new Date().toISOString();
    const reportId = `ML-${Date.now().toString(36).toUpperCase()}`;
    const fingerprint = `${ds.id}|v${this.version}|${this.charts.length}c|${Object.keys(this.anomalies).length}a|${signedAt}`;
    this.publishedReport = {
      reportId,
      signedAt,
      author: check.authorName,
      fingerprint,
      dataset: {
        id: ds.id,
        name: ds.name,
        totalRows: ds.rows.length,
        filteredRows: this.getFilteredRows().length,
        activeFilters: clone(this.filters),
      },
      metricsSummary: this.computeSummary(this.getFilteredRows()),
      anomalies: clone(this.anomalies),
      charts: this.charts.map((c) => ({ id: c.id, type: c.type, title: c.title, xKey: c.xKey, yKey: c.yKey, data: c.data })),
      brief: clone(this.brief),
    };
    this.version += 1;
    this.logTrace({
      agent: "report_editor",
      tool: "website_publish_signed_report",
      effect: "irreversible",
      status: "succeeded",
      summary: `Locked & signed report ${reportId} by ${check.authorName}`,
    });
    this.emit();
    return {
      ok: true,
      reportId,
      signedAt,
      author: check.authorName,
      version: this.version,
      fingerprint,
    };
  }

  catalogDatasetIds() {
    return this.datasets.map((d) => d.id);
  }
}

export const App = {
  page: new WorkspaceStore(),
};
