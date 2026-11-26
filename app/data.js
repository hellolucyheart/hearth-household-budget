// data.js — the demo household's starting figures.
//
// Everything is in cents (185000 = $1,850.00) so money never wobbles on
// floating point. The Alvarez household: two salaries, a mortgage, two kids
// and a dog, living on $6,400 a month. The figures are invented but realistic,
// so every page opens with real numbers instead of empty states.

export const HOUSEHOLD_NAME = 'The Alvarez Household';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1e4d3b', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d4f', icon: '❋' },
  { id: 'transport', label: 'Transport', color: '#4a6fa5', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#c99a2e', icon: '◍' },
  { id: 'dining', label: 'Dining out', color: '#c25e2e', icon: '♨' },
  { id: 'entertainment', label: 'Entertainment', color: '#8a5a9e', icon: '♪' },
  { id: 'health', label: 'Health', color: '#3d8b8d', icon: '✚' },
  { id: 'kids', label: 'Kids', color: '#d97b9b', icon: '✿' },
  { id: 'pets', label: 'Pets', color: '#8a6d3b', icon: '🐾' },
  { id: 'shopping', label: 'Shopping', color: '#6b7c93', icon: '▣' },
  { id: 'income', label: 'Income', color: '#1e4d3b', icon: '↓' },
  { id: 'other', label: 'Other', color: '#9a8f7a', icon: '•' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

// Monthly budget caps for November 2026, in cents.
export const DEFAULT_BUDGETS = {
  housing: 185000,
  groceries: 75000,
  transport: 35000,
  utilities: 45000,
  dining: 20000,
  entertainment: 12000,
  health: 15000,
  kids: 25000,
  pets: 8000,
  shopping: 20000,
};

// Recurring bills. day = day of the month it is due.
export const DEFAULT_BILLS = [
  { id: 'bill-mortgage', name: 'Mortgage — First Bank', amount: 185000, day: 1, category: 'housing', autopay: true },
  { id: 'bill-gym', name: 'Gym membership', amount: 4500, day: 3, category: 'health', autopay: true },
  { id: 'bill-car-insurance', name: 'Car insurance', amount: 15600, day: 5, category: 'transport', autopay: true },
  { id: 'bill-internet', name: 'Internet — Fiber 500', amount: 8900, day: 8, category: 'utilities', autopay: true },
  { id: 'bill-electric', name: 'Electric bill', amount: 14200, day: 12, category: 'utilities', autopay: false },
  { id: 'bill-water', name: 'Water bill', amount: 6800, day: 15, category: 'utilities', autopay: false },
  { id: 'bill-streaming', name: 'Streaming bundle', amount: 1599, day: 18, category: 'entertainment', autopay: true },
  { id: 'bill-phone', name: 'Mobile plan (2 lines)', amount: 12400, day: 20, category: 'utilities', autopay: true },
];

// Savings goals, in cents.
export const DEFAULT_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 1200000, saved: 840000, monthly: 40000, note: 'Six months of essentials, for the unexpected.' },
  { id: 'goal-vacation', name: 'Family vacation — coast trip', target: 350000, saved: 212500, monthly: 25000, note: 'A week by the sea next summer, flights included.' },
  { id: 'goal-car', name: 'New car down payment', target: 800000, saved: 325000, monthly: 30000, note: 'Trade in the old sedan when the fund hits $8,000.' },
  { id: 'goal-college', name: 'Kids’ college fund', target: 2000000, saved: 410000, monthly: 20000, note: 'A little each month, compounding for years.' },
];

// Transactions: id, date, description, category, type, amount (cents, always positive).
// October is complete; November runs to the 26th, the day this site was built.
export const SEED_TRANSACTIONS = [
  // ---- June (trend history) ----
  { id: 't-jun-01', date: '2026-06-05', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jun-02', date: '2026-06-05', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jun-03', date: '2026-06-19', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jun-04', date: '2026-06-19', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jun-05', date: '2026-06-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-jun-06', date: '2026-06-03', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 16820 },
  { id: 't-jun-07', date: '2026-06-06', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5130 },
  { id: 't-jun-08', date: '2026-06-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-jun-09', date: '2026-06-09', description: 'Pharmacy — allergy meds', category: 'health', type: 'expense', amount: 2800 },
  { id: 't-jun-10', date: '2026-06-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 13875 },
  { id: 't-jun-11', date: '2026-06-13', description: 'Dinner — burger joint', category: 'dining', type: 'expense', amount: 5240 },
  { id: 't-jun-12', date: '2026-06-15', description: 'Kids’ summer camp deposit', category: 'kids', type: 'expense', amount: 6400 },
  { id: 't-jun-13', date: '2026-06-17', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 14250 },
  { id: 't-jun-14', date: '2026-06-21', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 4890 },
  // ---- July (trend history) ----
  { id: 't-jul-01', date: '2026-07-03', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jul-02', date: '2026-07-03', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jul-03', date: '2026-07-17', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jul-04', date: '2026-07-17', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-jul-05', date: '2026-07-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-jul-06', date: '2026-07-06', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 17110 },
  { id: 't-jul-07', date: '2026-07-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-jul-08', date: '2026-07-10', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5360 },
  { id: 't-jul-09', date: '2026-07-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 14520 },
  { id: 't-jul-10', date: '2026-07-15', description: 'Water bill', category: 'utilities', type: 'expense', amount: 6640 },
  { id: 't-jul-11', date: '2026-07-18', description: 'Dinner — taco truck', category: 'dining', type: 'expense', amount: 6120 },
  { id: 't-jul-12', date: '2026-07-20', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 13980 },
  { id: 't-jul-13', date: '2026-07-22', description: 'Vet visit — Biscuit', category: 'pets', type: 'expense', amount: 8800 },
  { id: 't-jul-14', date: '2026-07-24', description: 'Movie night — cinema', category: 'entertainment', type: 'expense', amount: 4600 },
  // ---- August (trend history) ----
  { id: 't-aug-01', date: '2026-08-07', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-aug-02', date: '2026-08-07', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-aug-03', date: '2026-08-21', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-aug-04', date: '2026-08-21', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-aug-05', date: '2026-08-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-aug-06', date: '2026-08-03', description: 'Gym membership', category: 'health', type: 'expense', amount: 4500 },
  { id: 't-aug-07', date: '2026-08-04', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 15940 },
  { id: 't-aug-08', date: '2026-08-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-aug-09', date: '2026-08-09', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 4975 },
  { id: 't-aug-10', date: '2026-08-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 15130 },
  { id: 't-aug-11', date: '2026-08-14', description: 'Dinner — Italian place', category: 'dining', type: 'expense', amount: 5780 },
  { id: 't-aug-12', date: '2026-08-18', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 14860 },
  { id: 't-aug-13', date: '2026-08-20', description: 'Mobile plan (2 lines)', category: 'utilities', type: 'expense', amount: 12400 },
  { id: 't-aug-14', date: '2026-08-25', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5210 },
  { id: 't-aug-15', date: '2026-08-26', description: 'Target — school supplies', category: 'kids', type: 'expense', amount: 9230 },
  // ---- September (trend history) ----
  { id: 't-sep-01', date: '2026-09-04', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-sep-02', date: '2026-09-04', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-sep-03', date: '2026-09-18', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-sep-04', date: '2026-09-18', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-sep-05', date: '2026-09-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-sep-06', date: '2026-09-07', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 16690 },
  { id: 't-sep-07', date: '2026-09-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-sep-08', date: '2026-09-11', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5040 },
  { id: 't-sep-09', date: '2026-09-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 14160 },
  { id: 't-sep-10', date: '2026-09-15', description: 'Water bill', category: 'utilities', type: 'expense', amount: 6790 },
  { id: 't-sep-11', date: '2026-09-16', description: 'Dentist — checkup', category: 'health', type: 'expense', amount: 8500 },
  { id: 't-sep-12', date: '2026-09-19', description: 'Dinner — sushi', category: 'dining', type: 'expense', amount: 6450 },
  { id: 't-sep-13', date: '2026-09-21', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 15120 },
  { id: 't-sep-14', date: '2026-09-23', description: 'Dog food — pet store', category: 'pets', type: 'expense', amount: 5870 },
  // ---- October income ----
  { id: 't-oct-01', date: '2026-10-02', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-oct-02', date: '2026-10-02', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-oct-03', date: '2026-10-16', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-oct-04', date: '2026-10-16', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-oct-05', date: '2026-10-23', description: 'Sold old bike on marketplace', category: 'income', type: 'income', amount: 18500 },
  // ---- October spending ----
  { id: 't-oct-06', date: '2026-10-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-oct-07', date: '2026-10-03', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 18640 },
  { id: 't-oct-08', date: '2026-10-04', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5200 },
  { id: 't-oct-09', date: '2026-10-05', description: 'Car insurance', category: 'transport', type: 'expense', amount: 15600 },
  { id: 't-oct-10', date: '2026-10-07', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 12480 },
  { id: 't-oct-11', date: '2026-10-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-oct-12', date: '2026-10-09', description: 'Pizza night — Tony’s', category: 'dining', type: 'expense', amount: 4230 },
  { id: 't-oct-13', date: '2026-10-10', description: 'Kids’ soccer fees', category: 'kids', type: 'expense', amount: 9500 },
  { id: 't-oct-14', date: '2026-10-11', description: 'Pharmacy — flu shots', category: 'health', type: 'expense', amount: 6000 },
  { id: 't-oct-15', date: '2026-10-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 13850 },
  { id: 't-oct-16', date: '2026-10-14', description: 'Uber — airport', category: 'transport', type: 'expense', amount: 2840 },
  { id: 't-oct-17', date: '2026-10-15', description: 'Water bill', category: 'utilities', type: 'expense', amount: 6540 },
  { id: 't-oct-18', date: '2026-10-16', description: 'Costco — bulk groceries', category: 'groceries', type: 'expense', amount: 21490 },
  { id: 't-oct-19', date: '2026-10-17', description: 'Movie night — cinema', category: 'entertainment', type: 'expense', amount: 4800 },
  { id: 't-oct-20', date: '2026-10-18', description: 'Streaming bundle', category: 'entertainment', type: 'expense', amount: 1599 },
  { id: 't-oct-21', date: '2026-10-19', description: 'Vet visit — Biscuit', category: 'pets', type: 'expense', amount: 9200 },
  { id: 't-oct-22', date: '2026-10-20', description: 'Mobile plan (2 lines)', category: 'utilities', type: 'expense', amount: 12400 },
  { id: 't-oct-23', date: '2026-10-21', description: 'Target — school supplies', category: 'kids', type: 'expense', amount: 8730 },
  { id: 't-oct-24', date: '2026-10-22', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 15230 },
  { id: 't-oct-25', date: '2026-10-24', description: 'Dinner — Thai place', category: 'dining', type: 'expense', amount: 5860 },
  { id: 't-oct-26', date: '2026-10-25', description: 'Amazon — winter coats', category: 'shopping', type: 'expense', amount: 12990 },
  { id: 't-oct-27', date: '2026-10-27', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 4950 },
  { id: 't-oct-28', date: '2026-10-28', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 11040 },
  { id: 't-oct-29', date: '2026-10-30', description: 'Dog food — pet store', category: 'pets', type: 'expense', amount: 6400 },
  { id: 't-oct-30', date: '2026-10-31', description: 'Halloween candy + pumpkins', category: 'kids', type: 'expense', amount: 3620 },
  // ---- November income ----
  { id: 't-nov-01', date: '2026-11-06', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-nov-02', date: '2026-11-06', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-nov-03', date: '2026-11-20', description: 'Paycheck — Mara Alvarez', category: 'income', type: 'income', amount: 160000 },
  { id: 't-nov-04', date: '2026-11-20', description: 'Paycheck — Daniel Alvarez', category: 'income', type: 'income', amount: 160000 },
  // ---- November spending ----
  { id: 't-nov-05', date: '2026-11-01', description: 'Mortgage — First Bank', category: 'housing', type: 'expense', amount: 185000 },
  { id: 't-nov-06', date: '2026-11-02', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 17420 },
  { id: 't-nov-07', date: '2026-11-03', description: 'Gym membership', category: 'health', type: 'expense', amount: 4500 },
  { id: 't-nov-08', date: '2026-11-04', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5480 },
  { id: 't-nov-09', date: '2026-11-05', description: 'Car insurance', category: 'transport', type: 'expense', amount: 15600 },
  { id: 't-nov-10', date: '2026-11-07', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 13160 },
  { id: 't-nov-11', date: '2026-11-08', description: 'Internet — Fiber 500', category: 'utilities', type: 'expense', amount: 8900 },
  { id: 't-nov-12', date: '2026-11-09', description: 'Dentist — cleaning', category: 'health', type: 'expense', amount: 8500 },
  { id: 't-nov-13', date: '2026-11-10', description: 'Pizza night — Tony’s', category: 'dining', type: 'expense', amount: 4480 },
  { id: 't-nov-14', date: '2026-11-11', description: 'Costco — bulk groceries', category: 'groceries', type: 'expense', amount: 19870 },
  { id: 't-nov-15', date: '2026-11-12', description: 'Electric bill', category: 'utilities', type: 'expense', amount: 14200 },
  { id: 't-nov-16', date: '2026-11-13', description: 'Kids’ art class', category: 'kids', type: 'expense', amount: 12000 },
  { id: 't-nov-17', date: '2026-11-14', description: 'Uber — downtown', category: 'transport', type: 'expense', amount: 3120 },
  { id: 't-nov-18', date: '2026-11-15', description: 'Water bill', category: 'utilities', type: 'expense', amount: 6800 },
  { id: 't-nov-19', date: '2026-11-16', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 14980 },
  { id: 't-nov-20', date: '2026-11-17', description: 'Movie night — cinema', category: 'entertainment', type: 'expense', amount: 5200 },
  { id: 't-nov-21', date: '2026-11-18', description: 'Streaming bundle', category: 'entertainment', type: 'expense', amount: 1599 },
  { id: 't-nov-22', date: '2026-11-19', description: 'Dinner — sushi', category: 'dining', type: 'expense', amount: 7240 },
  { id: 't-nov-23', date: '2026-11-20', description: 'Mobile plan (2 lines)', category: 'utilities', type: 'expense', amount: 12400 },
  { id: 't-nov-24', date: '2026-11-21', description: 'Target — kids’ shoes', category: 'kids', type: 'expense', amount: 7890 },
  { id: 't-nov-25', date: '2026-11-22', description: 'Trader Joe’s', category: 'groceries', type: 'expense', amount: 11890 },
  { id: 't-nov-26', date: '2026-11-23', description: 'Shell — gas', category: 'transport', type: 'expense', amount: 5120 },
  { id: 't-nov-27', date: '2026-11-24', description: 'Dog food + treats', category: 'pets', type: 'expense', amount: 5870 },
  { id: 't-nov-28', date: '2026-11-25', description: 'Pharmacy — vitamins', category: 'health', type: 'expense', amount: 3200 },
  { id: 't-nov-29', date: '2026-11-26', description: 'Whole Foods Market', category: 'groceries', type: 'expense', amount: 16240 },
];
