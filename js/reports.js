/**
 * reports.js
 * Aggregation logic for the Reports view and the Budget view's category
 * breakdown: category totals, percentages, income vs expense comparisons.
 */

import { getTransactionsForMonth } from './transactions.js';

/**
 * Returns category totals for a month, sorted highest spend first.
 * type: 'expense' | 'income'
 * -> [{ category, amount, percent }]
 */
export function getCategoryBreakdown(month, type = 'expense') {
  const txs = getTransactionsForMonth(month).filter((t) => t.type === type);
  const totalsByCategory = {};

  for (const t of txs) {
    totalsByCategory[t.category] = (totalsByCategory[t.category] || 0) + t.amount;
  }

  const grandTotal = Object.values(totalsByCategory).reduce((a, b) => a + b, 0);

  return Object.entries(totalsByCategory)
    .map(([category, amount]) => ({
      category,
      amount,
      percent: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/** Income vs expense totals + net for a given month. */
export function getMonthlySummary(month) {
  const txs = getTransactionsForMonth(month);
  const income = txs.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = txs.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  return { income, expense, net: income - expense, count: txs.length };
}

/** Utility: current month as "YYYY-MM" in the user's local time. */
export function currentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}
