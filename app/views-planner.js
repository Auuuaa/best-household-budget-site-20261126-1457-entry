// views-planner.js — the Planner page: set income, allocate every dollar,
// and check the split against the 50/30/20 rule.

import { money, moneySigned, pct, esc } from './format.js';
import { CATEGORIES } from './data.js';
import { getState, save, resetAll, totalIncome, totalPlanned } from './store.js';

const TEMPLATES = {
  balanced: {
    name: 'Balanced month',
    note: 'The household’s usual split — needs covered, wants modest, about a third saved.',
    plan: { housing: 1850, groceries: 620, transport: 380, utilities: 240, dining: 240, entertainment: 180, health: 180, kids: 300, personal: 180, savings: 2000 },
  },
  frugal: {
    name: 'Tight month',
    note: 'Tighter wants, savings pushed to $2,730 — for months with a big bill coming.',
    plan: { housing: 1850, groceries: 560, transport: 340, utilities: 230, dining: 120, entertainment: 80, health: 180, kids: 220, personal: 90, savings: 2730 },
  },
  saver: {
    name: 'Maximum saver',
    note: 'Wants cut to the bone, savings near 45% — a short sprint, not a lifestyle.',
    plan: { housing: 1850, groceries: 520, transport: 320, utilities: 220, dining: 90, entertainment: 60, health: 180, kids: 200, personal: 80, savings: 2880 },
  },
};

// Needs / wants / savings groups for the 50/30/20 check.
const NEEDS = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
const WANTS = ['dining', 'entertainment', 'personal'];
const SAVINGS = ['savings'];

export function renderPlanner() {
  const state = getState();
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const remaining = income - planned;

  const incomeLines = state.income.map((line, i) => `
    <div class="form-row">
      <div class="field"><label for="inc-label-${i}">Income source ${i + 1}</label>
        <input type="text" id="inc-label-${i}" data-income-label="${i}" value="${esc(line.label)}"></div>
      <div class="field"><label for="inc-amount-${i}">Amount / month</label>
        <input type="number" id="inc-amount-${i}" data-income-amount="${i}" min="0" step="10" value="${line.amount}"></div>
    </div>`).join('');

  const rows = CATEGORIES.map((cat) => {
    const value = state.plan[cat.id] || 0;
    return `<div class="plan-row">
      <span class="cat"><span class="dot" style="background:${cat.color}"></span> ${cat.name}</span>
      <input type="range" min="0" max="${Math.max(2000, Math.round(income * 0.6))}" step="10" value="${value}" data-plan-slider="${cat.id}" aria-label="${cat.name} planned amount">
      <input type="number" min="0" step="10" value="${value}" data-plan-amount="${cat.id}" aria-label="${cat.name} planned amount in dollars">
    </div>`;
  }).join('');

  const needs = NEEDS.reduce((s, id) => s + (state.plan[id] || 0), 0);
  const wants = WANTS.reduce((s, id) => s + (state.plan[id] || 0), 0);
  const saved = SAVINGS.reduce((s, id) => s + (state.plan[id] || 0), 0);

  return `
  <div class="page-head">
    <div>
      <h1>Monthly budget planner</h1>
      <p class="lede">Give every dollar a job before the month starts. Drag a slider or type an amount — the totals and the 50/30/20 check update as you go, and your plan is saved in this browser.</p>
    </div>
    <span class="pill ${remaining < 0 ? 'warn' : 'good'}">${remaining < 0 ? money(-remaining) + ' over income' : money(remaining) + ' left to assign'}</span>
  </div>

  <div class="grid grid-wide">
    <section class="card">
      <h2>Income — ${money(income)} a month</h2>
      ${incomeLines}
      <div class="btn-row">
        <button class="btn small" id="add-income">+ Add income source</button>
        <button class="btn ghost small" id="remove-income">Remove last</button>
      </div>
      <h2 class="mt">Plan each category</h2>
      ${rows}
      <div class="btn-row mt">
        <button class="btn" id="save-plan">Save plan</button>
        <button class="btn ghost" id="reset-plan">Reset to sample</button>
      </div>
      <p class="small muted" id="plan-status" role="status"></p>
    </section>

    <div class="grid">
      <section class="card">
        <h2>The 50 / 30 / 20 check</h2>
        <p class="small muted">Needs should be about half your income, wants about a third, savings a fifth. Your plan right now:</p>
        <div class="rule-strip">
          <div class="rule-box"><b>${pct(needs / income)}</b><span>Needs — ${money(needs)}</span></div>
          <div class="rule-box"><b>${pct(wants / income)}</b><span>Wants — ${money(wants)}</span></div>
          <div class="rule-box"><b>${pct(saved / income)}</b><span>Savings — ${money(saved)}</span></div>
        </div>
        <p class="mt">${ruleVerdict(needs / income, wants / income, saved / income)}</p>
        <h3 class="mt">Try a template</h3>
        <div class="btn-row">
          ${Object.entries(TEMPLATES).map(([key, t]) => `<button class="btn ghost small" data-template="${key}">${t.name}</button>`).join('')}
        </div>
        <p class="small muted mt" id="template-note">Pick a template to see its split — it fills the planner on the left.</p>
      </section>
      <section class="card">
        <h2>How the numbers add up</h2>
        <table>
          <tbody>
            <tr><td>Total income</td><td class="num"><b>${money(income)}</b></td></tr>
            <tr><td>Planned spending</td><td class="num">${money(planned)}</td></tr>
            <tr><td>Left unassigned</td><td class="num"><b>${moneySigned(remaining)}</b></td></tr>
          </tbody>
        </table>
        <p class="small muted mt">A plan that assigns all of it — even the "left over" into savings — beats a plan with money drifting. If the number is negative, trim a want first: dining and entertainment move the needle fastest.</p>
      </section>
    </div>
  </div>`;
}

function ruleVerdict(needs, wants, saved) {
  if (saved >= 0.2 && needs <= 0.55) {
    return `<span class="pill good">On track</span> Needs are under control and savings hit the 20% mark. Keep this split and the emergency fund grows every single month.`;
  }
  if (needs > 0.6) {
    return `<span class="pill warn">Needs-heavy</span> Over 60% of income goes to needs, mostly housing. That is normal in an expensive city — protect savings first and trim wants, not groceries.`;
  }
  if (saved < 0.15) {
    return `<span class="pill amber">Savings light</span> Under 15% saved. Try the Saver template, or move $50 from dining and entertainment into savings — small moves compound.`;
  }
  return `<span class="pill good">Close to the rule</span> A solid split. Nudge savings toward 20% when a bill drops off and you are there.`;
}

/** Wire up the planner's controls after it renders. */
export function bindPlanner(root) {
  const state = getState();

  const syncRow = (id) => {
    const slider = root.querySelector(`[data-plan-slider="${id}"]`);
    const amount = root.querySelector(`[data-plan-amount="${id}"]`);
    if (slider && amount) {
      amount.value = slider.value;
      state.plan[id] = Number(slider.value);
    }
  };
  root.querySelectorAll('[data-plan-slider]').forEach((slider) => {
    slider.addEventListener('input', () => {
      syncRow(slider.dataset.planSlider);
      refreshTotals(root);
    });
  });
  root.querySelectorAll('[data-plan-amount]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.dataset.planAmount;
      const slider = root.querySelector(`[data-plan-slider="${id}"]`);
      if (slider) slider.value = input.value;
      state.plan[id] = Math.max(0, Number(input.value) || 0);
      refreshTotals(root);
    });
  });

  root.querySelectorAll('[data-template]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = TEMPLATES[btn.dataset.template];
      if (!t) return;
      state.plan = { ...t.plan };
      rerenderPlanner();
      const note = document.getElementById('template-note');
      if (note) note.textContent = t.name + ' — ' + t.note;
      const status = document.getElementById('plan-status');
      if (status) status.textContent = 'Template loaded — press Save plan to keep it.';
    });
  });

  const addIncomeBtn = root.querySelector('#add-income');
  if (addIncomeBtn) addIncomeBtn.addEventListener('click', () => {
    readIncomeFields(root);
    state.income.push({ label: 'Extra income', amount: 0 });
    save();
    rerenderPlanner();
  });

  const removeIncomeBtn = root.querySelector('#remove-income');
  if (removeIncomeBtn) removeIncomeBtn.addEventListener('click', () => {
    if (state.income.length <= 1) return;
    readIncomeFields(root);
    state.income.pop();
    save();
    rerenderPlanner();
  });

  const saveBtn = root.querySelector('#save-plan');
  if (saveBtn) saveBtn.addEventListener('click', () => {
    readIncomeFields(root);
    save();
    const status = document.getElementById('plan-status');
    if (status) status.textContent = 'Saved — your plan is stored in this browser.';
  });

  const resetBtn = root.querySelector('#reset-plan');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    resetAll();
    rerenderPlanner();
    const status = document.getElementById('plan-status');
    if (status) status.textContent = 'Sample plan restored.';
  });
}

/** Read the income fields back into state (shared by save/add/remove). */
function readIncomeFields(root) {
  const state = getState();
  state.income.forEach((line, i) => {
    const label = root.querySelector(`[data-income-label="${i}"]`);
    const amount = root.querySelector(`[data-income-amount="${i}"]`);
    if (label) line.label = label.value.trim() || line.label;
    if (amount) line.amount = Math.max(0, Number(amount.value) || 0);
  });
}

/** Re-render the planner page in place and re-bind its controls. */
function rerenderPlanner() {
  const app = document.getElementById('app');
  app.innerHTML = renderPlanner();
  bindPlanner(app);
}

/** Recompute the summary numbers live while sliders move. */
function refreshTotals(root) {
  const state = getState();
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const remaining = income - planned;
  const pill = root.querySelector('.page-head .pill');
  if (pill) {
    pill.textContent = remaining < 0 ? money(-remaining) + ' over income' : money(remaining) + ' left to assign';
    pill.className = 'pill ' + (remaining < 0 ? 'warn' : 'good');
  }
}
