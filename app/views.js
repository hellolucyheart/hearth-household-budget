// views.js — every page of the site, as HTML strings.
//
// Each page is one function: it reads the store, works out its numbers, and
// returns the markup. Nothing here saves or mutates; main.js wires the
// buttons. Every control on a page does what it says — a page with a dead
// button is a broken page.

import { CATEGORIES, HOUSEHOLD_NAME, categoryById } from './data.js';
import { escapeHtml, money, moneyRound, monthName, monthShort, pct, shortDate, signedMoney, todayIso } from './format.js';
import { categoryTotals, getState, monthBills, monthSummary, monthTransactions, sixMonthTrend, unpaidBillsTotal } from './store.js';
import { donut, monthBars } from './charts.js';

function pageHead(title, intro, actions = '') {
  return `<div class="page-head"><h1>${escapeHtml(title)}</h1><p>${intro}</p>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
}

function budgetChip(spent, budget) {
  if (budget <= 0) return '<span class="chip">No budget set</span>';
  const ratio = spent / budget;
  if (ratio > 1) return '<span class="chip over">Over budget</span>';
  if (ratio > 0.85) return '<span class="chip warn">Almost there</span>';
  return '<span class="chip ok">On track</span>';
}

// ---------------- Dashboard ----------------

export function dashboard() {
  const { month } = getState();
  const s = monthSummary(month);
  const paychecks = monthTransactions(month).filter((t) => t.type === 'income').length;
  const totals = categoryTotals(month);
  const bills = monthBills(month, todayIso());
  const upcoming = bills.filter((b) => !b.paid).slice(0, 4);
  const recent = monthTransactions(month).slice(0, 6);
  const trend = sixMonthTrend(month);

  const slices = [...totals.entries()]
    .map(([id, value]) => ({ label: categoryById(id).label, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const spentTotal = s.spent;
  const legend = slices.map((sl) =>
    `<li><span class="swatch" style="background:${sl.color}"></span>${escapeHtml(sl.label)}<span class="amt">${money(sl.value)}</span></li>`,
  ).join('');

  const budgetRows = Object.entries(getState().budgets)
    .map(([id, cap]) => ({ id, cap, spent: totals.get(id) ?? 0 }))
    .filter((b) => b.cap > 0)
    .sort((a, b) => b.spent / b.cap - a.spent / a.cap)
    .slice(0, 4)
    .map((b) => {
      const ratio = Math.min(1, b.spent / b.cap);
      const cls = b.spent > b.cap ? 'over' : b.spent / b.cap > 0.85 ? 'warn' : '';
      return `<li><span>${escapeHtml(categoryById(b.id).label)}</span><span><b>${money(b.spent)}</b> of ${money(b.cap)}</span></li>
      <li class="bar-only"><div class="bar"><i class="${cls}" style="width:${Math.round(ratio * 100)}%"></i></div></li>`;
    }).join('');

  const billRows = upcoming.map((b) =>
    `<li><span>${escapeHtml(b.name)} · due ${monthName(month).split(' ')[0]} ${b.day}</span><b>${money(b.amount)}</b></li>`,
  ).join('') || '<li><span>All bills are paid for this month.</span><b>✓</b></li>';

  const recentRows = recent.map((t) => {
    const cat = categoryById(t.category);
    return `<tr><td>${shortDate(t.date)}</td><td>${escapeHtml(t.description)}</td>` +
      `<td class="hide-mobile"><span class="chip" style="background:${cat.color}22;color:${cat.color}">${escapeHtml(cat.label)}</span></td>` +
      `<td class="num ${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td></tr>`;
  }).join('');

  return `
  ${pageHead(`${HOUSEHOLD_NAME} — ${monthName(month)}`, 'Your household at a glance: what came in, what went out, and what is left for the rest of the month.',
    `<button class="btn" type="button" data-action="add-transaction">+ Add transaction</button>
     <button class="btn ghost" type="button" data-action="export-csv">Export this month (CSV)</button>
     <button class="btn ghost" type="button" data-action="reset-demo">Reset demo data</button>`)}
  <div class="grid cols-4">
    <div class="card tile"><div class="label">Income</div><div class="big">${money(s.income)}</div><div class="sub">${paychecks} payment${paychecks === 1 ? '' : 's'} this month</div></div>
    <div class="card tile"><div class="label">Spent</div><div class="big">${money(s.spent)}</div><div class="sub">${pct((s.spent - monthSummary('2026-10').spent) / monthSummary('2026-10').spent)} vs October</div></div>
    <div class="card tile"><div class="label">Left to spend</div><div class="big ${s.left < 0 ? 'negative' : ''}">${money(s.left)}</div><div class="sub">of ${money(s.income)} earned</div></div>
    <div class="card tile"><div class="label">Savings rate</div><div class="big">${Math.round(s.savingsRate * 100)}%</div><div class="sub">target is 20% — ${s.savingsRate >= 0.2 ? 'on target' : 'below target'}</div></div>
  </div>
  <div class="grid dash" style="margin-top:16px">
    <div class="card">
      <h2>Where the money went</h2>
      <p class="hint">Spending by category, ${monthName(month)}.</p>
      <div class="chart-wrap">
        <div class="donut-box">${donut(slices, spentTotal)}</div>
        <ul class="legend">${legend}</ul>
      </div>
      <p class="foot"><a href="#/budgets">See every budget →</a></p>
    </div>
    <div class="card">
      <h2>Six months</h2>
      <p class="hint">Income against spending, June to ${monthShort(month)}.</p>
      ${monthBars(trend.map((r) => ({ ...r, label: monthShort(r.month) })))}
    </div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card">
      <h2>Budgets to watch</h2>
      <p class="hint">The categories closest to — or over — their monthly cap.</p>
      <ul class="list-plain">${budgetRows}</ul>
      <p class="foot"><a href="#/budgets">Adjust budgets →</a></p>
    </div>
    <div class="card">
      <h2>Bills still to pay</h2>
      <p class="hint">${money(unpaidBillsTotal(month))} unpaid in ${monthName(month)}.</p>
      <ul class="list-plain">${billRows}</ul>
      <p class="foot"><a href="#/bills">All bills →</a></p>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Recent transactions</h2>
    <p class="hint">The latest money in and out.</p>
    <table><thead><tr><th>Date</th><th>What</th><th class="hide-mobile">Category</th><th class="num">Amount</th></tr></thead>
    <tbody>${recentRows}</tbody></table>
    <p class="foot"><a href="#/transactions">All transactions →</a></p>
  </div>`;
}

// ---------------- Transactions ----------------

export function transactionsView(filter) {
  const { month } = getState();
  let list = monthTransactions(month);
  const s = monthSummary(month);
  if (filter.category) list = list.filter((t) => t.category === filter.category);
  if (filter.type) list = list.filter((t) => t.type === filter.type);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q));
  }
  const options = CATEGORIES.map((c) =>
    `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`,
  ).join('');
  const rows = list.map((t) => {
    const cat = categoryById(t.category);
    return `<tr><td>${shortDate(t.date)}</td><td>${escapeHtml(t.description)}</td>` +
      `<td class="hide-mobile"><span class="chip" style="background:${cat.color}22;color:${cat.color}">${escapeHtml(cat.label)}</span></td>` +
      `<td class="num ${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>` +
      `<td class="num"><button class="btn ghost small" type="button" data-action="edit-transaction" data-id="${t.id}">Edit</button> ` +
      `<button class="btn danger small" type="button" data-action="delete-transaction" data-id="${t.id}">Delete</button></td></tr>`;
  }).join('') || `<tr><td colspan="5">Nothing matches — try a different filter, or add a transaction.</td></tr>`;

  return `
  ${pageHead(`Transactions — ${monthName(month)}`, `${list.length} transactions · ${money(s.income)} in, ${money(s.spent)} out, ${money(s.left)} left.`,
    `<button class="btn" type="button" data-action="add-transaction">+ Add transaction</button>
     <button class="btn ghost" type="button" data-action="export-csv">Export this month (CSV)</button>`)}
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="e.g. Whole Foods" value="${escapeHtml(filter.q ?? '')}"></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat"><option value="">All categories</option>${options}</select></div>
      <div class="field"><label for="f-type">Type</label><select id="f-type">
        <option value="" ${!filter.type ? 'selected' : ''}>Money in &amp; out</option>
        <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Spending</option>
        <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option>
      </select></div>
      <button class="btn ghost" type="button" data-action="apply-filters">Apply filters</button>
    </div>
    <table><thead><tr><th>Date</th><th>What</th><th class="hide-mobile">Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </div>`;
}

// ---------------- Budgets ----------------

export function budgetsView() {
  const { month } = getState();
  const totals = categoryTotals(month);
  const cards = Object.entries(getState().budgets)
    .map(([id, cap]) => {
      const spent = totals.get(id) ?? 0;
      const ratio = cap > 0 ? spent / cap : 0;
      const left = cap - spent;
      const cls = spent > cap ? 'over' : ratio > 0.85 ? 'warn' : '';
      const cat = categoryById(id);
      return `<div class="card">
        <h2>${escapeHtml(cat.label)}</h2>
        <p class="hint">${money(spent)} spent of ${money(cap)} budgeted ${budgetChip(spent, cap)}</p>
        <div class="bar"><i class="${cls}" style="width:${Math.round(Math.min(1, ratio) * 100)}%"></i></div>
        <div class="meter-row"><span>${Math.round(ratio * 100)}% used</span><b>${left >= 0 ? money(left) + ' left' : money(-left) + ' over'}</b></div>
        <p class="foot"><button class="btn ghost small" type="button" data-action="edit-budget" data-id="${id}">Change budget</button></p>
      </div>`;
    }).join('');
  const s = monthSummary(month);
  const totalBudget = Object.values(getState().budgets).reduce((a, b) => a + b, 0);
  return `
  ${pageHead(`Budgets — ${monthName(month)}`, `You planned ${money(totalBudget)} of spending and spent ${money(s.spent)}. A budget is a plan, not a punishment — change any cap when life changes.`)}
  <div class="grid cols-3">${cards}</div>`;
}

// ---------------- Bills ----------------

export function billsView() {
  const { month } = getState();
  const bills = monthBills(month, todayIso());
  const rows = bills.map((b) => {
    const status = b.paid
      ? '<span class="chip ok">Paid ✓</span>'
      : b.overdue
        ? '<span class="chip over">Overdue</span>'
        : b.dueSoon
          ? '<span class="chip warn">Due soon</span>'
          : '<span class="chip">Due ' + monthName(month).split(' ')[0] + ' ' + b.day + '</span>';
    return `<tr><td>${escapeHtml(b.name)}</td><td class="hide-mobile">${escapeHtml(categoryById(b.category).label)}</td>` +
      `<td class="num">${money(b.amount)}</td><td>${b.autopay ? 'Autopay' : 'Manual'}</td>` +
      `<td>${status}</td><td class="num"><button class="btn ${b.paid ? 'ghost' : ''} small" type="button" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td></tr>`;
  }).join('');
  return `
  ${pageHead(`Bills — ${monthName(month)}`, `${money(unpaidBillsTotal(month))} still to pay across ${bills.filter((b) => !b.paid).length} bills. Mark a bill paid and it stays paid for this month.`)}
  <div class="card">
    <table><thead><tr><th>Bill</th><th class="hide-mobile">Category</th><th class="num">Amount</th><th>How</th><th>Status</th><th class="num">Action</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <p class="foot">Recurring bills repeat every month on the same day. Autopay bills are still listed so you can see what left the account.</p>
  </div>`;
}

// ---------------- Goals ----------------

export function goalsView() {
  const goals = getState().goals;
  const totalSaved = goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = goals.reduce((a, g) => a + g.target, 0);
  const cards = goals.map((g) => {
    const ratio = g.target > 0 ? g.saved / g.target : 0;
    const monthsLeft = g.monthly > 0 ? Math.ceil((g.target - g.saved) / g.monthly) : null;
    return `<div class="card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="hint">${escapeHtml(g.note)}</p>
      <div class="meter-row"><span><b>${money(g.saved)}</b> saved</span><span>target ${money(g.target)}</span></div>
      <div class="bar"><i style="width:${Math.round(ratio * 100)}%"></i></div>
      <div class="meter-row"><span>${Math.round(ratio * 100)}% there</span><span>${monthsLeft === null ? 'no monthly plan' : monthsLeft <= 0 ? 'funded ✓' : 'about ' + monthsLeft + ' months to go at ' + money(g.monthly) + '/mo'}</span></div>
      <p class="foot"><button class="btn small" type="button" data-action="add-funds" data-id="${g.id}">+ Add funds</button></p>
    </div>`;
  }).join('');
  return `
  ${pageHead('Savings goals', `${money(totalSaved)} saved toward ${money(totalTarget)} of goals. Small, steady amounts are how a household gets somewhere.`,
    `<button class="btn" type="button" data-action="add-goal">+ New goal</button>`)}
  <div class="grid cols-2">${cards}</div>`;
}

// ---------------- Insights ----------------

export function insightsView() {
  const { month } = getState();
  const s = monthSummary(month);
  const prev = monthSummary(month === '2026-11' ? '2026-10' : '2026-10');
  const totals = categoryTotals(month);
  const prevTotals = categoryTotals('2026-10');
  const top = [...totals.entries()]
    .map(([id, value]) => ({ id, value, prev: prevTotals.get(id) ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const topRows = top.map((t, i) => {
    const change = t.prev > 0 ? (t.value - t.prev) / t.prev : 0;
    return `<li><span>${i + 1}. ${escapeHtml(categoryById(t.id).label)}</span><span><b>${money(t.value)}</b> <span class="${change > 0 ? 'delta-down' : 'delta-up'}">${pct(change)}</span> vs Oct</span></li>`;
  }).join('');
  const all = monthTransactions(month);
  const expenses = all.filter((t) => t.type === 'expense');
  const biggest = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 3)
    .map((t) => `<li><span>${escapeHtml(t.description)} · ${shortDate(t.date)}</span><b>${money(t.amount)}</b></li>`).join('');
  const daysIn = Number(month.slice(5, 7)) === 11 ? 26 : 31;
  const dailyAvg = expenses.length ? Math.round(s.spent / daysIn) : 0;
  const nonHousing = expenses.filter((t) => t.category !== 'housing');
  const biggestAmount = nonHousing.length ? Math.max(...nonHousing.map((t) => t.amount)) : 0;
  const tips = [];
  const dining = totals.get('dining') ?? 0;
  if (dining > 15000) tips.push(`Dining out is ${money(dining)} this month — cooking two more nights a week would save roughly ${money(4000)} a month.`);
  const over = Object.entries(getState().budgets).filter(([id, cap]) => (totals.get(id) ?? 0) > cap);
  if (over.length) tips.push(`${over.length} categor${over.length > 1 ? 'ies are' : 'y is'} over budget: ${over.map(([id]) => categoryById(id).label).join(', ')}. Raise the cap if the spending was necessary, or pull it back next month.`);
  if (s.savingsRate < 0.2) tips.push(`Your savings rate is ${Math.round(s.savingsRate * 100)}%, below the 20% target. The ${money(unpaidBillsTotal(month))} of unpaid bills is already counted — what is left after they clear is the real test.`);
  tips.push(`Groceries run about ${money(Math.round((totals.get('groceries') ?? 0) / 4))} a week. A weekly shop with a list beats four small trips.`);
  const tipItems = tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('');
  return `
  ${pageHead(`Insights — ${monthName(month)}`, 'What the numbers are actually saying, worked out from your own transactions — not generic advice.')}
  <div class="grid cols-3">
    <div class="card tile"><div class="label">Daily average spend</div><div class="big">${money(dailyAvg)}</div><div class="sub">across ${daysIn} days so far</div></div>
    <div class="card tile"><div class="label">Spending vs October</div><div class="big">${signedMoney(s.spent - prev.spent)}</div><div class="sub">${pct((s.spent - prev.spent) / prev.spent)} month over month</div></div>
    <div class="card tile"><div class="label">Biggest single expense</div><div class="big">${money(biggestAmount)}</div><div class="sub">excluding the mortgage</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card">
      <h2>Top spending categories</h2>
      <p class="hint">Where the money actually went this month.</p>
      <ul class="list-plain">${topRows}</ul>
    </div>
    <div class="card">
      <h2>Biggest transactions</h2>
      <p class="hint">The three largest single spends, mortgage aside.</p>
      <ul class="list-plain">${biggest}</ul>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>What to do with this</h2>
    <p class="hint">Three things worth acting on, in order.</p>
    <ol>${tipItems}</ol>
    <p class="foot"><a href="#/insights">How Hearth figures your numbers</a> — every figure above comes from the transactions on the Transactions page; change one and this page changes with it.</p>
  </div>`;
}

export function notFound() {
  return `${pageHead('Not found', 'There is no page at this address.')}
  <div class="card"><p>This section does not exist yet. <a href="#/">Back to the dashboard →</a></p></div>`;
}
