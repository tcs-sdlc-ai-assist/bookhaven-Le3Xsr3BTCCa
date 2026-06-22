import React, { useState, useMemo, useCallback } from 'react';
import useLoanStore from '../hooks/useLoanStore';
import useCatalogStore from '../hooks/useCatalogStore';
import useMemberStore from '../hooks/useMemberStore';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../contexts/ToastContext';
import Tabs from '../components/common/Tabs';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Icon from '../components/common/Icon';
import { ROLES, COPY_STATUS, MEMBER_STATUS } from '../data/constants';

/**
 * Loan management page with checkout/return functionality.
 * Displays active loans and loan history in a tabbed interface.
 *
 * @returns {React.ReactElement}
 */
const LoanPage = () => {
  const { loans, checkout, returnCopy, getActiveLoans, isLoanOverdue } = useLoanStore();
  const { books, copies } = useCatalogStore();
  const { members } = useMemberStore();
  const { role } = useRole();
  const { addToast } = useToast();

  const isStaff = role === ROLES.STAFF;

  // ── Checkout modal state ──
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedCopyId, setSelectedCopyId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [checkoutErrors, setCheckoutErrors] = useState({});

  // ── Return confirm dialog state ──
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [returnLoanId, setReturnLoanId] = useState(null);

  // ── Build lookup maps for enrichment ──
  const bookMap = useMemo(() => {
    const map = {};
    books.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [books]);

  const copyMap = useMemo(() => {
    const map = {};
    copies.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [copies]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  /**
   * Enrich a loan with copy, book, and member data for display.
   * @param {object} loan
   * @returns {object} Enriched loan object.
   */
  const enrichLoan = useCallback(
    (loan) => {
      const copy = copyMap[loan.copy_id] || null;
      const book = copy ? bookMap[copy.book_id] || null : null;
      const member = memberMap[loan.member_id] || null;

      return {
        ...loan,
        bookTitle: book ? book.title : 'Unknown Book',
        memberName: member ? member.name : 'Unknown Member',
      };
    },
    [copyMap, bookMap, memberMap]
  );

  // ── Enriched loan lists ──
  const activeLoans = useMemo(
    () => getActiveLoans().map(enrichLoan),
    [getActiveLoans, enrichLoan]
  );

  const allLoans = useMemo(
    () => loans.map(enrichLoan),
    [loans, enrichLoan]
  );

  // ── Available copies for checkout dropdown ──
  const availableCopyOptions = useMemo(() => {
    return copies
      .filter((c) => c.status === COPY_STATUS.AVAILABLE)
      .map((c) => {
        const book = bookMap[c.book_id];
        const label = book
          ? `${book.title} (${c.barcode})`
          : `Copy ${c.barcode}`;
        return { value: c.id, label };
      });
  }, [copies, bookMap]);

  // ── Active members for checkout dropdown ──
  const activeMemberOptions = useMemo(() => {
    return members
      .filter((m) => m.status === MEMBER_STATUS.ACTIVE)
      .map((m) => ({ value: m.id, label: m.name }));
  }, [members]);

  // ── Checkout handlers ──
  const handleOpenCheckout = () => {
    setSelectedCopyId('');
    setSelectedMemberId('');
    setCheckoutErrors({});
    setCheckoutOpen(true);
  };

  const handleCloseCheckout = () => {
    setCheckoutOpen(false);
  };

  const handleCheckoutSubmit = () => {
    const errors = {};
    if (!selectedCopyId) {
      errors.copy = 'Please select a copy';
    }
    if (!selectedMemberId) {
      errors.member = 'Please select a member';
    }
    if (Object.keys(errors).length > 0) {
      setCheckoutErrors(errors);
      return;
    }

    const result = checkout(selectedCopyId, selectedMemberId);
    if (result.success) {
      addToast('Book checked out successfully!', 'success');
      setCheckoutOpen(false);
    } else {
      addToast(result.error || 'Checkout failed', 'error');
    }
  };

  // ── Return handlers ──
  const handleOpenReturn = (loanId) => {
    setReturnLoanId(loanId);
    setReturnDialogOpen(true);
  };

  const handleCloseReturn = () => {
    setReturnDialogOpen(false);
    setReturnLoanId(null);
  };

  const handleConfirmReturn = () => {
    if (!returnLoanId) return;

    const result = returnCopy(returnLoanId);
    if (result.success) {
      const holdMessage = result.nextHold
        ? ' A hold was triggered for this book.'
        : '';
      addToast(`Book returned successfully!${holdMessage}`, 'success');
    } else {
      addToast(result.error || 'Return failed', 'error');
    }
    setReturnDialogOpen(false);
    setReturnLoanId(null);
  };

  // ── Active Loans table columns ──
  const activeColumns = useMemo(() => {
    const cols = [
      { key: 'bookTitle', label: 'Book Title' },
      { key: 'memberName', label: 'Member Name' },
      { key: 'borrowed_at', label: 'Borrowed Date' },
      { key: 'due_at', label: 'Due Date' },
      {
        key: 'status',
        label: 'Status',
        render: (_value, row) => {
          const overdue = isLoanOverdue(row);
          return <StatusBadge status={overdue ? 'overdue' : 'active'} />;
        },
      },
    ];

    if (isStaff) {
      cols.push({
        key: 'actions',
        label: 'Actions',
        render: (_value, row) => (
          <Button
            variant="secondary"
            size="sm"
            icon="arrow-left"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenReturn(row.id);
            }}
          >
            Return
          </Button>
        ),
      });
    }

    return cols;
  }, [isStaff, isLoanOverdue]);

  // ── Loan History table columns ──
  const historyColumns = useMemo(
    () => [
      { key: 'bookTitle', label: 'Book Title' },
      { key: 'memberName', label: 'Member Name' },
      { key: 'borrowed_at', label: 'Borrowed Date' },
      { key: 'due_at', label: 'Due Date' },
      {
        key: 'status',
        label: 'Status',
        render: (_value, row) => {
          if (row.returned_at) {
            return <StatusBadge status="returned" />;
          }
          const overdue = isLoanOverdue(row);
          return <StatusBadge status={overdue ? 'overdue' : 'active'} />;
        },
      },
      {
        key: 'returned_at',
        label: 'Returned Date',
        render: (value) => value || '—',
      },
    ],
    [isLoanOverdue]
  );

  // ── Tab content: Active Loans ──
  const activeLoansContent = (
    <div className="space-y-4">
      {isStaff && (
        <div className="flex justify-end">
          <Button icon="plus" onClick={handleOpenCheckout}>
            New Checkout
          </Button>
        </div>
      )}

      {activeLoans.length === 0 ? (
        <EmptyState
          icon="clipboard"
          title="No loans yet"
          description="There are no active loans at this time."
        />
      ) : (
        <DataTable
          columns={activeColumns}
          data={activeLoans}
          emptyMessage="No active loans"
          emptyIcon="clipboard"
        />
      )}
    </div>
  );

  // ── Tab content: Loan History ──
  const loanHistoryContent = (
    <div className="space-y-4">
      {allLoans.length === 0 ? (
        <EmptyState
          icon="clipboard"
          title="No loans yet"
          description="No loan records found."
        />
      ) : (
        <DataTable
          columns={historyColumns}
          data={allLoans}
          emptyMessage="No loan history"
          emptyIcon="clipboard"
        />
      )}
    </div>
  );

  // ── Tabs definition ──
  const tabs = [
    { id: 'active', label: 'Active Loans', content: activeLoansContent },
    { id: 'history', label: 'Loan History', content: loanHistoryContent },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon name="clipboard" size={28} className="text-primary-600" />
          <h1 className="text-2xl font-bold text-neutral-900">Loans</h1>
        </div>
      </div>

      {/* Info alert */}
      <Alert variant="info">
        Checkout and return actions are simulated. Due dates are calculated from
        reference date 2024-06-13.
      </Alert>

      {/* Tabs */}
      <Tabs tabs={tabs} defaultTab="active" />

      {/* ── Checkout Modal ── */}
      <Modal
        isOpen={checkoutOpen}
        onClose={handleCloseCheckout}
        title="New Checkout"
        size="md"
      >
        <div className="space-y-4">
          <FormField
            label="Copy"
            name="checkout-copy"
            type="select"
            required
            value={selectedCopyId}
            onChange={(e) => {
              setSelectedCopyId(e.target.value);
              setCheckoutErrors((prev) => ({ ...prev, copy: undefined }));
            }}
            options={availableCopyOptions}
            placeholder="Select a copy…"
            error={checkoutErrors.copy}
          />

          <FormField
            label="Member"
            name="checkout-member"
            type="select"
            required
            value={selectedMemberId}
            onChange={(e) => {
              setSelectedMemberId(e.target.value);
              setCheckoutErrors((prev) => ({ ...prev, member: undefined }));
            }}
            options={activeMemberOptions}
            placeholder="Select a member…"
            error={checkoutErrors.member}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={handleCloseCheckout}>
              Cancel
            </Button>
            <Button onClick={handleCheckoutSubmit}>Checkout</Button>
          </div>
        </div>
      </Modal>

      {/* ── Return Confirm Dialog ── */}
      <ConfirmDialog
        isOpen={returnDialogOpen}
        onClose={handleCloseReturn}
        onConfirm={handleConfirmReturn}
        title="Return Book"
        message="Are you sure you want to mark this book as returned?"
        confirmLabel="Return"
        cancelLabel="Cancel"
        variant="warning"
      />
    </div>
  );
};

export default LoanPage;
