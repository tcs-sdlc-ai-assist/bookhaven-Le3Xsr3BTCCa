/**
 * Custom hook managing loans in localStorage.
 */
import { useState } from 'react';
import { getItem, setItem } from '../utils/storage';
import { generateId } from '../utils/ids';
import { getReferenceDate, calculateDueDate, formatDate, isOverdue } from '../utils/dates';
import { STORAGE_KEYS, COPY_STATUS, DEFAULT_LOAN_DAYS, HOLD_STATUS } from '../data/constants';

/**
 * Manage loans with localStorage persistence.
 * @returns {{
 *   loans: Array,
 *   checkout: function,
 *   returnCopy: function,
 *   getActiveLoans: function,
 *   getDueDate: function,
 *   isLoanOverdue: function
 * }}
 */
function useLoanStore() {
  const [loans, setLoans] = useState(() => getItem(STORAGE_KEYS.loans) || []);

  /**
   * Persist loans array to localStorage and update state.
   * @param {Array} nextLoans
   */
  function persistLoans(nextLoans) {
    setLoans(nextLoans);
    setItem(STORAGE_KEYS.loans, nextLoans);
  }

  /**
   * Check out a copy to a member, creating a new loan.
   * @param {string} copyId - The id of the copy to check out.
   * @param {string} memberId - The id of the borrowing member.
   * @returns {{ success: boolean, loan?: object, error?: string }}
   */
  function checkout(copyId, memberId) {
    const copies = getItem(STORAGE_KEYS.copies) || [];
    const copyIndex = copies.findIndex((c) => c.id === copyId);

    if (copyIndex === -1 || copies[copyIndex].status !== COPY_STATUS.AVAILABLE) {
      return { success: false, error: 'Copy is not available' };
    }

    const now = getReferenceDate();
    const loan = {
      id: generateId(),
      copy_id: copyId,
      member_id: memberId,
      borrowed_at: formatDate(now),
      due_at: formatDate(calculateDueDate(now, DEFAULT_LOAN_DAYS)),
      returned_at: null,
    };

    // Update copy status to on_loan and persist copies
    const nextCopies = copies.map((c, i) => {
      if (i === copyIndex) {
        return { ...c, status: COPY_STATUS.ON_LOAN };
      }
      return c;
    });
    setItem(STORAGE_KEYS.copies, nextCopies);

    // Add loan and persist
    const nextLoans = [...loans, loan];
    persistLoans(nextLoans);

    return { success: true, loan };
  }

  /**
   * Return a borrowed copy, updating loan and copy status.
   * @param {string} loanId - The id of the loan to return.
   * @returns {{ success: boolean, loan?: object, nextHold?: object|null, error?: string }}
   */
  function returnCopy(loanId) {
    const loanIndex = loans.findIndex((l) => l.id === loanId);
    if (loanIndex === -1) {
      return { success: false, error: 'Loan not found' };
    }

    const loan = { ...loans[loanIndex], returned_at: formatDate(getReferenceDate()) };

    const copies = getItem(STORAGE_KEYS.copies) || [];
    const copyIndex = copies.findIndex((c) => c.id === loan.copy_id);

    const holds = getItem(STORAGE_KEYS.holds) || [];

    // Determine the book_id from the copy
    const copy = copyIndex !== -1 ? copies[copyIndex] : null;
    const bookId = copy ? copy.book_id : null;

    // Check for active holds on this book
    const activeHolds = bookId
      ? holds.filter((h) => h.book_id === bookId && h.status === HOLD_STATUS.ACTIVE)
      : [];

    // Update copy status based on whether holds exist
    let nextCopies = copies;
    if (copyIndex !== -1) {
      const nextStatus = activeHolds.length > 0 ? COPY_STATUS.RESERVED : COPY_STATUS.AVAILABLE;
      nextCopies = copies.map((c, i) => {
        if (i === copyIndex) {
          return { ...c, status: nextStatus };
        }
        return c;
      });
    }
    setItem(STORAGE_KEYS.copies, nextCopies);

    // Update loan in loans array
    const nextLoans = loans.map((l, i) => {
      if (i === loanIndex) {
        return loan;
      }
      return l;
    });
    persistLoans(nextLoans);

    return { success: true, loan, nextHold: activeHolds.length > 0 ? activeHolds[0] : null };
  }

  /**
   * Get all active (unreturned) loans, optionally filtered by member.
   * @param {string} [memberId] - Optional member id to filter by.
   * @returns {Array} Active loans.
   */
  function getActiveLoans(memberId) {
    return loans.filter((loan) => {
      if (loan.returned_at !== null) {
        return false;
      }
      if (memberId !== undefined && memberId !== null) {
        return loan.member_id === memberId;
      }
      return true;
    });
  }

  /**
   * Get the due date string for a loan.
   * @param {object} loan
   * @returns {string} The due_at date string.
   */
  function getDueDate(loan) {
    return loan.due_at;
  }

  /**
   * Check whether a loan is overdue.
   * @param {object} loan
   * @returns {boolean} True if the loan is unreturned and past due.
   */
  function isLoanOverdue(loan) {
    return loan.returned_at === null && isOverdue(new Date(loan.due_at), getReferenceDate());
  }

  return {
    loans,
    checkout,
    returnCopy,
    getActiveLoans,
    getDueDate,
    isLoanOverdue,
  };
}

export default useLoanStore;
