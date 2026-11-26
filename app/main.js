// main.js — the wiring: routes, clicks, forms and toasts.
//
// The views return markup; this file decides what happens when someone uses
// it. Hash routes pick the page; one delegated click handler serves every
// button (data-action); modals collect the details for adds and edits.

import { CATEGORIES, categoryById } from './data.js';
import { escapeHtml, monthName, stepMonth, todayIso } from './format.js';
import {
  addGoal, addToGoal, addTransaction, deleteTransaction, getState, monthCsv,
  resetDemoData, setBillPaid, setBudget, setMonth, subscribe, updateTransaction,
} from './store.js';
import { budgetsView, billsView, dashboard, goalsView, insightsView, notFound, transactionsView } from './views.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
const monthLabel = document.getElementById('current-month');

let filter = { q: '', category: '', type: '' };

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function closeModal() {
  modalRoot.innerHTML = '';
}

function openModal(html) {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = modalRoot.querySelector('input, select, textarea, button');
  if (first) first.focus();
}

function moneyToCents(value) {
  const n = Math.round(Number.parseFloat(String(value).replace(/[^0-9.]/g, '')) * 100);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function transactionForm(tx) {
  const isEdit = Boolean(tx);
  const date = tx?.date ?? todayIso();
  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'income')
    .map((c) => `<option value="${c.id}" ${tx?.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('');
  openModal(`
    <h2>${isEdit ? 'Edit transaction' : 'Add a transaction'}</h2>
    <p class="hint">Money out is an expense; money in is income. Amounts are in dollars.</p>
    <form id="tx-form">
      <label for="tx-desc">What was it?</label>
      <input id="tx-desc" required maxlength="120" placeholder="e.g. Whole Foods Market" value="${escapeHtml(tx?.description ?? '')}">
      <div class="form-row">
        <div><label for="tx-amount">Amount ($)</label>
        <input id="tx-amount" required inputmode="decimal" placeholder="0.00" value="${tx ? (tx.amount / 100).toFixed(2) : ''}"></div>
        <div><label for="tx-date">Date</label>
        <input id="tx-date" type="date" required value="${date}"></div>
      </div>
      <div class="form-row">
        <div><label for="tx-type">Type</label>
        <select id="tx-type"><option value="expense" ${!tx || tx.type === 'expense' ? 'selected' : ''}>Spending</option><option value="income" ${tx?.type === 'income' ? 'selected' : ''}>Income</option></select></div>
        <div><label for="tx-cat">Category</label>
        <select id="tx-cat">${categoryOptions}</select></div>
      </div>
      <div class="modal-actions">
        <button class="btn ghost" type="button" data-action="close-modal">Cancel</button>
        <button class="btn" type="submit">${isEdit ? 'Save changes' : 'Add transaction'}</button>
      </div>
    </form>`);
  document.getElementById('tx-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = moneyToCents(document.getElementById('tx-amount').value);
    const description = document.getElementById('tx-desc').value.trim();
    if (!amount || !description) { toast('Add a description and an amount over $0.'); return; }
    const patch = {
      description,
      amount,
      date: document.getElementById('tx-date').value,
      type: document.getElementById('tx-type').value,
      category: document.getElementById('tx-type').value === 'income' ? 'income' : document.getElementById('tx-cat').value,
    };
    if (isEdit) {
      updateTransaction(tx.id, patch);
      toast('Transaction updated.');
    } else {
      addTransaction(patch);
      toast('Transaction added.');
    }
    closeModal();
  });
}

function budgetForm(categoryId) {
  const cat = categoryById(categoryId);
  const current = getState().budgets[categoryId] ?? 0;
  openModal(`
    <h2>Change the ${escapeHtml(cat.label)} budget</h2>
    <p class="hint">A monthly cap, in dollars. Set it to 0 to remove the budget.</p>
    <form id="budget-form">
      <label for="budget-amount">Monthly budget ($)</label>
      <input id="budget-amount" inputmode="decimal" placeholder="0.00" value="${(current / 100).toFixed(2)}">
      <div class="modal-actions">
        <button class="btn ghost" type="button" data-action="close-modal">Cancel</button>
        <button class="btn" type="submit">Save budget</button>
      </div>
    </form>`);
  document.getElementById('budget-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = document.getElementById('budget-amount').value.trim();
    const cents = raw === '' ? 0 : moneyToCents(raw);
    if (cents === null) { toast('Enter a valid amount.'); return; }
    setBudget(categoryId, cents);
    closeModal();
    toast(`${cat.label} budget set to $${(cents / 100).toFixed(2)}.`);
  });
}

function fundsForm(goalId) {
  const goal = getState().goals.find((g) => g.id === goalId);
  if (!goal) return;
  openModal(`
    <h2>Add funds — ${escapeHtml(goal.name)}</h2>
    <p class="hint">${(goal.saved / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })} saved of ${(goal.target / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}.</p>
    <form id="funds-form">
      <label for="funds-amount">Amount to add ($)</label>
      <input id="funds-amount" required inputmode="decimal" placeholder="0.00">
      <div class="modal-actions">
        <button class="btn ghost" type="button" data-action="close-modal">Cancel</button>
        <button class="btn" type="submit">Add funds</button>
      </div>
    </form>`);
  document.getElementById('funds-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const cents = moneyToCents(document.getElementById('funds-amount').value);
    if (!cents) { toast('Enter an amount over $0.'); return; }
    addToGoal(goalId, cents);
    closeModal();
    toast(`Added $${(cents / 100).toFixed(2)} to ${goal.name}.`);
  });
}

function goalForm() {
  openModal(`
    <h2>New savings goal</h2>
    <p class="hint">Give the household something to aim at — a trip, a car, a cushion.</p>
    <form id="goal-form">
      <label for="goal-name">Goal name</label>
      <input id="goal-name" required maxlength="80" placeholder="e.g. New roof">
      <div class="form-row">
        <div><label for="goal-target">Target ($)</label>
        <input id="goal-target" required inputmode="decimal" placeholder="0.00"></div>
        <div><label for="goal-monthly">Monthly saving ($)</label>
        <input id="goal-monthly" inputmode="decimal" placeholder="0.00"></div>
      </div>
      <label for="goal-note">Why this one? (optional)</label>
      <input id="goal-note" maxlength="140" placeholder="A sentence to keep you going">
      <div class="modal-actions">
        <button class="btn ghost" type="button" data-action="close-modal">Cancel</button>
        <button class="btn" type="submit">Create goal</button>
      </div>
    </form>`);
  document.getElementById('goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const target = moneyToCents(document.getElementById('goal-target').value);
    const name = document.getElementById('goal-name').value.trim();
    if (!target || !name) { toast('Name the goal and give it a target over $0.'); return; }
    const monthly = moneyToCents(document.getElementById('goal-monthly').value) ?? 0;
    addGoal({ name, target, monthly, note: document.getElementById('goal-note').value.trim() });
    closeModal();
    toast(`Goal “${name}” created.`);
  });
}

function downloadCsv() {
  const { month } = getState();
  const blob = new Blob([monthCsv(month)], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hearth-${month}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Exported ${monthName(month)} as CSV.`);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const route = hash.replace(/^#\/?/, '').split('/')[0];
  const pages = {
    '': dashboard,
    transactions: () => transactionsView(filter),
    budgets: budgetsView,
    bills: billsView,
    goals: goalsView,
    insights: insightsView,
  };
  const view = pages[route] ?? notFound;
  app.innerHTML = view();
  document.querySelectorAll('[data-route]').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  monthLabel.textContent = monthName(getState().month);
  document.title = route ? `${route[0].toUpperCase() + route.slice(1)} | Hearth — Household Budget` : 'Hearth — Household Budget';
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;
  if (action === 'backdrop' && event.target === el) { closeModal(); return; }
  if (action === 'close-modal') { closeModal(); return; }
  if (action === 'add-transaction') { transactionForm(null); return; }
  if (action === 'edit-transaction') {
    const tx = getState().transactions.find((t) => t.id === id);
    if (tx) transactionForm(tx);
    return;
  }
  if (action === 'delete-transaction') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(id);
      toast('Transaction deleted.');
    }
    return;
  }
  if (action === 'edit-budget') { budgetForm(id); return; }
  if (action === 'toggle-bill') {
    const bill = getState().bills.find((b) => b.id === id);
    const { month } = getState();
    const wasPaid = getState().paidBills[`${month}:${id}`] === true;
    setBillPaid(id, month, !wasPaid);
    toast(wasPaid ? `${bill?.name ?? 'Bill'} marked unpaid.` : `${bill?.name ?? 'Bill'} marked paid.`);
    return;
  }
  if (action === 'add-funds') { fundsForm(id); return; }
  if (action === 'add-goal') { goalForm(); return; }
  if (action === 'export-csv') { downloadCsv(); return; }
  if (action === 'reset-demo') {
    if (window.confirm('Reset all data back to the demo household? Your changes will be lost.')) {
      resetDemoData();
      filter = { q: '', category: '', type: '' };
      toast('Demo data restored.');
    }
    return;
  }
  if (action === 'apply-filters') {
    filter = {
      q: document.getElementById('f-q')?.value.trim() ?? '',
      category: document.getElementById('f-cat')?.value ?? '',
      type: document.getElementById('f-type')?.value ?? '',
    };
    render();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

document.getElementById('prev-month').addEventListener('click', () => {
  setMonth(stepMonth(getState().month, -1));
});
document.getElementById('next-month').addEventListener('click', () => {
  setMonth(stepMonth(getState().month, 1));
});

window.addEventListener('hashchange', render);
subscribe(render);
render();
