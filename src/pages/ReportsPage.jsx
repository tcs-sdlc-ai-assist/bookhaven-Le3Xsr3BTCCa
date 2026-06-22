import React, { useMemo } from 'react';
import useCatalogStore from '../hooks/useCatalogStore';
import useMemberStore from '../hooks/useMemberStore';
import useLoanStore from '../hooks/useLoanStore';
import useHoldStore from '../hooks/useHoldStore';
import useFineStore from '../hooks/useFineStore';
import { useRole } from '../contexts/RoleContext';
import RoleGate from '../components/common/RoleGate';
import Tabs from '../components/common/Tabs';
import DataTable from '../components/common/DataTable';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Icon from '../components/common/Icon';
import { ROLES, HOLD_STATUS, FINE_RATE_PER_DAY } from '../data/constants';
import { isOverdue, getReferenceDate, daysBetween } from '../utils/dates';

/**
 * Format an amount in cents to a dollar string.
 * @param {number} cents - Amount in minor units (cents).
 * @returns {string} Formatted dollar string, e.g. '$12.50'.
 */
function formatCurrency(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Staff-only reports page for BookHaven.
 * Displays four report tabs: Overdue Books, Fine Summary, Popular Books, and Member Activity.
 *
 * @returns {React.ReactElement}
 */
const ReportsPage = () => {
  const { books, copies } = useCatalogStore();
  const { members } = useMemberStore();
  const { loans } = useLoanStore();
  const { holds } = useHoldStore();
  const { fines } = useFineStore();

  const refDate = useMemo(() => getReferenceDate(), []);

  /* ── Lookup maps for O(1) enrichment ── */

  const bookMap = useMemo(() => {
    const map = {};
    for (const book of books) {
      map[book.id] = book;
    }
    return map;
  }, [books]);

  const memberMap = useMemo(() => {
    const map = {};
    for (const member of members) {
      map[member.id] = member;
    }
    return map;
  }, [members]);

  const copyMap = useMemo(() => {
    const map = {};
    for (const copy of copies) {
      map[copy.id] = copy;
    }
    return map;
  }, [copies]);

  /** Resolve book_id from a loan — prefer loan.book_id, fall back to copy lookup. */
  const getBookIdForLoan = (loan) => {
    if (loan.book_id) return loan.book_id;
    const copy = copyMap[loan.copy_id];
    return copy ? copy.book_id : null;
  };

  /** Resolve member_id from a fine — prefer fine.member_id, fall back to loan lookup. */
  const getMemberIdForFine = (fine) => {
    if (fine.member_id) return fine.member_id;
    const loan = loans.find((l) => l.id === fine.loan_id);
    return loan ? loan.member_id : null;
  };

  /* ── Tab 1: Overdue Books ── */

  const overdueData = useMemo(() => {
    const activeLoans = loans.filter((loan) => loan.returned_at === null);
    return activeLoans
      .filter((loan) => isOverdue(new Date(loan.due_at), refDate))
      .map((loan) => {
        const bookId = getBookIdForLoan(loan);
        const book = bookId ? bookMap[bookId] : null;
        const member = memberMap[loan.member_id];
        const daysOver = daysBetween(new Date(loan.due_at), refDate);
        const fineAmount = daysOver * FINE_RATE_PER_DAY;
        return {
          id: loan.id,
          bookTitle: book ? book.title : 'Unknown Book',
          memberName: member ? member.name : 'Unknown Member',
          dueDate: loan.due_at,
          daysOverdue: daysOver,
          fineAmount,
        };
      })
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [loans, refDate, bookMap, memberMap, copyMap]);

  const overdueColumns = [
    { key: 'bookTitle', label: 'Book Title' },
    { key: 'memberName', label: 'Member Name' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'daysOverdue',
      label: 'Days Overdue',
      render: (value) => (
        <span className="font-semibold text-error">{value}</span>
      ),
    },
    {
      key: 'fineAmount',
      label: 'Fine Amount',
      render: (value) => formatCurrency(value),
    },
  ];

  /* ── Tab 2: Fine Summary ── */

  const fineSummary = useMemo(() => {
    const totalCollected = fines
      .filter((f) => f.paid === true)
      .reduce((sum, f) => sum + f.amount_minor, 0);
    const totalUnpaid = fines
      .filter((f) => f.paid === false)
      .reduce((sum, f) => sum + f.amount_minor, 0);
    const totalCount = fines.length;

    // Group fines by member
    const memberFineMap = {};
    for (const fine of fines) {
      const memberId = getMemberIdForFine(fine);
      if (!memberId) continue;
      if (!memberFineMap[memberId]) {
        memberFineMap[memberId] = { totalFines: 0, paidAmount: 0, unpaidAmount: 0 };
      }
      memberFineMap[memberId].totalFines += fine.amount_minor;
      if (fine.paid) {
        memberFineMap[memberId].paidAmount += fine.amount_minor;
      } else {
        memberFineMap[memberId].unpaidAmount += fine.amount_minor;
      }
    }

    const memberRows = Object.entries(memberFineMap).map(([memberId, data]) => {
      const member = memberMap[memberId];
      return {
        id: memberId,
        memberName: member ? member.name : 'Unknown Member',
        totalFines: data.totalFines,
        paidAmount: data.paidAmount,
        unpaidAmount: data.unpaidAmount,
      };
    });

    return { totalCollected, totalUnpaid, totalCount, memberRows };
  }, [fines, loans, memberMap]);

  const fineColumns = [
    { key: 'memberName', label: 'Member Name' },
    {
      key: 'totalFines',
      label: 'Total Fines',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'paidAmount',
      label: 'Paid Amount',
      render: (value) => (
        <span className="text-success">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'unpaidAmount',
      label: 'Unpaid Amount',
      render: (value) => (
        <span className="text-error">{formatCurrency(value)}</span>
      ),
    },
  ];

  /* ── Tab 3: Popular Books ── */

  const popularBooksData = useMemo(() => {
    const bookLoanCount = {};
    for (const loan of loans) {
      const bookId = getBookIdForLoan(loan);
      if (!bookId) continue;
      bookLoanCount[bookId] = (bookLoanCount[bookId] || 0) + 1;
    }

    return Object.entries(bookLoanCount)
      .map(([bookId, count]) => {
        const book = bookMap[bookId];
        return {
          id: bookId,
          bookTitle: book ? book.title : 'Unknown Book',
          author: book ? book.author : 'Unknown Author',
          totalCheckouts: count,
        };
      })
      .sort((a, b) => b.totalCheckouts - a.totalCheckouts)
      .map((row, index) => ({ ...row, rank: index + 1 }));
  }, [loans, bookMap, copyMap]);

  const popularColumns = [
    {
      key: 'rank',
      label: 'Rank',
      render: (value) => (
        <span className="font-semibold text-primary-600">#{value}</span>
      ),
    },
    { key: 'bookTitle', label: 'Book Title' },
    { key: 'author', label: 'Author' },
    {
      key: 'totalCheckouts',
      label: 'Total Checkouts',
      render: (value) => (
        <span className="font-semibold">{value}</span>
      ),
    },
  ];

  /* ── Tab 4: Member Activity ── */

  const memberActivityData = useMemo(() => {
    return members.map((member) => {
      const memberLoans = loans.filter((l) => l.member_id === member.id);
      const activeLoans = memberLoans.filter((l) => l.returned_at === null);
      const activeHolds = holds.filter(
        (h) => h.member_id === member.id && h.status === HOLD_STATUS.ACTIVE
      );

      // Sum fines for this member
      let totalFinesAmount = 0;
      for (const fine of fines) {
        const fmId = getMemberIdForFine(fine);
        if (fmId === member.id) {
          totalFinesAmount += fine.amount_minor;
        }
      }

      return {
        id: member.id,
        memberName: member.name,
        activeLoans: activeLoans.length,
        totalLoans: memberLoans.length,
        activeHolds: activeHolds.length,
        totalFines: totalFinesAmount,
      };
    }).sort((a, b) => b.totalLoans - a.totalLoans);
  }, [members, loans, holds, fines]);

  const memberActivityColumns = [
    { key: 'memberName', label: 'Member Name' },
    {
      key: 'activeLoans',
      label: 'Active Loans',
      render: (value) => (
        <span className="font-semibold">{value}</span>
      ),
    },
    { key: 'totalLoans', label: 'Total Loans' },
    {
      key: 'activeHolds',
      label: 'Active Holds',
      render: (value) => (
        <span className="font-semibold">{value}</span>
      ),
    },
    {
      key: 'totalFines',
      label: 'Total Fines',
      render: (value) => formatCurrency(value),
    },
  ];

  /* ── Tab definitions ── */

  const tabs = [
    {
      id: 'overdue',
      label: 'Overdue Books',
      content: (
        <div className="space-y-4">
          <DataTable
            columns={overdueColumns}
            data={overdueData}
            emptyMessage="No overdue books"
            emptyIcon="check-circle"
          />
        </div>
      ),
    },
    {
      id: 'fines',
      label: 'Fine Summary',
      content: (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-success-light text-success">
                  <Icon name="dollar-sign" size={20} />
                </div>
                <p className="text-sm text-neutral-500">Total Fines Collected</p>
                <p className="text-2xl font-bold text-success">
                  {formatCurrency(fineSummary.totalCollected)}
                </p>
              </div>
            </Card>
            <Card className="text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-error-light text-error">
                  <Icon name="alert-circle" size={20} />
                </div>
                <p className="text-sm text-neutral-500">Total Unpaid</p>
                <p className="text-2xl font-bold text-error">
                  {formatCurrency(fineSummary.totalUnpaid)}
                </p>
              </div>
            </Card>
            <Card className="text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-50 text-primary-600">
                  <Icon name="hash" size={20} />
                </div>
                <p className="text-sm text-neutral-500">Total Fines Count</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {fineSummary.totalCount}
                </p>
              </div>
            </Card>
          </div>

          {/* Fine breakdown by member */}
          <DataTable
            columns={fineColumns}
            data={fineSummary.memberRows}
            emptyMessage="No fines recorded"
            emptyIcon="dollar-sign"
          />
        </div>
      ),
    },
    {
      id: 'popular',
      label: 'Popular Books',
      content: (
        <div className="space-y-4">
          <DataTable
            columns={popularColumns}
            data={popularBooksData}
            emptyMessage="No loans recorded"
            emptyIcon="book"
          />
        </div>
      ),
    },
    {
      id: 'activity',
      label: 'Member Activity',
      content: (
        <div className="space-y-4">
          <DataTable
            columns={memberActivityColumns}
            data={memberActivityData}
            emptyMessage="No members found"
            emptyIcon="users"
          />
        </div>
      ),
    },
  ];

  return (
    <RoleGate
      allowedRoles={[ROLES.STAFF]}
      fallback={
        <EmptyState
          icon="shield"
          title="Access Denied"
          description="You must be logged in as staff to view reports."
        />
      }
    >
      <div className="space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Reports</h1>
          <p className="mt-1 text-sm text-neutral-500">
            View operational reports for the library
          </p>
        </div>

        {/* Info alert */}
        <Alert variant="info">
          Reports are generated from simulated data.
        </Alert>

        {/* Report tabs */}
        <Tabs tabs={tabs} defaultTab="overdue" />
      </div>
    </RoleGate>
  );
};

export default ReportsPage;
