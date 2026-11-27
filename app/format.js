// format.js — money, date and number formatting for HomeLedger.
// Everything here is a pure helper; no state, no DOM.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const usdCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Whole-dollar amount, e.g. $1,850 */
export function money(n) {
  return usd.format(Math.round(n));
}

/** Exact amount with cents, e.g. $42.50 */
export function moneyExact(n) {
  return usdCents.format(n);
}

/** Signed whole-dollar amount, e.g. -$120 or +$340 */
export function moneySigned(n) {
  return (n < 0 ? '-' : '+') + usd.format(Math.abs(Math.round(n)));
}

/** Compact thousands, e.g. $6.4k */
export function moneyCompact(n) {
  if (Math.abs(n) >= 1000) return '$' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return usd.format(n);
}

/** Percent with no decimals, e.g. 62% */
export function pct(n) {
  return Math.round(n * 100) + '%';
}

/** "Nov 24" from an ISO date string. Month names are fixed, so the label
    never depends on the browser's locale data. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  void y;
  return MONTHS[m - 1] + ' ' + d;
}

/** "November 2026" label for the current budget month. */
export function monthLabel(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/** Escape text before it is interpolated into HTML. */
export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
