/**
 * Date utilities for the BookHaven loan / fine system.
 */

/**
 * Return the application's reference date (simulated "today").
 * Reads from the VITE_REFERENCE_DATE env var; defaults to '2024-06-13'.
 * @returns {Date} The reference Date object.
 */
export function getReferenceDate() {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_REFERENCE_DATE
      : undefined;
  const dateStr = env || '2024-06-13';
  return new Date(dateStr);
}

/**
 * Calculate a due date by adding a number of days to a borrow date.
 * @param {Date} borrowDate - The date the item was borrowed.
 * @param {number} [days=14] - Number of loan days.
 * @returns {Date} The calculated due date.
 */
export function calculateDueDate(borrowDate, days = 14) {
  const due = new Date(borrowDate);
  due.setDate(due.getDate() + days);
  return due;
}

/**
 * Determine whether a loan is overdue.
 * @param {Date} dueDate - The loan's due date.
 * @param {Date} refDate - The reference date to compare against.
 * @returns {boolean} True if the due date is before the reference date.
 */
export function isOverdue(dueDate, refDate) {
  return new Date(dueDate).getTime() < new Date(refDate).getTime();
}

/**
 * Calculate the absolute number of whole days between two dates.
 * @param {Date} date1
 * @param {Date} date2
 * @returns {number} Integer number of days between the two dates.
 */
export function daysBetween(date1, date2) {
  const ms = Math.abs(new Date(date1).getTime() - new Date(date2).getTime());
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

/**
 * Format a Date as a 'YYYY-MM-DD' string.
 * @param {Date} date
 * @returns {string} The formatted date string.
 */
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
