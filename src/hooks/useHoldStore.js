/**
 * Custom hook managing holds in localStorage.
 */
import { useState } from 'react';
import { getItem, setItem } from '../utils/storage';
import { generateId } from '../utils/ids';
import { getReferenceDate, formatDate } from '../utils/dates';
import { STORAGE_KEYS, COPY_STATUS, HOLD_STATUS } from '../data/constants';

/**
 * Manage hold requests with localStorage persistence.
 * @returns {{
 *   holds: Array,
 *   placeHold: function,
 *   fulfillHold: function,
 *   cancelHold: function,
 *   getHoldQueue: function,
 *   getHoldsForMember: function
 * }}
 */
function useHoldStore() {
  const [holds, setHolds] = useState(() => getItem(STORAGE_KEYS.holds) || []);

  /**
   * Persist holds array to localStorage and update state.
   * @param {Array} nextHolds
   */
  function persistHolds(nextHolds) {
    setHolds(nextHolds);
    setItem(STORAGE_KEYS.holds, nextHolds);
  }

  /**
   * Place a hold on a book for a member.
   * A hold is only allowed when ALL copies of the book are unavailable and
   * the member does not already have an active hold on the same book.
   * @param {string} bookId
   * @param {string} memberId
   * @returns {{ success: boolean, hold?: object, error?: string }}
   */
  function placeHold(bookId, memberId) {
    const copies = getItem(STORAGE_KEYS.copies) || [];
    const bookCopies = copies.filter((copy) => copy.book_id === bookId);
    const hasAvailable = bookCopies.some((copy) => copy.status === COPY_STATUS.AVAILABLE);

    if (hasAvailable) {
      return { success: false, error: 'Available copies exist — no hold needed' };
    }

    const alreadyHeld = holds.some(
      (hold) =>
        hold.book_id === bookId &&
        hold.member_id === memberId &&
        hold.status === HOLD_STATUS.ACTIVE,
    );

    if (alreadyHeld) {
      return { success: false, error: 'Member already has an active hold on this book' };
    }

    const hold = {
      id: generateId(),
      book_id: bookId,
      member_id: memberId,
      queued_at: formatDate(getReferenceDate()),
      status: HOLD_STATUS.ACTIVE,
    };

    const nextHolds = [...holds, hold];
    persistHolds(nextHolds);
    return { success: true, hold };
  }

  /**
   * Fulfill a hold by setting its status to FULFILLED.
   * @param {string} holdId
   * @returns {{ success: boolean }}
   */
  function fulfillHold(holdId) {
    const nextHolds = holds.map((hold) => {
      if (hold.id === holdId) {
        return { ...hold, status: HOLD_STATUS.FULFILLED };
      }
      return hold;
    });
    persistHolds(nextHolds);
    return { success: true };
  }

  /**
   * Cancel a hold by setting its status to CANCELLED.
   * @param {string} holdId
   * @returns {{ success: boolean }}
   */
  function cancelHold(holdId) {
    const nextHolds = holds.map((hold) => {
      if (hold.id === holdId) {
        return { ...hold, status: HOLD_STATUS.CANCELLED };
      }
      return hold;
    });
    persistHolds(nextHolds);
    return { success: true };
  }

  /**
   * Get the active hold queue for a book, sorted by queued_at ascending (FIFO).
   * @param {string} bookId
   * @returns {Array} Active holds sorted oldest-first.
   */
  function getHoldQueue(bookId) {
    return holds
      .filter((hold) => hold.book_id === bookId && hold.status === HOLD_STATUS.ACTIVE)
      .sort((a, b) => (a.queued_at > b.queued_at ? 1 : a.queued_at < b.queued_at ? -1 : 0));
  }

  /**
   * Get all holds (any status) for a given member.
   * @param {string} memberId
   * @returns {Array} Holds belonging to the member.
   */
  function getHoldsForMember(memberId) {
    return holds.filter((hold) => hold.member_id === memberId);
  }

  return {
    holds,
    placeHold,
    fulfillHold,
    cancelHold,
    getHoldQueue,
    getHoldsForMember,
  };
}

export default useHoldStore;
