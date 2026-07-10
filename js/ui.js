/**
 * ui.js
 * All DOM reading/writing lives here. app.js calls these render functions;
 * these functions never mutate app state directly — they only reflect it.
 */

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function formatCurrency(amount) {
  return currencyFormatter.format(Math.round(amount));
}

export function formatDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`);
  return dateFormatter.format(d);
}

const CATEGORY_ICON = {
  Salary: '💼', Freelance: '🧾', Investment: '📈', Gift: '🎁',
  Food: '🍽️', Transport: '🚌', Housing: '🏠', Utilities: '💡',
  Entertainment: '🎬', Health: '💊', Shopping: '🛍️', Other: '📎',
};

function iconFor(category) {
  return CATEGORY_ICON[category] || '📎';
}

/* ==========================================================================
   Navigation
   ========================================================================== */

export function setActiveView(viewName) {
  document.querySelectorAll('.view').forEach((el) => {
    el.hidden = el.dataset.view !== viewName;
  });
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.nav === viewName);
  });
  const titles = {
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    budget: 'Budget planner',
    reports: 'Reports',
  };
  document.getElementById('page-title').textContent = titles[viewName] || '';
}

export function renderHeaderDate() {
  const el = document.getElementById('page-date');
  el.textContent = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}

/* ==========================================================================
   Transaction list item (shared between dashboard + transactions view)
   ========================================================================== */

function buildTxItem(tx, { showDate = true } = {}) {
  const li = document.createElement('li');
  li.className = `tx-item tx-item--${tx.type}`;
  li.dataset.id = tx.id;
  li.setAttribute('role', 'button');
  li.setAttribute('tabindex', '0');

  const sign = tx.type === 'income' ? '+' : '−';
  const metaParts = [tx.category];
  if (showDate) metaParts.push(formatDate(tx.date));
  if (tx.note) metaParts.push(tx.note);

  li.innerHTML = `
    <span class="tx-item__icon">${iconFor(tx.category)}</span>
    <span class="tx-item__body">
      <span class="tx-item__category">${escapeHtml(tx.category)}</span>
      <span class="tx-item__meta">${metaParts.slice(1).map(escapeHtml).join('<span></span>')}</span>
    </span>
    <span class="tx-item__amount mono">${sign} ${formatCurrency(tx.amount)}</span>
  `;
  return li;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ==========================================================================
   Dashboard
   ========================================================================== */

export function renderDashboard({ allTimeTotals, monthSavings, recentTransactions, budgetStatus }) {
  const balance = allTimeTotals.income - allTimeTotals.expense;
  const balanceCard = document.querySelector('.balance-card');
  balanceCard.classList.toggle('balance-card--negative', balance < 0);

  document.getElementById('dash-balance').textContent = formatCurrency(balance);
  document.getElementById('dash-income').textContent = formatCurrency(allTimeTotals.income);
  document.getElementById('dash-expense').textContent = formatCurrency(allTimeTotals.expense);
  document.getElementById('dash-savings').textContent = formatCurrency(monthSavings);

  const list = document.getElementById('dash-recent-list');
  list.innerHTML = '';
  if (recentTransactions.length === 0) {
    list.innerHTML = '<p class="empty-state">No transactions yet. Add your first one to get started.</p>';
  } else {
    recentTransactions.forEach((tx) => list.appendChild(buildTxItem(tx)));
  }

  document.getElementById('dash-budget-summary').innerHTML = renderBudgetSummaryHtml(budgetStatus);
}

function renderBudgetSummaryHtml(status) {
  if (status.status === 'unset') {
    return `<p class="empty-state" style="padding: var(--space-3) 0;">No budget set for this month yet.</p>`;
  }
  const fillClass = status.status === 'over' ? 'is-over' : status.status === 'warning' ? 'is-warning' : '';
  const width = Math.min(100, status.percentUsed);
  return `
    <div class="budget-bar"><div class="budget-bar__fill ${fillClass}" style="width:${width}%"></div></div>
    <div class="budget-summary-row">
      <span>Spent <strong class="mono">${formatCurrency(status.spent)}</strong></span>
      <span>of <strong class="mono">${formatCurrency(status.budget)}</strong></span>
    </div>
  `;
}

/* ==========================================================================
   Transactions view
   ========================================================================== */

export function renderTransactionList(transactions) {
  const list = document.getElementById('tx-full-list');
  const empty = document.getElementById('tx-empty');
  list.innerHTML = '';

  if (transactions.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  transactions.forEach((tx) => list.appendChild(buildTxItem(tx)));
}

export function populateCategoryFilter(categories) {
  const select = document.getElementById('filter-category');
  const current = select.value;
  select.innerHTML = '<option value="all">All categories</option>' +
    categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if ([...select.options].some((o) => o.value === current)) select.value = current;
}

/* ==========================================================================
   Budget view
   ========================================================================== */

export function renderBudgetView(status, categoryBreakdown) {
  document.getElementById('budget-input').value = status.budget || '';

  const progressEl = document.getElementById('budget-progress-content');
  if (status.status === 'unset') {
    progressEl.innerHTML = `<p class="empty-state" style="padding: var(--space-4) 0;">Set a monthly budget above to start tracking your spending against it.</p>`;
  } else {
    const fillClass = status.status === 'over' ? 'is-over' : status.status === 'warning' ? 'is-warning' : '';
    const width = Math.min(100, status.percentUsed);
    let alert = '';
    if (status.status === 'over') {
      alert = `<div class="budget-alert budget-alert--over">⚠️ You've gone ${formatCurrency(Math.abs(status.remaining))} over budget this month.</div>`;
    } else if (status.status === 'warning') {
      alert = `<div class="budget-alert budget-alert--warning">You've used ${status.percentUsed}% of this month's budget — ${formatCurrency(status.remaining)} left.</div>`;
    }
    progressEl.innerHTML = `
      <div class="budget-bar"><div class="budget-bar__fill ${fillClass}" style="width:${width}%"></div></div>
      <div class="budget-summary-row">
        <span>Spent <strong class="mono">${formatCurrency(status.spent)}</strong></span>
        <span>Remaining <strong class="mono">${formatCurrency(Math.max(0, status.remaining))}</strong></span>
      </div>
      ${alert}
    `;
  }

  const catList = document.getElementById('budget-category-list');
  catList.innerHTML = '';
  if (categoryBreakdown.length === 0) {
    catList.innerHTML = `<p class="empty-state" style="padding: var(--space-2) 0;">No expenses recorded this month yet.</p>`;
  } else {
    categoryBreakdown.forEach((row) => catList.appendChild(buildCategoryRow(row)));
  }
}

function buildCategoryRow({ category, amount, percent }) {
  const li = document.createElement('li');
  li.innerHTML = `
    <div class="category-row__top">
      <span class="category-row__name">${escapeHtml(category)}</span>
      <span class="category-row__amount mono">${formatCurrency(amount)} · ${percent}%</span>
    </div>
    <div class="category-row__bar"><div class="category-row__bar-fill" style="width:${percent}%"></div></div>
  `;
  return li;
}

/* ==========================================================================
   Reports view
   ========================================================================== */

export function renderReportsView(summary, categoryBreakdown) {
  document.getElementById('report-income').textContent = formatCurrency(summary.income);
  document.getElementById('report-expense').textContent = formatCurrency(summary.expense);
  document.getElementById('report-net').textContent = formatCurrency(summary.net);

  const max = Math.max(summary.income, summary.expense, 1);
  document.getElementById('report-compare-bar').innerHTML = `
    <div class="compare-bar__row compare-bar__row--income">
      <span class="compare-bar__label">Income</span>
      <div class="compare-bar__track"><div class="compare-bar__fill" style="width:${(summary.income / max) * 100}%"></div></div>
      <span class="compare-bar__value mono">${formatCurrency(summary.income)}</span>
    </div>
    <div class="compare-bar__row compare-bar__row--expense">
      <span class="compare-bar__label">Expenses</span>
      <div class="compare-bar__track"><div class="compare-bar__fill" style="width:${(summary.expense / max) * 100}%"></div></div>
      <span class="compare-bar__value mono">${formatCurrency(summary.expense)}</span>
    </div>
  `;

  const catList = document.getElementById('report-category-list');
  const empty = document.getElementById('report-empty');
  catList.innerHTML = '';
  if (categoryBreakdown.length === 0) {
    empty.hidden = false;
  } else {
    empty.hidden = true;
    categoryBreakdown.forEach((row) => catList.appendChild(buildCategoryRow(row)));
  }
}

/* ==========================================================================
   Modal
   ========================================================================== */

export function openModal({ mode, transaction, categories }) {
  const backdrop = document.getElementById('modal-backdrop');
  document.getElementById('modal-title').textContent = mode === 'edit' ? 'Edit transaction' : 'Add transaction';
  document.getElementById('btn-delete-tx').hidden = mode !== 'edit';
  document.getElementById('btn-save-tx').textContent = mode === 'edit' ? 'Save changes' : 'Save transaction';

  const type = transaction?.type || 'expense';
  setModalType(type, categories);

  document.getElementById('tx-id').value = transaction?.id || '';
  document.getElementById('tx-amount').value = transaction?.amount ?? '';
  document.getElementById('tx-category').value = transaction?.category || '';
  document.getElementById('tx-date').value = transaction?.date || todayIso();
  document.getElementById('tx-note').value = transaction?.note || '';
  document.getElementById('err-amount').hidden = true;

  backdrop.hidden = false;
  document.getElementById('tx-amount').focus();
}

export function closeModal() {
  document.getElementById('modal-backdrop').hidden = true;
  document.getElementById('transaction-form').reset();
}

export function setModalType(type, categories) {
  document.querySelectorAll('.type-toggle__btn').forEach((btn) => {
    const active = btn.dataset.type === type;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
  const select = document.getElementById('tx-category');
  const current = select.value;
  select.innerHTML = categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if ([...select.options].some((o) => o.value === current)) select.value = current;
}

export function getModalType() {
  return document.querySelector('.type-toggle__btn.is-active')?.dataset.type || 'expense';
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/* ==========================================================================
   Toasts
   ========================================================================== */

export function showToast(message, { error = false } = {}) {
  const region = document.getElementById('toast-region');
  const toast = document.createElement('div');
  toast.className = `toast${error ? ' toast--error' : ''}`;
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}
