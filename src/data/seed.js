/**
 * Seed data module for BookHaven.
 * Populates localStorage with demo books, copies, members, loans, holds, and fines.
 */

import { generateId } from '../utils/ids.js';
import { calculateDueDate, formatDate } from '../utils/dates.js';
import { getItem, setItem } from '../utils/storage.js';
import {
  STORAGE_KEYS,
  REFERENCE_DATE,
  COPY_STATUS,
  HOLD_STATUS,
  MEMBER_STATUS,
  FINE_STATUS,
  DEFAULT_LOAN_DAYS,
} from './constants.js';

/**
 * Seed the localStorage database with demo data.
 * If data already exists (schemaVersion is set), returns early without re-seeding.
 */
export function seedDatabase() {
  const existing = getItem(STORAGE_KEYS.schemaVersion);
  if (existing !== null) {
    return;
  }

  const refDate = new Date(REFERENCE_DATE);

  // ---------------------------------------------------------------------------
  // BOOKS (8 classic titles)
  // ---------------------------------------------------------------------------
  const books = [
    { id: generateId(), isbn: '9780061120084', title: 'To Kill a Mockingbird', author: 'Harper Lee', year: 1960 },
    { id: generateId(), isbn: '9780451524935', title: '1984', author: 'George Orwell', year: 1949 },
    { id: generateId(), isbn: '9780743273565', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', year: 1925 },
    { id: generateId(), isbn: '9780141439518', title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813 },
    { id: generateId(), isbn: '9780316769488', title: 'The Catcher in the Rye', author: 'J.D. Salinger', year: 1951 },
    { id: generateId(), isbn: '9780060935467', title: 'To the Lighthouse', author: 'Virginia Woolf', year: 1927 },
    { id: generateId(), isbn: '9780140283334', title: 'One Hundred Years of Solitude', author: 'Gabriel Garcia Marquez', year: 1967 },
    { id: generateId(), isbn: '9780679720201', title: 'The Stranger', author: 'Albert Camus', year: 1942 },
  ];

  // ---------------------------------------------------------------------------
  // MEMBERS (6 — 5 active, 1 inactive)
  // ---------------------------------------------------------------------------
  const members = [
    { id: generateId(), name: 'Jane Doe', email: 'jane.doe@example.com', status: MEMBER_STATUS.ACTIVE },
    { id: generateId(), name: 'John Smith', email: 'john.smith@example.com', status: MEMBER_STATUS.ACTIVE },
    { id: generateId(), name: 'Alice Johnson', email: 'alice.johnson@example.com', status: MEMBER_STATUS.ACTIVE },
    { id: generateId(), name: 'Bob Williams', email: 'bob.williams@example.com', status: MEMBER_STATUS.ACTIVE },
    { id: generateId(), name: 'Carol Davis', email: 'carol.davis@example.com', status: MEMBER_STATUS.ACTIVE },
    { id: generateId(), name: 'David Brown', email: 'david.brown@example.com', status: MEMBER_STATUS.INACTIVE },
  ];

  // ---------------------------------------------------------------------------
  // COPIES (2–3 per book, ~20 total)
  // We'll mark specific copies as on_loan or reserved to match loans/holds below.
  // ---------------------------------------------------------------------------
  const copies = [];

  /** Helper to push a copy and return it for FK linking. */
  function addCopy(bookId, barcode, status) {
    const copy = {
      id: generateId(),
      book_id: bookId,
      barcode,
      status,
    };
    copies.push(copy);
    return copy;
  }

  // Book 0 — To Kill a Mockingbird (3 copies: 1 on_loan, 2 available)
  const copy0a = addCopy(books[0].id, 'BH-1001', COPY_STATUS.ON_LOAN);
  addCopy(books[0].id, 'BH-1002', COPY_STATUS.AVAILABLE);
  addCopy(books[0].id, 'BH-1003', COPY_STATUS.AVAILABLE);

  // Book 1 — 1984 (3 copies: 1 on_loan, 1 available, 1 reserved)
  const copy1a = addCopy(books[1].id, 'BH-1004', COPY_STATUS.ON_LOAN);
  addCopy(books[1].id, 'BH-1005', COPY_STATUS.AVAILABLE);
  const copy1c = addCopy(books[1].id, 'BH-1006', COPY_STATUS.RESERVED);

  // Book 2 — The Great Gatsby (2 copies: 1 on_loan, 1 available)
  const copy2a = addCopy(books[2].id, 'BH-1007', COPY_STATUS.ON_LOAN);
  addCopy(books[2].id, 'BH-1008', COPY_STATUS.AVAILABLE);

  // Book 3 — Pride and Prejudice (3 copies: 1 on_loan, 1 reserved, 1 available)
  const copy3a = addCopy(books[3].id, 'BH-1009', COPY_STATUS.ON_LOAN);
  const copy3b = addCopy(books[3].id, 'BH-1010', COPY_STATUS.RESERVED);
  addCopy(books[3].id, 'BH-1011', COPY_STATUS.AVAILABLE);

  // Book 4 — The Catcher in the Rye (2 copies: all available)
  addCopy(books[4].id, 'BH-1012', COPY_STATUS.AVAILABLE);
  addCopy(books[4].id, 'BH-1013', COPY_STATUS.AVAILABLE);

  // Book 5 — To the Lighthouse (2 copies: all available)
  addCopy(books[5].id, 'BH-1014', COPY_STATUS.AVAILABLE);
  addCopy(books[5].id, 'BH-1015', COPY_STATUS.AVAILABLE);

  // Book 6 — One Hundred Years of Solitude (3 copies: all available)
  addCopy(books[6].id, 'BH-1016', COPY_STATUS.AVAILABLE);
  addCopy(books[6].id, 'BH-1017', COPY_STATUS.AVAILABLE);
  addCopy(books[6].id, 'BH-1018', COPY_STATUS.AVAILABLE);

  // Book 7 — The Stranger (2 copies: all available)
  addCopy(books[7].id, 'BH-1019', COPY_STATUS.AVAILABLE);
  addCopy(books[7].id, 'BH-1020', COPY_STATUS.AVAILABLE);

  // ---------------------------------------------------------------------------
  // LOANS (4 active + 2 returned = 6 total)
  // Active loans match copies marked ON_LOAN above.
  // ---------------------------------------------------------------------------

  // Helper: create a date relative to the reference date.
  function daysAgo(n) {
    const d = new Date(refDate);
    d.setDate(d.getDate() - n);
    return d;
  }

  const loans = [];

  // Active loan 1 — overdue (borrowed 30 days ago, due 16 days ago)
  const borrow1 = daysAgo(30);
  const due1 = calculateDueDate(borrow1, DEFAULT_LOAN_DAYS);
  loans.push({
    id: generateId(),
    copy_id: copy0a.id,
    book_id: books[0].id,
    member_id: members[0].id,
    borrowed_at: formatDate(borrow1),
    due_at: formatDate(due1),
    returned_at: null,
  });

  // Active loan 2 — overdue (borrowed 25 days ago, due 11 days ago)
  const borrow2 = daysAgo(25);
  const due2 = calculateDueDate(borrow2, DEFAULT_LOAN_DAYS);
  loans.push({
    id: generateId(),
    copy_id: copy1a.id,
    book_id: books[1].id,
    member_id: members[1].id,
    borrowed_at: formatDate(borrow2),
    due_at: formatDate(due2),
    returned_at: null,
  });

  // Active loan 3 — current / not overdue (borrowed 5 days ago, due in 9 days)
  const borrow3 = daysAgo(5);
  const due3 = calculateDueDate(borrow3, DEFAULT_LOAN_DAYS);
  loans.push({
    id: generateId(),
    copy_id: copy2a.id,
    book_id: books[2].id,
    member_id: members[2].id,
    borrowed_at: formatDate(borrow3),
    due_at: formatDate(due3),
    returned_at: null,
  });

  // Active loan 4 — current / not overdue (borrowed 3 days ago, due in 11 days)
  const borrow4 = daysAgo(3);
  const due4 = calculateDueDate(borrow4, DEFAULT_LOAN_DAYS);
  loans.push({
    id: generateId(),
    copy_id: copy3a.id,
    book_id: books[3].id,
    member_id: members[3].id,
    borrowed_at: formatDate(borrow4),
    due_at: formatDate(due4),
    returned_at: null,
  });

  // Returned loan 5 — borrowed 40 days ago, returned 20 days ago (was overdue)
  const borrow5 = daysAgo(40);
  const due5 = calculateDueDate(borrow5, DEFAULT_LOAN_DAYS);
  const returned5 = daysAgo(20);
  loans.push({
    id: generateId(),
    copy_id: copies.find((c) => c.barcode === 'BH-1012').id,
    book_id: books[4].id,
    member_id: members[4].id,
    borrowed_at: formatDate(borrow5),
    due_at: formatDate(due5),
    returned_at: formatDate(returned5),
  });

  // Returned loan 6 — borrowed 20 days ago, returned 10 days ago (on time)
  const borrow6 = daysAgo(20);
  const due6 = calculateDueDate(borrow6, DEFAULT_LOAN_DAYS);
  const returned6 = daysAgo(10);
  loans.push({
    id: generateId(),
    copy_id: copies.find((c) => c.barcode === 'BH-1014').id,
    book_id: books[5].id,
    member_id: members[0].id,
    borrowed_at: formatDate(borrow6),
    due_at: formatDate(due6),
    returned_at: formatDate(returned6),
  });

  // ---------------------------------------------------------------------------
  // HOLDS (2 active — for copies marked RESERVED)
  // ---------------------------------------------------------------------------
  const holds = [
    {
      id: generateId(),
      book_id: books[1].id,
      copy_id: copy1c.id,
      member_id: members[4].id,
      status: HOLD_STATUS.ACTIVE,
      placed_at: formatDate(daysAgo(2)),
    },
    {
      id: generateId(),
      book_id: books[3].id,
      copy_id: copy3b.id,
      member_id: members[2].id,
      status: HOLD_STATUS.ACTIVE,
      placed_at: formatDate(daysAgo(1)),
    },
  ];

  // ---------------------------------------------------------------------------
  // FINES (2 — 1 paid, 1 unpaid)
  // ---------------------------------------------------------------------------
  const fines = [
    {
      id: generateId(),
      loan_id: loans[4].id,
      member_id: members[4].id,
      amount_minor: 300,
      paid: FINE_STATUS.PAID,
      created_at: formatDate(daysAgo(20)),
    },
    {
      id: generateId(),
      loan_id: loans[0].id,
      member_id: members[0].id,
      amount_minor: 800,
      paid: FINE_STATUS.UNPAID,
      created_at: formatDate(daysAgo(2)),
    },
  ];

  // ---------------------------------------------------------------------------
  // Persist everything to localStorage
  // ---------------------------------------------------------------------------
  setItem(STORAGE_KEYS.books, books);
  setItem(STORAGE_KEYS.copies, copies);
  setItem(STORAGE_KEYS.members, members);
  setItem(STORAGE_KEYS.loans, loans);
  setItem(STORAGE_KEYS.holds, holds);
  setItem(STORAGE_KEYS.fines, fines);
  setItem(STORAGE_KEYS.schemaVersion, '1');
}
