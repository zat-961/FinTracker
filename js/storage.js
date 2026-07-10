/**
 * storage.js
 * All reads and writes to Local Storage live here. Nothing else in the app
 * should call localStorage directly — that keeps persistence swappable
 * and testable in one place.
 */

const KEYS = {
  transactions: 'ledger.transactions',
  budget: 'ledger.budget',
};

/** Safely parse JSON from Local Storage, falling back to a default. */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Could not read "${key}" from storage, using default.`, err);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Could not write "${key}" to storage.`, err);
    return false;
  }
}

/* ---------------- Transactions ---------------- */

export function loadTransactions() {
  return readJSON(KEYS.transactions, []);
}

export function saveTransactions(transactions) {
  return writeJSON(KEYS.transactions, transactions);
}

/* ---------------- Budgets ----------------
 * Stored as a map of "YYYY-MM" -> amount, so each month can carry its
 * own budget forward without losing history.
 */

export function loadBudgets() {
  return readJSON(KEYS.budget, {});
}

export function saveBudgets(budgets) {
  return writeJSON(KEYS.budget, budgets);
}
