import React, { useMemo, useCallback } from 'react';
import useFineStore from '../hooks/useFineStore';
import useLoanStore from '../hooks/useLoanStore';
import useCatalogStore from '../hooks/useCatalogStore';
import useMemberStore from '../hooks/useMemberStore';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../contexts/ToastContext';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Icon from '../components/common/Icon';
import { ROLES } from '../data/constants';

/**
 * Format an amount in cents to a dollar string.
 * @param {number} cents - Amount in minor units (cents).
 * @returns {string} Formatted dollar string, e.g. '$12.50'.
 */
function formatCurrency(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Fines management page for BookHaven.
 *
 * Displays a summary card with total unpaid fines, a detect-overdue action,
 * a data table of all fines enriched with book/member info, and staff-only
 * mark-paid actions.
 *
 * @returns {React.ReactElement}
 */
const FinePage = () => {
  const { fines, detectOverdue, markFinePaid, getTotalUnpaidFines } = useFineStore();
  const { loans } = useLoanStore();
  const { books, copies } = useCatalogStore();
  const { members } = useMemberStore();
  const { role } = useRole();
  const { addToast } = useToast();

  const isStaff = role === ROLES.STAFF;

  /* ── Lookup maps for O(1) enrichment ── */
  const loansById = useMemo(() => {
    const map = {};
    for (const loan of loans) {
      map[loan.id] = loan;
    }
    return map;
  }, [loans]);

  const copiesById = useMemo(() => {
    const map = {};
    for (const copy of copies) {
      map[copy.id] = copy;
    }
    return map;
  }, [copies]);

  const booksById = useMemo(() => {
    const map = {};
    for (const book of books) {
      map[book.id] = book;
    }
    return map;
  }, [books]);

  const membersById = useMemo(() => {
    const map = {};
    for (const member of members) {
      map[member.id] = member;
    }
    return map;
  }, [members]);

  /* ── Enriched fines data for the table ── */
  const enrichedFines = useMemo(() => {
    return fines.map((fine) => {
      const loan = loansById[fine.loan_id] || null;
      const copy = loan ? copiesById[loan.copy_id] || null : null;
      const book = copy ? booksById[copy.book_id] || null : null;
      const member = loan ? membersById[loan.member_id] || null : null;

      return {
        ...fine,
        bookTitle: book ? book.title : 'Unknown Book',
        memberName: member ? member.name : 'Unknown Member',
      };
    });
  }, [fines, loansById, copiesById, booksById, membersById]);

  /* ── Total unpaid fines ── */
  const totalUnpaid = getTotalUnpaidFines();

  /* ── Handlers ── */
  const handleDetectOverdue = useCallback(() => {
    const { newFinesCount } = detectOverdue();
    if (newFinesCount > 0) {
      addToast(`${newFinesCount} new fines detected`, 'success');
    } else {
      addToast('No new overdue loans found', 'info');
    }
  }, [detectOverdue, addToast]);

  const handleMarkPaid = useCallback(
    (fineId) => {
      const result = markFinePaid(fineId);
      if (result.success) {
        addToast('Fine marked as paid', 'success');
      } else {
        addToast(result.error || 'Failed to mark fine as paid', 'error');
      }
    },
    [markFinePaid, addToast],
  );

  /* ── Column definitions ── */
  const columns = useMemo(() => {
    const cols = [
      {
        key: 'book',
        label: 'Book',
        render: (_value, row) => (
          <span className="font-medium text-neutral-900">{row.bookTitle}</span>
        ),
      },
      {
        key: 'member',
        label: 'Member',
        render: (_value, row) => (
          <span className="text-neutral-700">{row.memberName}</span>
        ),
      },
      {
        key: 'amount',
        label: 'Amount',
        render: (_value, row) => (
          <span className="font-semibold text-neutral-900">
            {formatCurrency(row.amount_minor)}
          </span>
        ),
      },
      {
        key: 'paid',
        label: 'Status',
        render: (_value, row) => (
          <StatusBadge status={row.paid ? 'paid' : 'unpaid'} />
        ),
      },
    ];

    if (isStaff) {
      cols.push({
        key: 'actions',
        label: 'Actions',
        render: (_value, row) => {
          if (row.paid) {
            return null;
          }
          return (
            <Button
              variant="secondary"
              size="sm"
              icon="check-circle"
              onClick={() => handleMarkPaid(row.id)}
            >
              Mark Paid
            </Button>
          );
        },
      });
    }

    return cols;
  }, [isStaff, handleMarkPaid]);

  return (
    <div className="space-y-6">
      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Fines</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage overdue fines and payments
          </p>
        </div>

        {isStaff && (
          <Button
            variant="primary"
            icon="refresh-cw"
            onClick={handleDetectOverdue}
          >
            Detect Overdue
          </Button>
        )}
      </div>

      {/* ── Summary card ── */}
      <Card className="border-l-4 border-primary-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600">
            <Icon name="dollar-sign" size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-500">
              Total Unpaid Fines
            </p>
            <p className="text-2xl font-bold text-neutral-900">
              {formatCurrency(totalUnpaid)}
            </p>
          </div>
        </div>
      </Card>

      {/* ── Info alert ── */}
      <Alert variant="info">
        Fine calculations are simulated. Rate: $0.50/day overdue.
      </Alert>

      {/* ── Fines table ── */}
      {enrichedFines.length === 0 ? (
        <EmptyState
          icon="dollar-sign"
          title="No fines"
          description="No fines have been recorded yet"
        />
      ) : (
        <DataTable
          columns={columns}
          data={enrichedFines}
          emptyIcon="dollar-sign"
          emptyMessage="No fines"
        />
      )}
    </div>
  );
};

export default FinePage;
