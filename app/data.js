// data.js — the sample household every fresh visitor starts with.
// A two-income family of four in November 2026. All figures are editable
// from the Planner and Expenses pages, and stored in the browser.

export const CATEGORIES = [
  { id: 'housing',      name: 'Housing',      color: '#1d4d3b', icon: '⌂' },
  { id: 'groceries',    name: 'Groceries',    color: '#2f7d6b', icon: '◉' },
  { id: 'transport',    name: 'Transport',    color: '#4a7fa5', icon: '➤' },
  { id: 'utilities',    name: 'Utilities',    color: '#b98a1d', icon: '⚡' },
  { id: 'dining',       name: 'Dining out',   color: '#c65b3c', icon: '🍽' },
  { id: 'entertainment',name: 'Entertainment',color: '#7a6aa8', icon: '♪' },
  { id: 'health',       name: 'Health',       color: '#3d8f7a', icon: '+' },
  { id: 'kids',         name: 'Kids & school',color: '#8a6d3b', icon: '✎' },
  { id: 'personal',     name: 'Personal',     color: '#5f6f66', icon: '✦' },
  { id: 'savings',      name: 'Savings',      color: '#e8a33d', icon: '⬢' },
];

export const SEED = {
  month: '2026-11',
  household: 'The Alvarez household — 2 adults, 2 kids',
  income: [
    { label: 'Salary — Maya (teacher)', amount: 3600 },
    { label: 'Salary — Daniel (electrician)', amount: 2800 },
  ],
  // Planned spend per category for the month.
  plan: {
    housing: 1850,
    groceries: 620,
    transport: 380,
    utilities: 240,
    dining: 240,
    entertainment: 180,
    health: 180,
    kids: 300,
    personal: 180,
    savings: 2000,
  },
  transactions: [
    { id: 't01', date: '2026-11-26', desc: 'Weekly shop — GreenMart', category: 'groceries', amount: 148.20 },
    { id: 't02', date: '2026-11-25', desc: 'Mortgage payment', category: 'housing', amount: 1850.00 },
    { id: 't03', date: '2026-11-25', desc: 'Electric bill — City Power', category: 'utilities', amount: 96.40 },
    { id: 't04', date: '2026-11-24', desc: 'Fuel — Route 9 station', category: 'transport', amount: 52.00 },
    { id: 't05', date: '2026-11-23', desc: 'Pizza night with the kids', category: 'dining', amount: 38.50 },
    { id: 't06', date: '2026-11-22', desc: 'Transfer to emergency fund', category: 'savings', amount: 400.00 },
    { id: 't07', date: '2026-11-21', desc: 'Pharmacy — flu shots', category: 'health', amount: 64.00 },
    { id: 't08', date: '2026-11-20', desc: 'School lunches — November', category: 'kids', amount: 120.00 },
    { id: 't09', date: '2026-11-19', desc: 'Streaming + movie rental', category: 'entertainment', amount: 28.99 },
    { id: 't10', date: '2026-11-18', desc: 'Weekly shop — GreenMart', category: 'groceries', amount: 132.75 },
    { id: 't11', date: '2026-11-17', desc: 'Bus passes — both kids', category: 'transport', amount: 60.00 },
    { id: 't12', date: '2026-11-15', desc: 'Haircuts — Maya & Leo', category: 'personal', amount: 54.00 },
    { id: 't13', date: '2026-11-14', desc: 'Water bill', category: 'utilities', amount: 58.30 },
    { id: 't14', date: '2026-11-12', desc: 'Birthday gift — Grandma', category: 'personal', amount: 45.00 },
    { id: 't15', date: '2026-11-10', desc: 'Weekly shop — GreenMart', category: 'groceries', amount: 141.60 },
    { id: 't16', date: '2026-11-08', desc: 'Car insurance — monthly', category: 'transport', amount: 112.00 },
    { id: 't17', date: '2026-11-06', desc: 'Transfer to emergency fund', category: 'savings', amount: 400.00 },
    { id: 't18', date: '2026-11-04', desc: 'School supplies — art class', category: 'kids', amount: 36.80 },
    { id: 't19', date: '2026-11-02', desc: 'Internet — November', category: 'utilities', amount: 69.00 },
    { id: 't20', date: '2026-11-01', desc: 'Takeaway — Friday treat', category: 'dining', amount: 29.40 },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6250, note: '3 months of essentials — the safety net first.' },
    { id: 'g2', name: 'Family holiday — coast trip', target: 2400, saved: 1475, note: 'July 2027: cabin, fuel and food for a week away.' },
    { id: 'g3', name: 'New car down payment', target: 5000, saved: 1830, note: 'Replace the 2012 hatchback before next winter.' },
    { id: 'g4', name: 'Kids’ college starter', target: 3000, saved: 420, note: '$50 a month each — small now, big later.' },
  ],
  // Actual spend per month for the last six months (for the trend chart).
  history: [
    { month: '2026-06', spent: 4810 },
    { month: '2026-07', spent: 5240 },
    { month: '2026-08', spent: 4985 },
    { month: '2026-09', spent: 5120 },
    { month: '2026-10', spent: 4960 },
    { month: '2026-11', spent: 3937 },
  ],
};
