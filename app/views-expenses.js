// views-expenses.js — the Expenses page: add, filter and remove the
// household's transactions, with a running monthly total per category.

import { money, moneyExact, shortDate, esc } from './format.js';
import { CATEGORIES } from './data.js';
import { getState, save, totalSpent, spentByCategory, categoryOf, nextTxId } from './store.js';

export function renderExpenses(filter = 'all') {
  const state = getState();
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);

  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  const counts = {};
  for (const tx of state.transactions) counts[tx.category] = (counts[tx.category] || 0) + 1;
  const filters = ['all', ...CATEGORIES.map((c) => c.id)].map((id) => {
    const label = id === 'all' ? `All categories (${state.transactions.length})` : `${categoryOf(id).name} (${counts[id] || 0})`;
    const active = id === filter ? ' active' : '';
    return `<button class="btn ghost small${active}" data-filter="${id}">${label}</button>`;
  }).join('');

  const list = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((tx) => filter === 'all' || tx.category === filter)
    .map((tx) => {
      const cat = categoryOf(tx.category);
      return `<tr>
        <td>${shortDate(tx.date)}<div class="tx-cat">${esc(cat.name)}</div></td>
        <td>${esc(tx.desc)}</td>
        <td class="num">${moneyExact(tx.amount)}</td>
        <td class="num"><button class="btn danger small" data-delete="${tx.id}">Delete</button></td>
      </tr>`;
    }).join('');

  const shown = filter === 'all' ? state.transactions.length : state.transactions.filter((t) => t.category === filter).length;
  const shownTotal = filter === 'all' ? spent : (byCat[filter] || 0);

  return `
  <div class="page-head">
    <div>
      <h1>Expenses</h1>
      <p class="lede">Every dollar out, in one list. Add spending as it happens and the dashboard, the donut and the budget bars update with it.</p>
    </div>
    <span class="pill">${money(spent)} spent in November</span>
  </div>

  <div class="grid grid-wide">
    <section class="card">
      <h2>Add an expense</h2>
      <form id="add-expense">
        <div class="field">
          <label for="tx-desc">What was it?</label>
          <input type="text" id="tx-desc" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="tx-amount">Amount ($)</label>
            <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required>
          </div>
          <div class="field">
            <label for="tx-date">Date</label>
            <input type="date" id="tx-date" value="2026-11-26" required>
          </div>
        </div>
        <div class="field">
          <label for="tx-category">Category</label>
          <select id="tx-category">${options}</select>
        </div>
        <button class="btn" type="submit">Add expense</button>
        <p class="small muted" id="tx-status" role="status"></p>
      </form>
      <h3 class="mt">This month by category</h3>
      ${CATEGORIES.map((c) => {
        const value = byCat[c.id] || 0;
        const plan = state.plan[c.id] || 0;
        const over = value > plan && plan > 0;
        return `<div class="budget-row">
          <span class="cat"><span class="dot" style="background:${c.color}"></span>${c.name}</span>
          <span class="bar-track"><span class="bar-fill ${over ? 'over' : ''}" style="display:block;width:${plan > 0 ? Math.round(Math.min(value / plan, 1) * 100) : 0}%"></span></span>
          <span class="nums"><b>${money(value)}</b> / ${money(plan)}</span>
        </div>`;
      }).join('')}
    </section>

    <section class="card">
      <div class="card-head"><h2>All transactions</h2><span class="hint">${shown} shown · ${money(shownTotal)}</span></div>
      <div class="btn-row" role="group" aria-label="Filter by category">${filters}</div>
      <table class="mt tx-table">
        <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${list || '<tr><td colspan="4" class="muted">Nothing in this category yet.</td></tr>'}</tbody>
      </table>
    </section>
  </div>`;
}

/** Wire up the expenses page after it renders. `rerender` redraws the page. */
export function bindExpenses(root, rerender) {
  const form = root.querySelector('#add-expense');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    const state = getState();
    const desc = root.querySelector('#tx-desc').value.trim();
    const amount = Number(root.querySelector('#tx-amount').value);
    const date = root.querySelector('#tx-date').value;
    const category = root.querySelector('#tx-category').value;
    if (!desc || !(amount > 0) || !date) return;
    state.transactions.unshift({
      id: nextTxId(state),
      date,
      desc,
      category,
      amount: Math.round(amount * 100) / 100,
    });
    save();
    rerender('all');
    const status = document.getElementById('tx-status');
    if (status) status.textContent = `Added ${desc} — $${amount.toFixed(2)}.`;
  });

  root.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => rerender(btn.dataset.filter));
  });

  root.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = getState();
      state.transactions = state.transactions.filter((tx) => tx.id !== btn.dataset.delete);
      save();
      rerender('all');
    });
  });
}
