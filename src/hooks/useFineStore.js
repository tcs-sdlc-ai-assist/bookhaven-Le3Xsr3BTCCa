/**
 * Custom hook managing fines in localStorage.
 */
import { useState } from 'react';
import { getItem, setItem } from '../utils/storage';
import { generateId } from '../utils/ids';
import { getReferenceDate, isOverdue, daysBetween } from '../utils/dates';
import { STORAGE_KEYS, FINE_RATE_PER_DAY } from '../data/constants';

/**
 * Manage fines with localStorage persistence.
 * @returns {{
 *   fines: Array,
 *   detectOverdue: function,
 *   markFinePaid: function,
 *   getFinesForMember: function,
 *   getTotalUnpaidFines: function
 * }}
 */
function useFineStore() {
  const [fines, setFines] = useState(() => getItem(STORAGE_KEYS.fines) || []);

  /**
   * Persist fines array to localStorage and update state.
   * @param {Array} nextFines
   */
  function persistFines(nextFines) {
    setFines(nextFines);
    setItem(STORAGE_KEYS.fines, nextFines);
  }

  /**
   * Detect overdue loans and create fines for any that do not already have one.
   * @returns {{ newFinesCount: number }} The number of new fines created.
   */
  function detectOverdue() {
    const loans = getItem(STORAGE_KEYS.loans) || [];
    const refDate = getReferenceDate();

    const activeLoans = loans.filter((loan) => loan.returned_at === null);

    const newFines = [];

    for (const loan of activeLoans) {
      if (isOverdue(new Date(loan.due_at), refDate)) {
        const alreadyFined = fines.some((f) => f.loan_id === loan.id);
        if (!alreadyFined) {
          newFines.push({
            id: generateId(),
            loan_id: loan.id,
            amount_minor: daysBetween(new Date(loan.due_at), refDate) * FINE_RATE_PER_DAY,
            paid: false,
          });
        }
      }
    }

    if (newFines.length > 0) {
      const nextFines = [...fines, ...newFines];
      persistFines(nextFines);
    }

    return { newFinesCount: newFines.length };
  }

  /**
   * Mark a fine as paid.
   * @param {string} fineId - The id of the fine to mark as paid.
   * @returns {{ success: boolean, error?: string }}
   */
  function markFinePaid(fineId) {
    const fineIndex = fines.findIndex((f) => f.id === fineId);
    if (fineIndex === -1) {
      return { success: false, error: 'Fine not found' };
    }

    const nextFines = fines.map((f) => {
      if (f.id === fineId) {
        return { ...f, paid: true };
      }
      return f;
    });
    persistFines(nextFines);

    return { success: true };
  }

  /**
   * Get all fines for a specific member, enriched with loan data.
   * @param {string} memberId - The member id to filter by.
   * @returns {Array} Fines with enriched loan information.
   */
  function getFinesForMember(memberId) {
    const loans = getItem(STORAGE_KEYS.loans) || [];

    const memberLoanIds = new Set(
      loans.filter((loan) => loan.member_id === memberId).map((loan) => loan.id)
    );

    const loansById = {};
    for (const loan of loans) {
      if (memberLoanIds.has(loan.id)) {
        loansById[loan.id] = loan;
      }
    }

    return fines
      .filter((f) => memberLoanIds.has(f.loan_id))
      .map((f) => ({
        ...f,
        loan: loansById[f.loan_id] || null,
      }));
  }

  /**
   * Get the total unpaid fines in cents (amount_minor sum).
   * @param {string} [memberId] - Optional member id; if omitted, totals all unpaid fines.
   * @returns {number} Total unpaid amount in cents (integer).
   */
  function getTotalUnpaidFines(memberId) {
    const relevantFines =
      memberId !== undefined && memberId !== null
        ? getFinesForMember(memberId)
        : fines;

    return relevantFines
      .filter((f) => f.paid === false)
      .reduce((sum, f) => sum + f.amount_minor, 0);
  }

  return {
    fines,
    detectOverdue,
    markFinePaid,
    getFinesForMember,
    getTotalUnpaidFines,
  };
}

export default useFineStore;
