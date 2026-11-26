// charts.js — the site's charts, drawn as plain SVG.
//
// No chart library: the first load stays small, and every chart is just
// markup the browser draws. Both builders return an SVG string; the views
// place it in the page.

import { money } from './format.js';

// A donut of spending by category. slices: [{label, value, color}].
// The biggest slice gets a gap; the centre shows the total.
export function donut(slices, total) {
  const size = 190;
  const radius = 80;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const parts = slices.map((s) => {
    const frac = total > 0 ? s.value / total : 0;
    const dash = frac * circumference;
    const gap = frac > 0 ? 2 : 0;
    const piece =
      `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${s.color}" ` +
      `stroke-width="26" stroke-dasharray="${Math.max(0, dash - gap)} ${circumference - Math.max(0, dash - gap)}" ` +
      `stroke-dashoffset="${-offset}" />`;
    offset += dash;
    return piece;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" ` +
    `aria-label="Spending by category, total ${money(total)}" style="transform: rotate(-90deg)">` +
    `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#f3ecdd" stroke-width="26" />` +
    parts.join('') +
    `</svg>` +
    `<div class="donut-centre"><div class="donut-total">${money(total)}</div><div class="donut-label">spent</div></div>`;
}

// Six-month bars: income and spending side by side per month.
// rows: [{month, label, income, spent}] — values in cents.
export function monthBars(rows) {
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent]), 1);
  const cols = rows.map((r) => {
    const inH = Math.max(3, Math.round((r.income / max) * 110));
    const outH = Math.max(3, Math.round((r.spent / max) * 110));
    return `<div class="bars-col">
      <div class="bars-pair">
        <i style="height:${inH}px;background:#1e4d3b" title="Income ${money(r.income)}"></i>
        <i style="height:${outH}px;background:#c25e2e" title="Spent ${money(r.spent)}"></i>
      </div>
      <span>${r.label}</span>
    </div>`;
  });
  return `<div class="bars-6" role="img" aria-label="Income and spending for the last six months">${cols.join('')}</div>` +
    `<p class="bars-key"><span class="key-dot" style="background:#1e4d3b"></span> Income &nbsp;` +
    `<span class="key-dot" style="background:#c25e2e"></span> Spending</p>`;
}
