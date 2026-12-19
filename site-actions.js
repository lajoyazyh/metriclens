// Registers MetricLens workspace operations with the Open Agentic Web browser runtime.
// agent-manifest.json loads this module via "actions.module". Only names listed in
// "actions.agentTools" become model-callable tools prefixed with website_<name>.
import { App } from "./js/state.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getWorkspaceStateAction());
    actions.register(SiteActions.queryDatasetAction());
    actions.register(SiteActions.applyFiltersAction());
    actions.register(SiteActions.addChartCardAction());
    actions.register(SiteActions.flagAnomalyRowsAction());
    actions.register(SiteActions.draftExecutiveBriefAction());
    actions.register(SiteActions.publishSignedReportAction());
  }

  static getWorkspaceStateAction() {
    return {
      name: "get_workspace_state",
      description:
        "Read the active dataset schema, KPI summary, row counts, active filters, charts, flagged anomalies, brief status, and current state version. Call this before answering questions about the workspace or before calling publish_signed_report.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => {
        const state = App.page.getState();
        App.page.logTrace({
          agent: "analyst_coordinator",
          tool: "website_get_workspace_state",
          effect: "read",
          status: "succeeded",
          summary: `Read "${state.datasetName}" (v${state.version}, ${state.filteredRows}/${state.totalRows} rows)`,
        });
        return state;
      },
    };
  }

  static queryDatasetAction() {
    return {
      name: "query_dataset",
      description:
        "Filter and aggregate the active dataset inside the browser. Supports optional equality filter, groupBy column, numeric metricColumn, and aggregation (sum, avg, count, min, max). Returns real computed values only.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          filterColumn: {
            type: "string",
            description: "Optional column name to filter by equality.",
          },
          filterValue: {
            type: "string",
            description: "Optional value to match in filterColumn.",
          },
          groupBy: {
            type: "string",
            description: "Optional categorical column name to group results by.",
          },
          metricColumn: {
            type: "string",
            description: "Optional numeric column to aggregate.",
          },
          agg: {
            type: "string",
            enum: ["sum", "avg", "count", "min", "max"],
            description: "Aggregation function (default: sum).",
          },
        },
      },
      execute: (args) => {
        const res = App.page.queryDataset(args || {});
        App.page.logTrace({
          agent: "data_auditor",
          tool: "website_query_dataset",
          effect: "read",
          status: res.ok ? "succeeded" : "refused",
          summary: res.ok
            ? `Queried ${args?.groupBy ? `by ${args.groupBy}` : "rows"} (${args?.agg || "sum"} ${args?.metricColumn || "count"})`
            : res.reason,
        });
        return res;
      },
    };
  }

  static applyFiltersAction() {
    return {
      name: "apply_filters",
      description:
        "Apply or clear equality filters on the visible MetricLens workspace. Updates KPIs, charts, and the data table immediately. Returns updated version and matching row count.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          filters: {
            type: "object",
            description: "Map of column name to string value (empty string clears that column).",
            additionalProperties: { type: "string" },
          },
          clear: {
            type: "boolean",
            description: "Set true to clear all active filters.",
          },
        },
      },
      execute: (args) => App.page.applyFilters(args || {}),
    };
  }

  static addChartCardAction() {
    return {
      name: "add_chart_card",
      description:
        "Create and mount an interactive SVG chart card on the MetricLens canvas using the active filtered dataset. Supports bar, line, scatter, and funnel charts.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["type", "title"],
        properties: {
          type: {
            type: "string",
            enum: ["bar", "line", "scatter", "funnel"],
            description: "Chart type to render.",
          },
          title: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            description: "Short descriptive title for the chart card.",
          },
          groupBy: {
            type: "string",
            description: "Categorical column for bar/line charts.",
          },
          metricColumn: {
            type: "string",
            description: "Numeric metric column for bar/line charts.",
          },
          xKey: {
            type: "string",
            description: "Numeric X-axis column for scatter charts.",
          },
          yKey: {
            type: "string",
            description: "Numeric Y-axis column for scatter charts.",
          },
          agg: {
            type: "string",
            enum: ["sum", "avg", "count", "min", "max"],
            description: "Aggregation for bar/line charts (default: sum).",
          },
        },
      },
      execute: (args) => App.page.addChartCard(args || {}),
    };
  }

  static flagAnomalyRowsAction() {
    return {
      name: "flag_anomaly_rows",
      description:
        "Highlight anomalous row IDs in the Data Explorer table with severity (high, medium, low) and a grounded reason tag. Use only real row_id values from website_get_workspace_state or website_query_dataset.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: 20,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["rowId", "severity", "reason"],
              properties: {
                rowId: {
                  type: "string",
                  description: "Exact row_id from the dataset.",
                },
                severity: {
                  type: "string",
                  enum: ["high", "medium", "low"],
                },
                reason: {
                  type: "string",
                  minLength: 3,
                  maxLength: 180,
                },
              },
            },
          },
          clearExisting: {
            type: "boolean",
            description: "If true, replace previously flagged anomalies.",
          },
        },
      },
      execute: (args) => App.page.flagAnomalyRows(args || {}),
    };
  }

  static draftExecutiveBriefAction() {
    return {
      name: "draft_executive_brief",
      description:
        "Write or update the Executive Brief panel with a grounded title, concise summary, key metric findings, and actionable recommendations based solely on tool outputs.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "summary", "keyFindings"],
        properties: {
          title: {
            type: "string",
            minLength: 3,
            maxLength: 140,
          },
          summary: {
            type: "string",
            minLength: 10,
            maxLength: 1200,
          },
          keyFindings: {
            type: "array",
            minItems: 1,
            maxItems: 6,
            items: { type: "string" },
          },
          recommendations: {
            type: "array",
            maxItems: 6,
            items: { type: "string" },
          },
        },
      },
      execute: (args) => App.page.draftExecutiveBrief(args || {}),
    };
  }

  static publishSignedReportAction() {
    return {
      name: "publish_signed_report",
      description:
        "Lock and sign the current executive brief, KPIs, charts, and flagged anomalies into an immutable timestamped snapshot ready for download. First call website_get_workspace_state in this turn to read the latest version. The browser asks the visitor to confirm before executing.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["authorName", "expectedVersion"],
        properties: {
          authorName: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "Name or role signing the report snapshot.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest workspace version from website_get_workspace_state or the most recent write receipt.",
          },
        },
      },
      execute: (args) => App.page.publishSignedReport(args || {}),
    };
  }
}

export const registerActions = SiteActions.registerActions;
