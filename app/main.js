// main.js — HomeLedger boot and hash router.
// Routes: #/ dashboard, #/planner, #/expenses, #/goals, #/tips.
// Each view renders into #app; views that take input re-bind after render.

import { renderDashboard } from './views-dashboard.js';
import { renderPlanner, bindPlanner } from './views-planner.js';
import { renderExpenses, bindExpenses } from './views-expenses.js';
import { renderGoals, bindGoals } from './views-goals.js';
import { renderTips, bindTips } from './views-tips.js';

const app = document.getElementById('app');

const ROUTES = {
  '': { render: renderDashboard, bind: null, label: 'Dashboard' },
  planner: { render: renderPlanner, bind: bindPlanner, label: 'Planner' },
  expenses: { render: renderExpenses, bind: bindExpenses, label: 'Expenses' },
  goals: { render: renderGoals, bind: bindGoals, label: 'Savings Goals' },
  tips: { render: renderTips, bind: bindTips, label: 'Guides' },
};

/** Redraw the current route. `arg` is passed to views that take one. */
function renderRoute(route, arg) {
  const page = ROUTES[route] || ROUTES[''];
  if (route === 'expenses') {
    app.innerHTML = page.render(arg || 'all');
    page.bind(app, (nextFilter) => renderRoute('expenses', nextFilter));
  } else if (route === 'goals') {
    app.innerHTML = page.render();
    page.bind(app, () => renderRoute('goals'));
  } else {
    app.innerHTML = page.render();
    if (page.bind) page.bind(app);
  }
  document.title = 'HomeLedger — ' + page.label;
  setActiveNav(route);
  window.scrollTo(0, 0);
}

/** Highlight the nav link for the current route. */
function setActiveNav(route) {
  document.querySelectorAll('.site-nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === route);
  });
}

function currentRoute() {
  const hash = window.location.hash || '#/';
  return hash.replace(/^#\/?/, '').split('/')[0];
}

window.addEventListener('hashchange', () => renderRoute(currentRoute()));
renderRoute(currentRoute());
