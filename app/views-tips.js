// views-tips.js — the Guides page: short, specific budgeting guides plus
// an interactive emergency-fund calculator that uses the household's own
// numbers as its starting point.

import { money, esc } from './format.js';
import { getState } from './store.js';

/** Essential monthly spending = the planned needs categories. */
const NEEDS = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];

function essentialsOf(state) {
  return NEEDS.reduce((sum, id) => sum + (state.plan[id] || 0), 0);
}

const GUIDES = [
  {
    kicker: 'Start here',
    title: 'The 50 / 30 / 20 rule, in plain English',
    body: 'Split take-home pay into three buckets: about 50% for needs (housing, groceries, transport, bills), 30% for wants (eating out, streaming, hobbies), 20% for savings and extra debt payments. It is a compass, not a law — a household in an expensive city may run 60 / 25 / 15 and still be doing fine.',
    points: [
      'Work from take-home pay, not salary before tax.',
      'If needs top 60%, fix housing or transport first — small cuts elsewhere will not move it.',
      'Count extra debt payments as savings, not spending.',
    ],
  },
  {
    kicker: 'Groceries',
    title: 'Feed a family of four on $620 a month',
    body: 'Groceries are the most flexible big line in most budgets. This household spends $620 — about $155 a week — by shopping once, cooking from what is already in the cupboard, and treating takeaway as a planned line, not a fallback.',
    points: [
      'Plan five dinners, not seven — two nights eat leftovers or pantry food.',
      'Shop with a list and a full stomach; impulse buys cluster at the till.',
      'Buy the store brand for staples (rice, pasta, tinned tomatoes) and save the brand money for the two or three items you really taste.',
    ],
  },
  {
    kicker: 'Bills',
    title: 'Tame the bills that surprise you',
    body: 'The budget-killers are rarely the weekly shop — they are the quarterly water bill, the annual car insurance and the school trip. Add them up for the year, divide by twelve, and set that much aside every month in a "bills" pot.',
    points: [
      'List every irregular bill with its month and amount.',
      'A $1,320 annual car insurance bill is $110 a month — painless as a monthly line, painful as a surprise.',
      'Review subscriptions every January: the average household finds two it forgot.',
    ],
  },
  {
    kicker: 'Debt',
    title: 'Pay debt off in the right order',
    body: 'Two methods work. The avalanche pays the highest interest rate first and costs the least overall. The snowball pays the smallest balance first and wins on motivation. Pick the one you will actually stick to — the best method is the finished one.',
    points: [
      'Minimum payments on everything, every extra dollar on one target debt.',
      'A $2,000 balance at 22% costs about $37 a month in interest alone.',
      'Never pay a debt with another debt — a balance transfer only helps if the new rate is truly lower and the old card stays cut up.',
    ],
  },
  {
    kicker: 'Saving',
    title: 'The emergency fund, without the guilt',
    body: 'Start with $1,000, then build toward 3–6 months of essential spending. It is not for holidays or a new sofa — it is for the boiler breaking in February. Use the calculator below to find your number.',
    points: [
      'Keep it in a separate savings account you can reach in a day, not in the spending account.',
      'Rebuild it after every use, even $25 a month counts.',
      'One income in the household? Aim for the 6-month end of the range.',
    ],
  },
  {
    kicker: 'Monthly habit',
    title: 'The 20-minute money date',
    body: 'Once a month, sit down together for twenty minutes: look at what was spent, move money to goals, and pick one thing to change next month. Households that do this argue about money less — the numbers stop being a surprise.',
    points: [
      'Same day every month — the 1st, or the day after payday.',
      'Celebrate what worked before fixing what did not.',
      'One change per month is enough. Twelve changes a year transform a budget.',
    ],
  },
];

export function renderTips() {
  const state = getState();
  const essentials = essentialsOf(state); // planned needs: housing, food, transport, bills, health, kids
  const savedSoFar = (state.goals.find((g) => g.id === 'g1') || { saved: 0 }).saved;
  const months = 3;
  const guides = GUIDES.map((g) => `
    <article class="card guide">
      <div class="kicker">${g.kicker}</div>
      <h3>${esc(g.title)}</h3>
      <p>${esc(g.body)}</p>
      <ul>${g.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </article>`).join('');

  return `
  <div class="page-head">
    <div>
      <h1>Budgeting guides</h1>
      <p class="lede">Short, specific guides for the money questions a household actually asks — written around real numbers, not vague advice.</p>
    </div>
  </div>

  <section class="card">
    <h2>Emergency-fund calculator</h2>
    <p class="lede">How much should your safety net hold? Multiply your essential monthly spending by the months you want covered.</p>
    <form id="fund-calc">
      <div class="form-row">
        <div class="field">
          <label for="fund-monthly">Essential spending per month ($)</label>
          <input type="number" id="fund-monthly" min="0" step="10" value="${essentials}">
        </div>
        <div class="field">
          <label for="fund-months">Months to cover</label>
          <select id="fund-months">
            <option value="3" selected>3 months — two incomes, stable jobs</option>
            <option value="6">6 months — the usual target</option>
            <option value="9">9 months — one income or freelance</option>
          </select>
        </div>
      </div>
      <button class="btn" type="submit">Calculate my target</button>
    </form>
    <div class="calc-result" id="fund-result" role="status">
      Your household spends about <b>${money(essentials)}</b> a month on essentials, so a ${months}-month fund is <b>${money(essentials * months)}</b>. You have <b>${money(savedSoFar)}</b> saved — <b>${money(essentials * months - savedSoFar)}</b> to go.
    </div>
    <p class="small muted mt">Essentials here are your planned needs — housing, groceries, transport, utilities, health and kids — which add up to ${money(essentials)} a month. Edit the monthly figure above if your essentials differ.</p>
  </section>

  <div class="guide-list mt">${guides}</div>`;
}

/** Wire up the calculator after the page renders. */
export function bindTips(root) {
  const form = root.querySelector('#fund-calc');
  if (!form) return;
  const state = getState();
  const emergencyGoal = state.goals.find((g) => g.id === 'g1');
  const savedSoFar = emergencyGoal ? emergencyGoal.saved : 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const monthly = Math.max(0, Number(root.querySelector('#fund-monthly').value) || 0);
    const months = Number(root.querySelector('#fund-months').value) || 6;
    const target = monthly * months;
    const toGo = Math.max(0, target - savedSoFar);
    const result = root.querySelector('#fund-result');
    if (result) {
      result.innerHTML = `At <b>${money(monthly)}</b> a month of essentials, a ${months}-month fund is <b>${money(target)}</b>. ` +
        `You have <b>${money(savedSoFar)}</b> saved — <b>${toGo > 0 ? money(toGo) + ' to go' : 'fully funded!'}</b>`;
    }
  });
}
