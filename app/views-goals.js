// views-goals.js — the Savings Goals page: every goal with its progress,
// a way to add money to it, and a form to start a new goal.

import { money, pct, esc } from './format.js';
import { getState, save, nextGoalId, totalSaved, totalGoalTarget } from './store.js';

export function renderGoals() {
  const state = getState();
  const totalTarget = totalGoalTarget(state);
  const totalSavedNow = totalSaved(state);

  const cards = state.goals.map((goal) => {
    const share = goal.target > 0 ? goal.saved / goal.target : 0;
    const left = Math.max(0, goal.target - goal.saved);
    const done = goal.saved >= goal.target;
    return `<article class="goal">
      <div class="goal-top">
        <b>${esc(goal.name)}</b>
        <span class="pill ${done ? 'good' : ''}">${done ? 'Reached!' : pct(share) + ' funded'}</span>
      </div>
      <div class="bar-track"><span class="bar-fill ${done ? '' : 'amber'}" style="display:block;width:${Math.round(Math.min(share, 1) * 100)}%"></span></div>
      <div class="goal-meta">
        <span><b>${money(goal.saved)}</b> saved of ${money(goal.target)}</span>
        <span>${done ? 'Goal reached — time to celebrate, then set the next one.' : money(left) + ' to go'}</span>
      </div>
      <p class="small muted">${esc(goal.note || '')}</p>
      <form class="btn-row" data-contribute="${goal.id}">
        <label class="small" for="add-${goal.id}">Add to this goal ($)</label>
        <input type="number" id="add-${goal.id}" min="1" step="5" placeholder="50" style="width:110px" required>
        <button class="btn small" type="submit">Add savings</button>
        <button class="btn danger small" type="button" data-remove-goal="${goal.id}">Remove goal</button>
      </form>
    </article>`;
  }).join('');

  return `
  <div class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">Saving works best with a name and a number on it. ${money(totalSavedNow)} saved so far toward ${money(totalTarget)} of goals — add money to a goal whenever a paycheque lands.</p>
    </div>
    <span class="pill good">${pct(totalSavedNow / totalTarget)} of all goals funded</span>
  </div>

  <div class="grid grid-wide">
    <section class="card">
      <h2>Your goals</h2>
      ${cards}
    </section>

    <div class="grid">
      <section class="card">
        <h2>Start a new goal</h2>
        <form id="add-goal">
          <div class="field">
            <label for="goal-name">Goal name</label>
            <input type="text" id="goal-name" placeholder="e.g. New washing machine" required maxlength="60">
          </div>
          <div class="form-row">
            <div class="field">
              <label for="goal-target">Target ($)</label>
              <input type="number" id="goal-target" min="1" step="10" placeholder="1000" required>
            </div>
            <div class="field">
              <label for="goal-saved">Already saved ($)</label>
              <input type="number" id="goal-saved" min="0" step="10" value="0">
            </div>
          </div>
          <div class="field">
            <label for="goal-note">Why it matters (optional)</label>
            <input type="text" id="goal-note" placeholder="e.g. The old one leaks every spin" maxlength="120">
          </div>
          <button class="btn" type="submit">Create goal</button>
          <p class="small muted" id="goal-status" role="status"></p>
        </form>
      </section>
      <section class="card">
        <h2>Make saving automatic</h2>
        <p>Goals get reached on payday, not on willpower. Three habits that work for most households:</p>
        <ul>
          <li><b>Pay yourself first.</b> Move the savings line out of the account on payday, before spending starts.</li>
          <li><b>One goal at a time.</b> Splitting $2,000 across four goals feels slow; finishing one feels like winning.</li>
          <li><b>Round windfalls down.</b> A refund or a rebate goes straight to the nearest goal — it was never in the budget.</li>
        </ul>
        <p class="small muted">At the current pace — $800 a month into the emergency fund, $400 on each payday — it reaches its $10,000 target in about 5 more months.</p>
      </section>
    </div>
  </div>`;
}

/** Wire up the goals page after it renders. `rerender` redraws the page. */
export function bindGoals(root, rerender) {
  root.querySelectorAll('[data-contribute]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const state = getState();
      const goal = state.goals.find((g) => g.id === form.dataset.contribute);
      if (!goal) return;
      const input = form.querySelector('input[type="number"]');
      const amount = Math.max(0, Number(input.value) || 0);
      if (amount <= 0) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      save();
      rerender();
    });
  });

  root.querySelectorAll('[data-remove-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = getState();
      state.goals = state.goals.filter((g) => g.id !== btn.dataset.removeGoal);
      save();
      rerender();
    });
  });

  const form = root.querySelector('#add-goal');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    const state = getState();
    const name = root.querySelector('#goal-name').value.trim();
    const target = Number(root.querySelector('#goal-target').value);
    const saved = Math.max(0, Number(root.querySelector('#goal-saved').value) || 0);
    const note = root.querySelector('#goal-note').value.trim();
    if (!name || !(target > 0)) return;
    state.goals.push({ id: nextGoalId(state), name, target, saved, note });
    save();
    rerender();
    const status = document.getElementById('goal-status');
    if (status) status.textContent = `Goal "${name}" created.`;
  });
}
