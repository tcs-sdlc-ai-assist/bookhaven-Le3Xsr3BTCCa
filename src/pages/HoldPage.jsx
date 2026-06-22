import React, { useState, useMemo, useCallback } from 'react';
import useHoldStore from '../hooks/useHoldStore';
import useCatalogStore from '../hooks/useCatalogStore';
import useMemberStore from '../hooks/useMemberStore';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../contexts/ToastContext';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Card from '../components/common/Card';
import Icon from '../components/common/Icon';
import { ROLES, COPY_STATUS, HOLD_STATUS, MEMBER_STATUS } from '../data/constants';

/**
 * Holds & Reservations management page.
 * Staff can place, fulfill, and cancel holds. Members can view holds.
 */
function HoldPage() {
  const { holds, placeHold, fulfillHold, cancelHold, getHoldQueue } = useHoldStore();
  const { books, copies } = useCatalogStore();
  const { members } = useMemberStore();
  const { role } = useRole();
  const { addToast } = useToast();

  const [isPlaceModalOpen, setIsPlaceModalOpen] = useState(false);
  const [placeForm, setPlaceForm] = useState({ bookId: '', memberId: '' });
  const [placeErrors, setPlaceErrors] = useState({});
  const [placeLoading, setPlaceLoading] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);

  const isStaff = role === ROLES.STAFF;

  // ── Lookup maps ──────────────────────────────────────────────────────────
  const bookMap = useMemo(() => {
    const map = {};
    books.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [books]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  // ── Holdable books: every copy is NOT available ──────────────────────────
  const holdableBooks = useMemo(() => {
    return books.filter((book) => {
      const bookCopies = copies.filter((c) => c.book_id === book.id);
      if (bookCopies.length === 0) return false;
      return bookCopies.every((c) => c.status !== COPY_STATUS.AVAILABLE);
    });
  }, [books, copies]);

  // ── Active members for the dropdown ──────────────────────────────────────
  const activeMembers = useMemo(() => {
    return members.filter((m) => m.status === MEMBER_STATUS.ACTIVE);
  }, [members]);

  // ── Hold queue for selected book ─────────────────────────────────────────
  const holdQueue = useMemo(() => {
    if (!placeForm.bookId) return [];
    return getHoldQueue(placeForm.bookId);
  }, [placeForm.bookId, getHoldQueue, holds]);

  // ── Enriched table data ──────────────────────────────────────────────────
  const enrichedHolds = useMemo(() => {
    return holds.map((hold) => ({
      ...hold,
      bookTitle: bookMap[hold.book_id]?.title || 'Unknown Book',
      memberName: memberMap[hold.member_id]?.name || 'Unknown Member',
    }));
  }, [holds, bookMap, memberMap]);

  // ── Place hold handlers ──────────────────────────────────────────────────
  const openPlaceModal = useCallback(() => {
    setPlaceForm({ bookId: '', memberId: '' });
    setPlaceErrors({});
    setPlaceLoading(false);
    setIsPlaceModalOpen(true);
  }, []);

  const closePlaceModal = useCallback(() => {
    setIsPlaceModalOpen(false);
  }, []);

  const handlePlaceFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setPlaceForm((prev) => ({ ...prev, [name]: value }));
    setPlaceErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const handlePlaceSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errors = {};
      if (!placeForm.bookId) {
        errors.bookId = 'Please select a book';
      }
      if (!placeForm.memberId) {
        errors.memberId = 'Please select a member';
      }
      if (Object.keys(errors).length > 0) {
        setPlaceErrors(errors);
        return;
      }

      setPlaceLoading(true);
      try {
        const result = placeHold(placeForm.bookId, placeForm.memberId);
        if (result.success) {
          const bookTitle = bookMap[placeForm.bookId]?.title || 'Book';
          addToast(`Hold placed for "${bookTitle}" successfully`, 'success');
          closePlaceModal();
        } else {
          addToast(result.error || 'Failed to place hold', 'error');
        }
      } catch (err) {
        addToast('An unexpected error occurred', 'error');
      } finally {
        setPlaceLoading(false);
      }
    },
    [placeForm, placeHold, bookMap, addToast, closePlaceModal],
  );

  // ── Fulfill handler ──────────────────────────────────────────────────────
  const handleFulfill = useCallback(
    (holdId) => {
      try {
        const result = fulfillHold(holdId);
        if (result.success) {
          addToast('Hold fulfilled successfully', 'success');
        }
      } catch (err) {
        addToast('Failed to fulfill hold', 'error');
      }
    },
    [fulfillHold, addToast],
  );

  // ── Cancel handlers ──────────────────────────────────────────────────────
  const openCancelConfirm = useCallback((hold) => {
    setCancelTarget(hold);
  }, []);

  const closeCancelConfirm = useCallback(() => {
    setCancelTarget(null);
  }, []);

  const handleCancelConfirm = useCallback(() => {
    if (!cancelTarget) return;
    try {
      const result = cancelHold(cancelTarget.id);
      if (result.success) {
        addToast('Hold cancelled successfully', 'success');
      }
    } catch (err) {
      addToast('Failed to cancel hold', 'error');
    }
    closeCancelConfirm();
  }, [cancelTarget, cancelHold, addToast, closeCancelConfirm]);

  // ── Table columns ────────────────────────────────────────────────────────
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
        render: (_value, row) => row.memberName,
      },
      {
        key: 'queued_at',
        label: 'Queued Date',
      },
      {
        key: 'status',
        label: 'Status',
        render: (_value, row) => <StatusBadge status={row.status} />,
      },
    ];

    if (isStaff) {
      cols.push({
        key: 'actions',
        label: 'Actions',
        render: (_value, row) => {
          if (row.status !== HOLD_STATUS.ACTIVE) {
            return (
              <span className="text-xs text-neutral-400 italic">No actions</span>
            );
          }
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                icon="check-circle"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFulfill(row.id);
                }}
              >
                Fulfill
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon="x-circle"
                onClick={(e) => {
                  e.stopPropagation();
                  openCancelConfirm(row);
                }}
              >
                Cancel
              </Button>
            </div>
          );
        },
      });
    }

    return cols;
  }, [isStaff, handleFulfill, openCancelConfirm]);

  // ── Dropdown options ─────────────────────────────────────────────────────
  const bookOptions = useMemo(
    () =>
      holdableBooks.map((b) => ({
        value: b.id,
        label: `${b.title} — ${b.author}`,
      })),
    [holdableBooks],
  );

  const memberOptions = useMemo(
    () =>
      activeMembers.map((m) => ({
        value: m.id,
        label: m.name,
      })),
    [activeMembers],
  );

  // ── Queue enrichment ─────────────────────────────────────────────────────
  const enrichedQueue = useMemo(() => {
    return holdQueue.map((h) => ({
      ...h,
      memberName: memberMap[h.member_id]?.name || 'Unknown Member',
    }));
  }, [holdQueue, memberMap]);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-neutral-900">
          Holds &amp; Reservations
        </h1>
        {isStaff && (
          <Button variant="primary" icon="plus" onClick={openPlaceModal}>
            Place Hold
          </Button>
        )}
      </div>

      {/* Info alert */}
      <Alert variant="info">
        Hold notifications are simulated — no real notifications are sent.
      </Alert>

      {/* Holds table */}
      <Card>
        {enrichedHolds.length === 0 ? (
          <EmptyState
            icon="clock"
            title="No holds"
            description="No reservation requests yet"
            action={
              isStaff ? (
                <Button variant="primary" icon="plus" onClick={openPlaceModal}>
                  Place Hold
                </Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={enrichedHolds}
            emptyMessage="No holds found"
            emptyIcon="clock"
          />
        )}
      </Card>

      {/* Place Hold Modal */}
      <Modal
        isOpen={isPlaceModalOpen}
        onClose={closePlaceModal}
        title="Place Hold"
        size="md"
      >
        <form onSubmit={handlePlaceSubmit} noValidate>
          <FormField
            label="Book"
            name="bookId"
            type="select"
            required
            value={placeForm.bookId}
            onChange={handlePlaceFormChange}
            error={placeErrors.bookId}
            options={bookOptions}
            placeholder="Select a book…"
          />

          <FormField
            label="Member"
            name="memberId"
            type="select"
            required
            value={placeForm.memberId}
            onChange={handlePlaceFormChange}
            error={placeErrors.memberId}
            options={memberOptions}
            placeholder="Select a member…"
          />

          {/* Hold Queue for selected book */}
          {placeForm.bookId && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-neutral-700 mb-2 flex items-center gap-2">
                <Icon name="clock" size={16} />
                Hold Queue
              </h3>
              {enrichedQueue.length === 0 ? (
                <p className="text-sm text-neutral-500 italic">
                  No active holds in queue for this book.
                </p>
              ) : (
                <ol className="list-decimal list-inside space-y-1 text-sm text-neutral-700 bg-neutral-50 rounded-button p-3">
                  {enrichedQueue.map((qh, idx) => (
                    <li key={qh.id}>
                      <span className="font-medium">{qh.memberName}</span>
                      <span className="text-neutral-400 ml-2">
                        — queued {qh.queued_at}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={closePlaceModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={placeLoading}
              disabled={placeLoading}
              icon="plus"
            >
              Place Hold
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Confirm Dialog */}
      <ConfirmDialog
        isOpen={cancelTarget !== null}
        onClose={closeCancelConfirm}
        onConfirm={handleCancelConfirm}
        title="Cancel Hold"
        message={
          cancelTarget
            ? `Are you sure you want to cancel the hold for "${bookMap[cancelTarget.book_id]?.title || 'this book'}" by ${memberMap[cancelTarget.member_id]?.name || 'this member'}?`
            : ''
        }
        confirmLabel="Cancel Hold"
        cancelLabel="Keep Hold"
        variant="danger"
      />
    </div>
  );
}

export default HoldPage;
