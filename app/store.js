// store.js — the household's budget state: load, save, and derived totals.
// State lives in localStorage when the browser allows it and falls back to
// memory otherwise, so the site still works on a hosted page that blocks
// storage. Every view reads through here, so edits on one page show up
// everywhere else at once.

import { CATEGORIES, SEED } from './data.js';

const KEY = 'homeledger-state-v1';

let memoryState = null;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

/** The current state object. Callers may mutate it, then call save(). */
export function getState() {
  if (memoryState) return memoryState;
  const stored = loadStored();
  memoryState = stored ? mergeSeed(stored) : clone(SEED);
  return memoryState;
}

/** Fill any fields a stored state is missing with the seed's values. */
function mergeSeed(stored) {
  const base = clone(SEED);
  return {
    month: stored.month || base.month,
    household: stored.household || base.household,
    income: Array.isArray(stored.income) ? stored.income : base.income,
    plan: { ...base.plan, ...(stored.plan || {}) },
    transactions: Array.isArray(stored.transactions) ? stored.transactions : base.transactions,
    goals: Array.isArray(stored.goals) ? stored.goals : base.goals,
    history: Array.isArray(stored.history) ? stored.history : base.history,
  };
}

/** Persist the current state. Safe to call even when storage is blocked. */
export function save() {
  if (!memoryState) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memoryState));
  } catch (err) {
    // Storage unavailable (private mode, hosted sandbox): keep memory copy.
  }
}

/** Restore the sample household and clear stored edits. */
export function resetAll() {
  memoryState = clone(SEED);
  save();
}

/** Total monthly income from every income line. */
export function totalIncome(state) {
  return state.income.reduce((sum, line) => sum + Number(line.amount || 0), 0);
}

/** Total planned spend across every category. */
export function totalPlanned(state) {
  return CATEGORIES.reduce((sum, cat) => sum + Number(state.plan[cat.id] || 0), 0);
}

/** Actual spend per category, from the transaction list. */
export function spentByCategory(state) {
  const spent = {};
  for (const cat of CATEGORIES) spent[cat.id] = 0;
  for (const tx of state.transactions) {
    if (spent[tx.category] === undefined) spent[tx.category] = 0;
    spent[tx.category] += Number(tx.amount || 0);
  }
  return spent;
}

/** Total actually spent this month (all transactions). */
export function totalSpent(state) {
  return state.transactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
}

/** Total saved across every goal, and the goals' combined target. */
export function totalSaved(state) {
  return state.goals.reduce((sum, g) => sum + Number(g.saved || 0), 0);
}
export function totalGoalTarget(state) {
  return state.goals.reduce((sum, g) => sum + Number(g.target || 0), 0);
}

/** Money left to spend: income minus actual spend. */
export function moneyLeft(state) {
  return totalIncome(state) - totalSpent(state);
}

/** Look a category up by id; falls back to a grey "Other". */
export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Other', color: '#5f6f66', icon: '•' };
}

/** Next free transaction id (t21, t22, …). */
export function nextTxId(state) {
  let n = 0;
  for (const tx of state.transactions) {
    const m = /^t(\d+)$/.exec(tx.id || '');
    if (m) n = Math.max(n, Number(m[1]));
  }
  return 't' + String(n + 1).padStart(2, '0');
}

/** Next free goal id (g5, g6, …). */
export function nextGoalId(state) {
  let n = 0;
  for (const g of state.goals) {
    const m = /^g(\d+)$/.exec(g.id || '');
    if (m) n = Math.max(n, Number(m[1]));
  }
  return 'g' + (n + 1);
}
