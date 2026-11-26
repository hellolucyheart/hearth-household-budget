// format.js — the small helpers every view uses: money, dates, numbers.
// One job only: turn raw values into the strings a household reads.

// Money in US dollars, always with cents, no decimals dropped.
export function money(cents) {
  const dollars = (cents ?? 0) / 100;
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

// Money without cents, for big totals where cents add noise.
export function moneyRound(cents) {
  const dollars = Math.round((cents ?? 0) / 100);
  return '$' + dollars.toLocaleString('en-US');
}

// A signed amount: +$1,240.00 for money in, −$86.20 for money out.
export function signedMoney(cents) {
  const sign = cents < 0 ? '−' : '+';
  return sign + money(Math.abs(cents));
}

// A whole percent, rounded, with its sign: +12% or −8%.
export function pct(change) {
  if (!isFinite(change)) return '—';
  const sign = change > 0 ? '+' : '';
  return sign + Math.round(change * 100) + '%';
}

// "2026-11-14" -> "Sat, Nov 14". Dates are plain YYYY-MM-DD strings here.
export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

// "2026-11" -> "November 2026".
export function monthName(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// "2026-11" -> "Nov 26" for chart labels.
export function monthShort(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

// The month key ("2026-11") of a YYYY-MM-DD date.
export function monthOf(iso) {
  return iso.slice(0, 7);
}

// Step one month forward or back from a month key.
export function stepMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1 + delta, 1));
  const yy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

// Today as YYYY-MM-DD, in local time.
export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Escape text before it goes into the page, so a name can never break the markup.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
