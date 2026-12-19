// Dependency-free interactive SVG chart renderer for MetricLens
// Supports: bar, line, scatter, funnel

const PALETTE = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#6366f1"];

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatNumber(n) {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function renderChartSvg(chart) {
  const width = 520;
  const height = 240;
  const pad = { top: 24, right: 20, bottom: 44, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const data = Array.isArray(chart.data) ? chart.data : [];

  if (data.length === 0) {
    return `<svg viewBox="0 0 ${width} ${height}" class="ml-chart-svg" role="img" aria-label="${escapeXml(chart.title)}">
      <text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#64748b" font-size="13">No numeric data available</text>
    </svg>`;
  }

  if (chart.type === "funnel") {
    const maxVal = Math.max(...data.map((d) => Number(d.value) || 0), 1);
    const barH = Math.min(38, Math.floor((innerH - 8 * (data.length - 1)) / Math.max(data.length, 1)));
    const totalH = data.length * barH + Math.max(data.length - 1, 0) * 10;
    const startY = pad.top + Math.max(0, (innerH - totalH) / 2);

    const rows = data
      .map((d, i) => {
        const val = Number(d.value) || 0;
        const pct = maxVal > 0 ? val / maxVal : 0;
        const w = Math.max(24, pct * (innerW - 90));
        const x = pad.left + (innerW - 90 - w) / 2;
        const y = startY + i * (barH + 10);
        const color = PALETTE[i % PALETTE.length];
        const rateLabel = i === 0 ? "100%" : `${Math.round(pct * 100)}%`;
        return `<g class="ml-svg-item">
          <title>${escapeXml(d.label)}: ${formatNumber(val)} (${rateLabel})</title>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${barH}" rx="6" fill="${color}" opacity="0.92" />
          <text x="${(x + w / 2).toFixed(1)}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="600">${escapeXml(d.label)}: ${formatNumber(val)}</text>
          <text x="${width - pad.right - 4}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="end" fill="#475569" font-size="11" font-weight="600">${rateLabel}</text>
        </g>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${width} ${height}" class="ml-chart-svg" role="img" aria-label="${escapeXml(chart.title)}">${rows}</svg>`;
  }

  if (chart.type === "scatter") {
    const xs = data.map((d) => Number(d.x) || 0);
    const ys = data.map((d) => Number(d.y) || 0);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = maxX - minX || 1;
    const spanY = maxY - minY || 1;

    const points = data
      .map((d) => {
        const xv = Number(d.x) || 0;
        const yv = Number(d.y) || 0;
        const cx = pad.left + ((xv - minX) / spanX) * innerW;
        const cy = pad.top + innerH - ((yv - minY) / spanY) * innerH;
        const isFlagged = Boolean(d.flagged);
        const color = isFlagged ? "#dc2626" : "#4f46e5";
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isFlagged ? 6.5 : 4.5}" fill="${color}" fill-opacity="0.85" stroke="#fff" stroke-width="1.2">
          <title>${escapeXml(d.label || "")}: (${formatNumber(xv)}, ${formatNumber(yv)})${isFlagged ? " [ANOMALY]" : ""}</title>
        </circle>`;
      })
      .join("");

    const grid = [0, 0.5, 1]
      .map((t) => {
        const y = pad.top + innerH - t * innerH;
        const val = minY + t * spanY;
        return `<line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
          <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${formatNumber(val)}</text>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${width} ${height}" class="ml-chart-svg" role="img" aria-label="${escapeXml(chart.title)}">
      ${grid}
      <line x1="${pad.left}" y1="${pad.top + innerH}" x2="${width - pad.right}" y2="${pad.top + innerH}" stroke="#94a3b8" />
      <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + innerH}" stroke="#94a3b8" />
      ${points}
      <text x="${pad.left + innerW / 2}" y="${height - 10}" text-anchor="middle" fill="#475569" font-size="11">${escapeXml(chart.xKey || "x")}</text>
      <text x="${pad.left - 8}" y="14" text-anchor="end" fill="#475569" font-size="11">${escapeXml(chart.yKey || "y")}</text>
    </svg>`;
  }

  const values = data.map((d) => Number(d.value) || 0);
  const maxVal = Math.max(...values, 1);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const grid = yTicks
    .map((t) => {
      const y = pad.top + innerH - t * innerH;
      return `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3 3" />
        <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="10">${formatNumber(maxVal * t)}</text>`;
    })
    .join("");

  if (chart.type === "line") {
    const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW / 2;
    const coords = data.map((d, i) => {
      const val = Number(d.value) || 0;
      const x = data.length > 1 ? pad.left + i * stepX : pad.left + innerW / 2;
      const y = pad.top + innerH - (val / maxVal) * innerH;
      return { x, y, val, label: d.label };
    });
    const pathD = coords.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaD = `${pathD} L${coords[coords.length - 1].x.toFixed(1)},${(pad.top + innerH).toFixed(1)} L${coords[0].x.toFixed(1)},${(pad.top + innerH).toFixed(1)} Z`;
    const dots = coords
      .map(
        (p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#4f46e5" stroke="#fff" stroke-width="1.5">
          <title>${escapeXml(p.label)}: ${formatNumber(p.val)}</title>
        </circle>`
      )
      .join("");
    const labels = coords
      .map((p, i) => {
        if (data.length > 8 && i % 2 !== 0) return "";
        return `<text x="${p.x.toFixed(1)}" y="${height - 16}" text-anchor="middle" fill="#475569" font-size="10">${escapeXml(String(p.label).slice(0, 10))}</text>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${width} ${height}" class="ml-chart-svg" role="img" aria-label="${escapeXml(chart.title)}">
      ${grid}
      <path d="${areaD}" fill="#4f46e5" fill-opacity="0.10" />
      <path d="${pathD}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
      ${labels}
    </svg>`;
  }

  // Default: bar chart
  const slotW = innerW / Math.max(data.length, 1);
  const barW = Math.min(54, Math.max(12, slotW * 0.62));
  const bars = data
    .map((d, i) => {
      const val = Number(d.value) || 0;
      const h = (val / maxVal) * innerH;
      const x = pad.left + i * slotW + (slotW - barW) / 2;
      const y = pad.top + innerH - h;
      const color = PALETTE[i % PALETTE.length];
      return `<g class="ml-svg-item">
        <title>${escapeXml(d.label)}: ${formatNumber(val)}</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="4" fill="${color}" />
        <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(14, y - 5).toFixed(1)}" text-anchor="middle" fill="#334155" font-size="10" font-weight="600">${formatNumber(val)}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 16}" text-anchor="middle" fill="#475569" font-size="10">${escapeXml(String(d.label).slice(0, 12))}</text>
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${width} ${height}" class="ml-chart-svg" role="img" aria-label="${escapeXml(chart.title)}">
    ${grid}
    ${bars}
  </svg>`;
}
