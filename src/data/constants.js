/**
 * BookHaven application constants.
 */

/** Fine rate in cents per overdue day. */
export const FINE_RATE_PER_DAY = 50;

/** Default number of days for a loan period. */
export const DEFAULT_LOAN_DAYS = 14;

/** Reference date string used as the simulated "today". */
export const REFERENCE_DATE = '2024-06-13';

/** localStorage key map for all persisted entities. */
export const STORAGE_KEYS = {
  books: 'bh_books',
  copies: 'bh_copies',
  members: 'bh_members',
  loans: 'bh_loans',
  holds: 'bh_holds',
  fines: 'bh_fines',
  currentRole: 'bh_current_role',
  schemaVersion: 'bh_schema_version',
};

/** Application roles. */
export const ROLES = {
  STAFF: 'staff',
  MEMBER: 'member',
};

/** Possible statuses for a book copy. */
export const COPY_STATUS = {
  AVAILABLE: 'available',
  ON_LOAN: 'on_loan',
  RESERVED: 'reserved',
};

/** Possible statuses for a hold request. */
export const HOLD_STATUS = {
  ACTIVE: 'active',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
};

/** Possible statuses for a library member. */
export const MEMBER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Fine payment statuses (boolean flags). */
export const FINE_STATUS = {
  PAID: true,
  UNPAID: false,
};
