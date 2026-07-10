/**
 * budget.js
 * Owns monthly budget amounts and the math for how spending compares
 * against them. Budgets are stored per "YYYY-MM" key so history isn't lost
 * as months roll over.
 */

import { loadBudgets, saveBudgets } from './storage.js';
import { getMonthTotals } from './transactions.js';

let budgets = loadBudgets();

export function getBudgetForMonth(month) {
  return budgets[month] ?? 0;
}

export function setBudgetForMonth(month, amount) {
  budgets[month] = Number(amount);
  saveBudgets(budgets);
  return budgets[month];
}

/**
 * Returns the full picture for a month's budget:
 * { budget, spent, remaining, percentUsed, status }
 * status is one of 'ok' | 'warning' (>=80%) | 'over' (>100%) | 'unset'
 */
export function getBudgetStatus(month) {
  const budget = getBudgetForMonth(month);
  const { expense: spent } = getMonthTotals(month);

  if (!budget || budget <= 0) {
    return { budget: 0, spent, remaining: 0, percentUsed: 0, status: 'unset' };
  }

  const remaining = budget - spent;
  const percentUsed = Math.min(999, Math.round((spent / budget) * 100));

  let status = 'ok';
  if (percentUsed >= 100) status = 'over';
  else if (percentUsed >= 80) status = 'warning';

  return { budget, spent, remaining, percentUsed, status };
}
