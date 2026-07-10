

import {
  getAllTransactions, getAllTimeTotals, addTransaction, updateTransaction,
  deleteTransaction, getTransactionById, queryTransactions, getCategoriesFor,
  getAllCategoriesFlat,
} from './transactions.js';

import { getBudgetForMonth, setBudgetForMonth, getBudgetStatus } from './budget.js';
import { getCategoryBreakdown, getMonthlySummary, currentMonthKey } from './reports.js';

import {
  setActiveView, renderHeaderDate, renderDashboard, renderTransactionList,
  populateCategoryFilter, renderBudgetView, renderReportsView, openModal,
  closeModal, setModalType, getModalType, showToast,
} from './ui.js';

const state = {
  currentView: 'dashboard',
  editingId: null,
};



function init() {
  renderHeaderDate();

  const month = currentMonthKey();
  document.getElementById('filter-month').value = month;
  document.getElementById('report-month').value = month;

  populateCategoryFilter(getAllCategoriesFlat());

  bindNav();
  bindAddButtons();
  bindModal();
  bindTransactionFilters();
  bindBudgetForm();
  bindReportMonth();
  bindDashboardLinks();

  renderCurrentView();
}

/* Navigation*/

function bindNav() {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => navigateTo(el.dataset.nav));
  });
}

function bindDashboardLinks() {

}

function navigateTo(viewName) {
  state.currentView = viewName;
  setActiveView(viewName);
  renderCurrentView();
}

function renderCurrentView() {
  switch (state.currentView) {
    case 'dashboard': return renderDashboardView();
    case 'transactions': return renderTransactionsView();
    case 'budget': return renderBudgetPlannerView();
    case 'reports': return renderReportsPageView();
  }
}

/* ==========================================================================
   Dashboard
   ========================================================================== */

function renderDashboardView() {
  const month = currentMonthKey();
  const allTimeTotals = getAllTimeTotals();
  const monthSummary = getMonthlySummary(month);
  const recentTransactions = queryTransactions({ sort: 'date-desc' }).slice(0, 5);
  const budgetStatus = getBudgetStatus(month);

  renderDashboard({
    allTimeTotals,
    monthSavings: monthSummary.net,
    recentTransactions,
    budgetStatus,
  });
}

/* ==========================================================================
   Transactions
   ========================================================================== */

function bindTransactionFilters() {
  ['filter-type', 'filter-category', 'filter-month', 'filter-sort'].forEach((id) => {
    document.getElementById(id).addEventListener('change', renderTransactionsView);
  });

  document.getElementById('tx-full-list').addEventListener('click', (e) => {
    const item = e.target.closest('.tx-item');
    if (item) openEditModal(item.dataset.id);
  });
  document.getElementById('tx-full-list').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target.closest('.tx-item');
    if (item) {
      e.preventDefault();
      openEditModal(item.dataset.id);
    }
  });
}

function renderTransactionsView() {
  const options = {
    type: document.getElementById('filter-type').value,
    category: document.getElementById('filter-category').value,
    month: document.getElementById('filter-month').value,
    sort: document.getElementById('filter-sort').value,
  };
  renderTransactionList(queryTransactions(options));
}

/* ==========================================================================
   Budget planner
   ========================================================================== */

function bindBudgetForm() {
  document.getElementById('budget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const month = currentMonthKey();
    const value = document.getElementById('budget-input').value;
    if (value === '' || Number(value) < 0) {
      showToast('Enter a valid budget amount.', { error: true });
      return;
    }
    setBudgetForMonth(month, value);
    showToast('Budget saved.');
    renderBudgetPlannerView();
    if (state.currentView === 'dashboard') renderDashboardView();
  });
}

function renderBudgetPlannerView() {
  const month = currentMonthKey();
  const status = getBudgetStatus(month);
  const breakdown = getCategoryBreakdown(month, 'expense');
  renderBudgetView(status, breakdown);
}

/* ==========================================================================
   Reports
   ========================================================================== */

function bindReportMonth() {
  document.getElementById('report-month').addEventListener('change', renderReportsPageView);
}

function renderReportsPageView() {
  const month = document.getElementById('report-month').value || currentMonthKey();
  const summary = getMonthlySummary(month);
  const breakdown = getCategoryBreakdown(month, 'expense');
  renderReportsView(summary, breakdown);
}

/* ==========================================================================
   Add / Edit modal
   ========================================================================== */

function bindAddButtons() {
  ['btn-add-desktop', 'btn-add-mobile', 'btn-add-fab'].forEach((id) => {
    document.getElementById(id).addEventListener('click', openAddModal);
  });
}

function openAddModal() {
  state.editingId = null;
  openModal({ mode: 'add', transaction: null, categories: getCategoriesFor('expense') });
}

function openEditModal(id) {
  const tx = getTransactionById(id);
  if (!tx) return;
  state.editingId = id;
  openModal({ mode: 'edit', transaction: tx, categories: getCategoriesFor(tx.type) });
}

function bindModal() {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.getElementById('modal-backdrop').hidden) closeModal();
  });

  document.querySelectorAll('.type-toggle__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      setModalType(type, getCategoriesFor(type));
    });
  });

  document.getElementById('transaction-form').addEventListener('submit', handleSaveTransaction);
  document.getElementById('btn-delete-tx').addEventListener('click', handleDeleteTransaction);
}

function handleSaveTransaction(e) {
  e.preventDefault();

  const amountInput = document.getElementById('tx-amount');
  const amount = Number(amountInput.value);
  const errorEl = document.getElementById('err-amount');

  if (!amount || amount <= 0) {
    errorEl.hidden = false;
    amountInput.focus();
    return;
  }
  errorEl.hidden = true;

  const payload = {
    type: getModalType(),
    amount,
    category: document.getElementById('tx-category').value,
    date: document.getElementById('tx-date').value,
    note: document.getElementById('tx-note').value,
  };

  if (state.editingId) {
    updateTransaction(state.editingId, payload);
    showToast('Transaction updated.');
  } else {
    addTransaction(payload);
    showToast('Transaction added.');
  }

  closeModal();
  state.editingId = null;
  refreshAllViewsData();
}

function handleDeleteTransaction() {
  if (!state.editingId) return;
  deleteTransaction(state.editingId);
  showToast('Transaction deleted.');
  closeModal();
  state.editingId = null;
  refreshAllViewsData();
}

/** After any transaction mutation, re-render whatever is currently visible
 *  plus keep category filter options fresh (categories never actually
 *  change, but this keeps the pattern extensible). */
function refreshAllViewsData() {
  populateCategoryFilter(getAllCategoriesFlat());
  renderCurrentView();
}

/* ==========================================================================
   Boot
   ========================================================================== */

document.addEventListener('DOMContentLoaded', init);
