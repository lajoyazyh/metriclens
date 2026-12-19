// Built-in realistic datasets + client-side CSV/JSON parser (zero server upload)

export const BUILTIN_DATASETS = [
  {
    id: "saas_funnel_q4",
    name: "Q4 SaaS Growth Funnel",
    description:
      "Weekly signups, activation, paid conversions, CAC, and MRR across acquisition channels with realistic planted anomalies.",
    columns: ["row_id", "week", "channel", "region", "signups", "activated", "paid", "cac_usd", "mrr_usd"],
    numericColumns: ["signups", "activated", "paid", "cac_usd", "mrr_usd"],
    categoryColumns: ["week", "channel", "region"],
    rows: [
      { row_id: "SF-01", week: "W40", channel: "Organic Search", region: "NA", signups: 420, activated: 210, paid: 46, cac_usd: 42, mrr_usd: 6900 },
      { row_id: "SF-02", week: "W40", channel: "Organic Search", region: "EU", signups: 310, activated: 152, paid: 33, cac_usd: 48, mrr_usd: 4950 },
      { row_id: "SF-03", week: "W40", channel: "Paid Social", region: "NA", signups: 390, activated: 140, paid: 24, cac_usd: 185, mrr_usd: 3600 },
      { row_id: "SF-04", week: "W40", channel: "Paid Social", region: "EU", signups: 265, activated: 98, paid: 16, cac_usd: 192, mrr_usd: 2400 },
      { row_id: "SF-05", week: "W40", channel: "Partner Referral", region: "NA", signups: 140, activated: 88, paid: 27, cac_usd: 61, mrr_usd: 4590 },
      { row_id: "SF-06", week: "W40", channel: "Partner Referral", region: "APAC", signups: 115, activated: 71, paid: 21, cac_usd: 55, mrr_usd: 3360 },
      { row_id: "SF-07", week: "W41", channel: "Organic Search", region: "NA", signups: 445, activated: 226, paid: 51, cac_usd: 40, mrr_usd: 7650 },
      { row_id: "SF-08", week: "W41", channel: "Organic Search", region: "EU", signups: 328, activated: 164, paid: 36, cac_usd: 46, mrr_usd: 5400 },
      { row_id: "SF-09", week: "W41", channel: "Paid Social", region: "NA", signups: 412, activated: 148, paid: 26, cac_usd: 198, mrr_usd: 3900 },
      { row_id: "SF-10", week: "W41", channel: "Paid Social", region: "EU", signups: 280, activated: 101, paid: 17, cac_usd: 205, mrr_usd: 2550 },
      { row_id: "SF-11", week: "W41", channel: "Partner Referral", region: "NA", signups: 152, activated: 95, paid: 29, cac_usd: 58, mrr_usd: 4930 },
      { row_id: "SF-12", week: "W41", channel: "Partner Referral", region: "APAC", signups: 122, activated: 76, paid: 22, cac_usd: 54, mrr_usd: 3520 },
      { row_id: "SF-13", week: "W42", channel: "Organic Search", region: "NA", signups: 468, activated: 239, paid: 55, cac_usd: 39, mrr_usd: 8250 },
      { row_id: "SF-14", week: "W42", channel: "Organic Search", region: "EU", signups: 335, activated: 170, paid: 37, cac_usd: 45, mrr_usd: 5550 },
      { row_id: "SF-15", week: "W42", channel: "Paid Social", region: "NA", signups: 1180, activated: 155, paid: 19, cac_usd: 540, mrr_usd: 2850 },
      { row_id: "SF-16", week: "W42", channel: "Paid Social", region: "EU", signups: 290, activated: 104, paid: 18, cac_usd: 212, mrr_usd: 2700 },
      { row_id: "SF-17", week: "W42", channel: "Partner Referral", region: "NA", signups: 160, activated: 102, paid: 32, cac_usd: 57, mrr_usd: 5440 },
      { row_id: "SF-18", week: "W42", channel: "Partner Referral", region: "APAC", signups: 130, activated: 80, paid: 24, cac_usd: 52, mrr_usd: 3840 },
      { row_id: "SF-19", week: "W43", channel: "Organic Search", region: "NA", signups: 492, activated: 251, paid: 58, cac_usd: 38, mrr_usd: 8700 },
      { row_id: "SF-20", week: "W43", channel: "Organic Search", region: "EU", signups: 348, activated: 176, paid: 39, cac_usd: 44, mrr_usd: 5850 },
      { row_id: "SF-21", week: "W43", channel: "Paid Social", region: "NA", signups: 405, activated: 138, paid: 22, cac_usd: 485, mrr_usd: 3300 },
      { row_id: "SF-22", week: "W43", channel: "Paid Social", region: "EU", signups: 275, activated: 96, paid: 15, cac_usd: null, mrr_usd: 2250 },
      { row_id: "SF-23", week: "W43", channel: "Partner Referral", region: "NA", signups: 174, activated: 112, paid: 35, cac_usd: 56, mrr_usd: 5950 },
      { row_id: "SF-24", week: "W43", channel: "Partner Referral", region: "APAC", signups: 138, activated: 87, paid: 26, cac_usd: 51, mrr_usd: 4160 },
      { row_id: "SF-25", week: "W44", channel: "Organic Search", region: "NA", signups: 515, activated: 268, paid: 63, cac_usd: 37, mrr_usd: 9450 },
      { row_id: "SF-26", week: "W44", channel: "Organic Search", region: "EU", signups: 360, activated: 185, paid: 41, cac_usd: 43, mrr_usd: 6150 },
      { row_id: "SF-27", week: "W44", channel: "Paid Social", region: "NA", signups: 385, activated: 129, paid: 20, cac_usd: 245, mrr_usd: 3000 },
      { row_id: "SF-28", week: "W44", channel: "Paid Social", region: "EU", signups: 260, activated: 92, paid: 14, cac_usd: 228, mrr_usd: 2100 },
      { row_id: "SF-29", week: "W44", channel: "Partner Referral", region: "NA", signups: 186, activated: 121, paid: 38, cac_usd: 55, mrr_usd: 6460 },
      { row_id: "SF-30", week: "W44", channel: "Partner Referral", region: "APAC", signups: 146, activated: 93, paid: 28, cac_usd: 50, mrr_usd: 4480 },
      { row_id: "SF-31", week: "W45", channel: "Organic Search", region: "NA", signups: 540, activated: 281, paid: 66, cac_usd: 36, mrr_usd: 9900 },
      { row_id: "SF-32", week: "W45", channel: "Organic Search", region: "EU", signups: 378, activated: 194, paid: 44, cac_usd: 42, mrr_usd: 6600 },
      { row_id: "SF-33", week: "W45", channel: "Paid Social", region: "NA", signups: 372, activated: 132, paid: 21, cac_usd: 230, mrr_usd: 3150 },
      { row_id: "SF-34", week: "W45", channel: "Paid Social", region: "EU", signups: 254, activated: 90, paid: 14, cac_usd: 219, mrr_usd: 2100 },
      { row_id: "SF-35", week: "W45", channel: "Partner Referral", region: "NA", signups: 198, activated: 129, paid: 41, cac_usd: 54, mrr_usd: 6970 },
      { row_id: "SF-36", week: "W45", channel: "Partner Referral", region: "APAC", signups: 155, activated: 99, paid: 30, cac_usd: 49, mrr_usd: 4800 },
    ],
  },
  {
    id: "ab_checkout_exp",
    name: "Checkout A/B Experiment",
    description:
      "Daily conversion, revenue, and p95 latency comparing Control vs One-Click Checkout across Desktop and Mobile.",
    columns: ["row_id", "day", "segment", "variant", "sessions", "conversions", "revenue_usd", "p95_latency_ms"],
    numericColumns: ["sessions", "conversions", "revenue_usd", "p95_latency_ms"],
    categoryColumns: ["day", "segment", "variant"],
    rows: [
      { row_id: "AB-01", day: "D01", segment: "Desktop", variant: "Control", sessions: 2100, conversions: 105, revenue_usd: 9450, p95_latency_ms: 410 },
      { row_id: "AB-02", day: "D01", segment: "Desktop", variant: "Treatment", sessions: 2120, conversions: 129, revenue_usd: 11868, p95_latency_ms: 430 },
      { row_id: "AB-03", day: "D01", segment: "Mobile", variant: "Control", sessions: 3400, conversions: 136, revenue_usd: 10200, p95_latency_ms: 520 },
      { row_id: "AB-04", day: "D01", segment: "Mobile", variant: "Treatment", sessions: 3380, conversions: 118, revenue_usd: 8968, p95_latency_ms: 1480 },
      { row_id: "AB-05", day: "D02", segment: "Desktop", variant: "Control", sessions: 2180, conversions: 109, revenue_usd: 9810, p95_latency_ms: 405 },
      { row_id: "AB-06", day: "D02", segment: "Desktop", variant: "Treatment", sessions: 2205, conversions: 137, revenue_usd: 12604, p95_latency_ms: 428 },
      { row_id: "AB-07", day: "D02", segment: "Mobile", variant: "Control", sessions: 3520, conversions: 144, revenue_usd: 10800, p95_latency_ms: 535 },
      { row_id: "AB-08", day: "D02", segment: "Mobile", variant: "Treatment", sessions: 3490, conversions: 119, revenue_usd: 9044, p95_latency_ms: 1620 },
      { row_id: "AB-09", day: "D03", segment: "Desktop", variant: "Control", sessions: 2250, conversions: 114, revenue_usd: 10260, p95_latency_ms: 412 },
      { row_id: "AB-10", day: "D03", segment: "Desktop", variant: "Treatment", sessions: 2260, conversions: 142, revenue_usd: 13064, p95_latency_ms: 422 },
      { row_id: "AB-11", day: "D03", segment: "Mobile", variant: "Control", sessions: 3610, conversions: 148, revenue_usd: 11100, p95_latency_ms: 528 },
      { row_id: "AB-12", day: "D03", segment: "Mobile", variant: "Treatment", sessions: 3590, conversions: 122, revenue_usd: 9272, p95_latency_ms: 1590 },
      { row_id: "AB-13", day: "D04", segment: "Desktop", variant: "Control", sessions: 2310, conversions: 118, revenue_usd: 10620, p95_latency_ms: 408 },
      { row_id: "AB-14", day: "D04", segment: "Desktop", variant: "Treatment", sessions: 2300, conversions: 147, revenue_usd: 13524, p95_latency_ms: 432 },
      { row_id: "AB-15", day: "D04", segment: "Mobile", variant: "Control", sessions: 3720, conversions: 153, revenue_usd: 11475, p95_latency_ms: 540 },
      { row_id: "AB-16", day: "D04", segment: "Mobile", variant: "Treatment", sessions: 3705, conversions: 126, revenue_usd: 9576, p95_latency_ms: 1710 },
      { row_id: "AB-17", day: "D05", segment: "Desktop", variant: "Control", sessions: 2290, conversions: 115, revenue_usd: 10350, p95_latency_ms: 415 },
      { row_id: "AB-18", day: "D05", segment: "Desktop", variant: "Treatment", sessions: 2315, conversions: 149, revenue_usd: 13708, p95_latency_ms: 425 },
      { row_id: "AB-19", day: "D05", segment: "Mobile", variant: "Control", sessions: 3650, conversions: 150, revenue_usd: 11250, p95_latency_ms: 530 },
      { row_id: "AB-20", day: "D05", segment: "Mobile", variant: "Treatment", sessions: 3640, conversions: 131, revenue_usd: 9956, p95_latency_ms: 1440 },
    ],
  },
  {
    id: "clean_energy_grid",
    name: "Clean Energy Grid Dispatch",
    description:
      "Weekly regional solar/wind generation, demand, and carbon intensity with curtailment and spike events.",
    columns: ["row_id", "week", "region", "solar_mwh", "wind_mwh", "demand_mwh", "carbon_g_kwh"],
    numericColumns: ["solar_mwh", "wind_mwh", "demand_mwh", "carbon_g_kwh"],
    categoryColumns: ["week", "region"],
    rows: [
      { row_id: "EG-01", week: "W36", region: "West", solar_mwh: 820, wind_mwh: 410, demand_mwh: 1480, carbon_g_kwh: 112 },
      { row_id: "EG-02", week: "W36", region: "Central", solar_mwh: 510, wind_mwh: 920, demand_mwh: 1620, carbon_g_kwh: 135 },
      { row_id: "EG-03", week: "W36", region: "East", solar_mwh: 460, wind_mwh: 380, demand_mwh: 1710, carbon_g_kwh: 245 },
      { row_id: "EG-04", week: "W37", region: "West", solar_mwh: 845, wind_mwh: 430, demand_mwh: 1510, carbon_g_kwh: 108 },
      { row_id: "EG-05", week: "W37", region: "Central", solar_mwh: 525, wind_mwh: 960, demand_mwh: 1650, carbon_g_kwh: 124 },
      { row_id: "EG-06", week: "W37", region: "East", solar_mwh: 440, wind_mwh: 340, demand_mwh: 1790, carbon_g_kwh: 278 },
      { row_id: "EG-07", week: "W38", region: "West", solar_mwh: 790, wind_mwh: 390, demand_mwh: 1495, carbon_g_kwh: 119 },
      { row_id: "EG-08", week: "W38", region: "Central", solar_mwh: 495, wind_mwh: 210, demand_mwh: 1680, carbon_g_kwh: 388 },
      { row_id: "EG-09", week: "W38", region: "East", solar_mwh: 455, wind_mwh: 365, demand_mwh: 1740, carbon_g_kwh: 256 },
      { row_id: "EG-10", week: "W39", region: "West", solar_mwh: 870, wind_mwh: 460, demand_mwh: 1530, carbon_g_kwh: 98 },
      { row_id: "EG-11", week: "W39", region: "Central", solar_mwh: 540, wind_mwh: 985, demand_mwh: 1610, carbon_g_kwh: 116 },
      { row_id: "EG-12", week: "W39", region: "East", solar_mwh: 420, wind_mwh: 295, demand_mwh: 1850, carbon_g_kwh: 412 },
      { row_id: "EG-13", week: "W40", region: "West", solar_mwh: 810, wind_mwh: 440, demand_mwh: 1500, carbon_g_kwh: 110 },
      { row_id: "EG-14", week: "W40", region: "Central", solar_mwh: 515, wind_mwh: 940, demand_mwh: 1640, carbon_g_kwh: 129 },
      { row_id: "EG-15", week: "W40", region: "East", solar_mwh: 470, wind_mwh: 410, demand_mwh: 1700, carbon_g_kwh: 222 },
      { row_id: "EG-16", week: "W41", region: "West", solar_mwh: 785, wind_mwh: 425, demand_mwh: 1470, carbon_g_kwh: 115 },
      { row_id: "EG-17", week: "W41", region: "Central", solar_mwh: 500, wind_mwh: 910, demand_mwh: 1605, carbon_g_kwh: 132 },
      { row_id: "EG-18", week: "W41", region: "East", solar_mwh: 465, wind_mwh: 390, demand_mwh: 1690, carbon_g_kwh: 235 },
    ],
  },
];

export function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function buildDatasetFromRows(id, name, description, rawRows) {
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    throw new Error("Dataset contains no rows.");
  }
  const colSet = new Set();
  for (const row of rawRows) {
    Object.keys(row).forEach((k) => colSet.add(k));
  }
  const hasRowId = colSet.has("row_id");
  const columns = hasRowId ? Array.from(colSet) : ["row_id", ...Array.from(colSet)];
  const rows = rawRows.slice(0, 500).map((row, idx) => {
    const out = {};
    if (!hasRowId) {
      out.row_id = `R-${String(idx + 1).padStart(2, "0")}`;
    }
    for (const col of colSet) {
      const val = row[col];
      if (val === "" || val === undefined || val === null) {
        out[col] = null;
      } else if (typeof val === "number" && Number.isFinite(val)) {
        out[col] = val;
      } else {
        const trimmed = String(val).trim();
        const num = Number(trimmed);
        out[col] = trimmed !== "" && Number.isFinite(num) ? num : trimmed;
      }
    }
    return out;
  });

  const numericColumns = [];
  const categoryColumns = [];
  for (const col of columns) {
    if (col === "row_id") continue;
    const values = rows.map((r) => r[col]).filter((v) => v !== null && v !== undefined);
    const numCount = values.filter((v) => typeof v === "number").length;
    if (values.length > 0 && numCount / values.length >= 0.7) {
      numericColumns.push(col);
    } else {
      categoryColumns.push(col);
    }
  }

  return {
    id,
    name,
    description,
    columns,
    numericColumns,
    categoryColumns,
    rows,
  };
}

export function parseUploadedFile(fileName, text) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".json")) {
    const parsed = JSON.parse(text);
    const rawRows = Array.isArray(parsed) ? parsed : parsed.rows || [];
    return buildDatasetFromRows(
      `upload_${Date.now()}`,
      fileName.replace(/\.json$/i, ""),
      `Uploaded locally from ${fileName} (never sent to any server).`,
      rawRows
    );
  }
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new Error("CSV must have a header row and at least one data row.");
  }
  const headers = parseCsvLine(lines[0]);
  const rawRows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = parseCsvLine(lines[i]);
    const row = {};
    headers.forEach((h, idx) => {
      row[h || `col_${idx + 1}`] = cells[idx] ?? "";
    });
    rawRows.push(row);
  }
  return buildDatasetFromRows(
    `upload_${Date.now()}`,
    fileName.replace(/\.csv$/i, ""),
    `Uploaded locally from ${fileName} (never sent to any server).`,
    rawRows
  );
}
