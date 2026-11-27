// views-dashboard.js — the Dashboard page: the month at a glance.
// Summary tiles, spending donut, budget-vs-actual bars, 6-month trend,
// and the latest transactions.

import { money, moneyExact, moneySigned, pct, shortDate, monthLabel, esc } from './format.js';
import { CATEGORIES } from './data.js';
import { getState, totalIncome, totalPlanned, totalSpent, moneyLeft, spentByCategory, categoryOf } from './store.js';
import { donutChart, donutLegend, barChart } from './charts.js';

export function renderDashboard() {
  const state = getState();
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const spent = totalSpent(state);
  const left = moneyLeft(state);
  const byCat = spentByCategory(state);
  const unplanned = income - planned;
  const daysLeft = 30 - 26; // November 26 of 30 days — the sample month in progress

  const tiles = `
  <section class="grid grid-4" aria-label="Month summary">
    <div class="card tile"><div class="label">Income</div><div class="big">${money(income)}</div><div class="sub">${state.income.length} paycheques · ${esc(monthLabel(state.month))}</div></div>
    <div class="card tile"><div class="label">Spent so far</div><div class="big">${money(spent)}</div><div class="sub">${pct(spent / income)} of income · ${state.transactions.length} transactions</div></div>
    <div class="card tile ${left < 0 ? 'warn' : 'good'}"><div class="label">Money left</div><div class="big">${money(left)}</div><div class="sub">${money(Math.max(0, Math.floor(left / Math.max(daysLeft, 1))))} a day for the last ${daysLeft} days</div></div>
    <div class="card tile ${unplanned < 0 ? 'warn' : 'good'}"><div class="label">Planned</div><div class="big">${money(planned)}</div><div class="sub">${unplanned >= 0 ? money(unplanned) + ' of income unassigned' : money(-unplanned) + ' over income — trim a category'}</div></div>
  </section>`;

  const budgetRows = CATEGORIES.map((cat) => {
    const plan = state.plan[cat.id] || 0;
    const actual = byCat[cat.id] || 0;
    const share = plan > 0 ? Math.min(actual / plan, 1) : (actual > 0 ? 1 : 0);
    const over = actual > plan;
    return `<div class="budget-row">
      <span class="cat"><span class="dot" style="background:${cat.color}"></span>${cat.name}</span>
      <span class="bar-track"><span class="bar-fill ${over ? 'over' : ''}" style="display:block;width:${Math.round(share * 100)}%"></span></span>
      <span class="nums"><b>${money(actual)}</b> / ${money(plan)}${over ? ` <span class="over">${moneySigned(actual - plan)}</span>` : ''}</span>
    </div>`;
  }).join('');

  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 8)
    .map((tx) => {
      const cat = categoryOf(tx.category);
      return `<tr>
        <td>${shortDate(tx.date)}<div class="tx-cat">${esc(cat.name)}</div></td>
        <td>${esc(tx.desc)}</td>
        <td class="num">${moneyExact(tx.amount)}</td>
      </tr>`;
    }).join('');

  const trend = [...state.history];
  trend[trend.length - 1] = { month: state.month, spent: Math.round(spent) };

  return `
  <div class="page-head">
    <div>
      <h1>${esc(state.household)}</h1>
      <p class="lede">Your ${esc(monthLabel(state.month))} budget at a glance — what came in, what went out, and what is left for the last ${daysLeft} days of the month.</p>
    </div>
    <a class="btn amber" href="#/expenses">+ Add an expense</a>
  </div>
  ${tiles}
  <div class="grid grid-main mt">
    <section class="card">
      <div class="card-head"><h2>Budget vs. actual</h2><span class="hint">planned → spent</span></div>
      ${budgetRows}
      <p class="small muted mt">Nothing is over budget yet — housing is paid in full and savings transfers are on schedule. Groceries and transport are tracking closest to plan, so they are the two to watch in the last four days.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Where it went</h2><span class="pill">${pct(spent / income)} of income</span></div>
      <div class="chart-box">${donutChart(byCat, CATEGORIES)}</div>
      <div class="legend">${donutLegend(byCat, CATEGORIES)}</div>
    </section>
  </div>
  <div class="grid grid-wide mt">
    <section class="card">
      <div class="card-head"><h2>Spending trend — 6 months</h2><span class="hint">amber bar is this month</span></div>
      <div class="chart-box">${barChart(trend)}</div>
      <p class="small muted">November is running about $1,000 under October so far, mostly because the car insurance landed on the 8th and the mortgage is already paid.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Latest expenses</h2><a href="#/expenses">See all →</a></div>
      <table>
        <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
        <tbody>${recent}</tbody>
      </table>
    </section>
  </div>`;
}
