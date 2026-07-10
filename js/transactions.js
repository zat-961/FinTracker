/**
 * transactions.js
 * Owns the in-memory transaction state and every operation on it:
 * create, read, update, delete, filter, sort. Persists through storage.js
 * after every mutation.
 */

import { loadTransactions, saveTransactions } from './storage.js';

export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
  expense: ['Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Health', 'Shopping', 'Other'],
};

let transactions = loadTransactions();

function generateId() {
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Returns a fresh copy of all transactions (never the live array). */
export function getAllTransactions() {
  return [...transactions];
}

export function getTransactionById(id) {
  return transactions.find((t) => t.id === id) || null;
}

/**
 * Adds a new transaction. Expects { type, amount, category, date, note }.
 * Returns the created transaction (with its generated id).
 */
export function addTransaction({ type, amount, category, date, note }) {
  const tx = {
    id: generateId(),
    type,
    amount: Number(amount),
    category,
    date, // ISO string, e.g. "2026-07-02"
    note: note?.trim() || '',
    createdAt: Date.now(),
  };
  transactions.push(tx);
  saveTransactions(transactions);
  return tx;
}

export function updateTransaction(id, updates) {
  const idx = transactions.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  transactions[idx] = {
    ...transactions[idx],
    ...updates,
    amount: updates.amount !== undefined ? Number(updates.amount) : transactions[idx].amount,
  };
  saveTransactions(transactions);
  return transactions[idx];
}

export function deleteTransaction(id) {
  const before = transactions.length;
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions(transactions);
  return transactions.length < before;
}

/**
 * Filters and sorts transactions for the Transactions view.
 * options: { type: 'all'|'income'|'expense', category: 'all'|string,
 *            month: 'YYYY-MM'|'', sort: 'date-desc'|'date-asc'|'amount-desc'|'amount-asc' }
 */
export function queryTransactions(options = {}) {
  const { type = 'all', category = 'all', month = '', sort = 'date-desc' } = options;

  let result = [...transactions];

  if (type !== 'all') {
    result = result.filter((t) => t.type === type);
  }
  if (category !== 'all') {
    result = result.filter((t) => t.category === category);
  }
  if (month) {
    result = result.filter((t) => t.date.startsWith(month));
  }

  result.sort((a, b) => {
    switch (sort) {
      case 'date-asc':
        return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
      case 'amount-desc':
        return b.amount - a.amount;
      case 'amount-asc':
        return a.amount - b.amount;
      case 'date-desc':
      default:
        return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
    }
  });

  return result;
}

/** All transactions belonging to a given "YYYY-MM" month. */
export function getTransactionsForMonth(month) {
  return transactions.filter((t) => t.date.startsWith(month));
}

/** Totals across ALL transactions (all-time), used on the dashboard hero. */
export function getAllTimeTotals() {
  return transactions.reduce(
    (acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );
}

/** Totals for one specific month. */
export function getMonthTotals(month) {
  return getTransactionsForMonth(month).reduce(
    (acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );
}

export function getCategoriesFor(type) {
  return CATEGORIES[type] || [];
}

export function getAllCategoriesFlat() {
  return [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];
}
