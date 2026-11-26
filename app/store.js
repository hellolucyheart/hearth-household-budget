// store.js — the household's money, held in one place.
//
// The store owns the state (transactions, budgets, bills, goals, which bills
// are paid this month), saves it to localStorage after every change, and
// answers the questions the views ask: what came in, what went out, what is
// left, which budget is over. Nothing here touches the page; the views do that.

import { DEFAULT_BILLS, DEFAULT_BUDGETS, DEFAULT_GOALS, SEED_TRANSACTIONS } from './data.js';
import { monthOf } from './format.js';

const STORAGE_KEY = 'hearth-budget-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function freshState() {
  return {
    transactions: clone(SEED_TRANSACTIONS),
    budgets: { ...DEFAULT_BUDGETS },
    bills: clone(DEFAULT_BILLS),
    goals: clone(DEFAULT_GOALS),
    // Bills paid, keyed "YYYY-MM:bill-id" -> true.
    paidBills: {},
    // The month the header picker shows; starts at the newest seeded month.
    month: '2026-11',
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const base = freshState();
    return {
      transactions: Array.isArray(saved.transactions) ? saved.transactions : base.transactions,
      budgets: { ...base.budgets, ...(saved.budgets ?? {}) },
      bills: Array.isArray(saved.bills) ? saved.bills : base.bills,
      goals: Array.isArray(saved.goals) ? saved.goals : base.goals,
      paidBills: saved.paidBills ?? {},
      month: typeof saved.month === 'string' ? saved.month : base.month,
    };
  } catch {
    return freshState();
  }
}

let state = load();
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full or blocked store must not break the page; the data still lives
    // in memory for this visit.
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function setMonth(monthKey) {
  state.month = monthKey;
  save();
}

export function resetDemoData() {
  state = freshState();
  save();
}

// ---- transactions ----

export function addTransaction(tx) {
  const id = 't-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  state.transactions.push({ id, ...tx });
  save();
  return id;
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

// ---- budgets ----

export function setBudget(categoryId, cents) {
  state.budgets[categoryId] = Math.max(0, Math.round(cents));
  save();
}

// ---- bills ----

export function setBillPaid(billId, monthKey, paid) {
  const key = `${monthKey}:${billId}`;
  if (paid) state.paidBills[key] = true;
  else delete state.paidBills[key];
  save();
}

export function isBillPaid(billId, monthKey) {
  return state.paidBills[`${monthKey}:${billId}`] === true;
}

// ---- goals ----

export function addToGoal(goalId, cents) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, Math.max(0, goal.saved + Math.round(cents)));
  save();
  return true;
}

export function addGoal(goal) {
  const id = 'goal-' + Date.now().toString(36);
  state.goals.push({ id, saved: 0, monthly: 0, note: '', ...goal });
  save();
  return id;
}

// ---- derived numbers ----

export function monthTransactions(monthKey) {
  return state.transactions
    .filter((t) => monthOf(t.date) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthSummary(monthKey) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== monthKey) continue;
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent, savingsRate: income > 0 ? (income - spent) / income : 0 };
}

export function categoryTotals(monthKey) {
  const totals = new Map();
  for (const t of state.transactions) {
    if (monthOf(t.date) !== monthKey || t.type !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return totals;
}

// The last six months ending at monthKey, oldest first, for the trend chart.
export function sixMonthTrend(monthKey) {
  const out = [];
  let [y, m] = monthKey.split('-').map(Number);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const s = monthSummary(key);
    out.push({ month: key, income: s.income, spent: s.spent });
  }
  return out;
}

// Bills for a month with their paid state and whether they are overdue.
// A bill is overdue when its day has passed and it is not marked paid.
export function monthBills(monthKey, todayIso) {
  const todayMonth = monthOf(todayIso);
  const todayDay = Number(todayIso.slice(8, 10));
  return state.bills.map((bill) => {
    const paid = isBillPaid(bill.id, monthKey);
    const overdue = !paid && monthKey === todayMonth && bill.day < todayDay;
    const dueSoon = !paid && monthKey === todayMonth && bill.day >= todayDay && bill.day - todayDay <= 3;
    return { ...bill, paid, overdue, dueSoon };
  });
}

export function unpaidBillsTotal(monthKey) {
  return state.bills
    .filter((b) => !isBillPaid(b.id, monthKey))
    .reduce((sum, b) => sum + b.amount, 0);
}

// Export the month as CSV, for a spreadsheet or a backup.
export function monthCsv(monthKey) {
  const rows = [['Date', 'Description', 'Category', 'Type', 'Amount (USD)']];
  for (const t of monthTransactions(monthKey).slice().reverse()) {
    rows.push([t.date, `"${t.description.replace(/"/g, '""')}"`, t.category, t.type, (t.amount / 100).toFixed(2)]);
  }
  return rows.map((r) => r.join(',')).join('\n');
}
