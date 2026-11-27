// charts.js — small SVG charts drawn from the budget data, no libraries.
// Donut: where this month's money went. Bars: spending over six months.

/** Point on a circle, for the donut arcs. */
function arcPoint(cx, cy, r, angle) {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

/** Donut chart of spend by category. `spent` maps category id -> amount. */
export function donutChart(spent, categories, size = 220) {
  const total = categories.reduce((s, c) => s + (spent[c.id] || 0), 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending recorded yet">` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e9efe9" stroke-width="26"/>` +
      `<text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#5f6f66">No spending yet</text></svg>`;
  }
  let angle = -Math.PI / 2;
  let arcs = '';
  for (const cat of categories) {
    const value = spent[cat.id] || 0;
    if (value <= 0) continue;
    const frac = value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const [x0, y0] = arcPoint(cx, cy, r, a0);
    const [x1, y1] = arcPoint(cx, cy, r, a1);
    arcs += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" ` +
      `fill="none" stroke="${cat.color}" stroke-width="26"><title>${cat.name}: ${Math.round(frac * 100)}%</title></path>`;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#ffffff"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart">` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef2ee" stroke-width="26"/>` +
    arcs + hole +
    `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5f6f66">Spent</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="17" font-weight="700" fill="#143829">$${Math.round(total).toLocaleString('en-US')}</text></svg>`;
}

/** Vertical bar chart of monthly spend. `history` is [{month: '2026-06', spent}] */
export function barChart(history, width = 520, height = 210) {
  const max = Math.max(...history.map((h) => h.spent), 1);
  const padL = 46;
  const padB = 26;
  const padT = 12;
  const plotW = width - padL - 8;
  const plotH = height - padT - padB;
  const slot = plotW / history.length;
  const barW = Math.min(44, slot * 0.58);
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${y}" x2="${width - 8}" y2="${y}" stroke="#e9efe9" stroke-width="1"/>` +
      `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5f6f66">$${Math.round((max * f) / 100) * 100}</text>`;
  }).join('');
  const bars = history.map((h, i) => {
    const bh = (h.spent / max) * plotH;
    const x = padL + i * slot + (slot - barW) / 2;
    const y = padT + plotH - bh;
    const isLast = i === history.length - 1;
    const label = h.month.slice(5) + '/' + h.month.slice(2, 4);
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="4" fill="${isLast ? '#e8a33d' : '#2f7d6b'}">` +
      `<title>${label}: $${h.spent.toLocaleString('en-US')}</title></rect>` +
      `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#143829">$${h.spent.toLocaleString('en-US')}</text>` +
      `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#5f6f66">${label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly spending bar chart">${gridLines}${bars}</svg>`;
}

/** Legend rows for the donut chart: color dot, name, amount. */
export function donutLegend(spent, categories) {
  const total = categories.reduce((s, c) => s + (spent[c.id] || 0), 0);
  return categories
    .filter((c) => (spent[c.id] || 0) > 0)
    .sort((a, b) => (spent[b.id] || 0) - (spent[a.id] || 0))
    .map((c) => {
      const value = spent[c.id] || 0;
      const share = total ? Math.round((value / total) * 100) : 0;
      return `<div><span class="dot" style="background:${c.color}"></span>${c.name} <span class="muted">${share}%</span><span class="amt">$${Math.round(value).toLocaleString('en-US')}</span></div>`;
    })
    .join('');
}
