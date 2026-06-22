import React, { useState, useCallback } from 'react';
import useMemberStore from '../hooks/useMemberStore';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../contexts/ToastContext';
import RoleGate from '../components/common/RoleGate';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Icon from '../components/common/Icon';
import { ROLES, MEMBER_STATUS } from '../data/constants';

/**
 * Basic email regex for client-side validation.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Default form data for a new member. */
const INITIAL_FORM = {
  name: '',
  email: '',
  status: MEMBER_STATUS.ACTIVE,
};

/** Status options for the select field. */
const STATUS_OPTIONS = [
  { value: MEMBER_STATUS.ACTIVE, label: 'Active' },
  { value: MEMBER_STATUS.INACTIVE, label: 'Inactive' },
];

/**
 * Staff-only member management page for BookHaven.
 * Provides CRUD operations on library members via a DataTable,
 * modal form, and confirmation dialog.
 *
 * @returns {React.ReactElement}
 */
const MemberPage = () => {
  const { members, addMember, updateMember, deleteMember } = useMemberStore();
  const { addToast } = useToast();

  /* ── Modal / dialog state ── */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);

  /* ── Helpers ── */

  /**
   * Open the add/edit modal. When a member is provided the form is pre-filled.
   * @param {object|null} member
   */
  const openModal = useCallback((member = null) => {
    if (member) {
      setSelectedMember(member);
      setFormData({
        name: member.name,
        email: member.email,
        status: member.status,
      });
    } else {
      setSelectedMember(null);
      setFormData(INITIAL_FORM);
    }
    setFormErrors({});
    setIsModalOpen(true);
  }, []);

  /** Close the add/edit modal and reset state. */
  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedMember(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
  }, []);

  /**
   * Handle form field changes.
   * @param {React.ChangeEvent<HTMLInputElement|HTMLSelectElement>} e
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    setFormErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  /**
   * Validate the form and return an errors object.
   * @returns {object} errors keyed by field name
   */
  const validate = useCallback(() => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    return errors;
  }, [formData]);

  /** Submit the add/edit form. */
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errors = validate();
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      try {
        if (selectedMember) {
          updateMember(selectedMember.id, {
            name: formData.name.trim(),
            email: formData.email.trim(),
            status: formData.status,
          });
          addToast('Member updated successfully', 'success');
        } else {
          const newMember = addMember({
            name: formData.name.trim(),
            email: formData.email.trim(),
          });
          // If the user chose inactive, update immediately after creation
          if (formData.status === MEMBER_STATUS.INACTIVE) {
            updateMember(newMember.id, { status: MEMBER_STATUS.INACTIVE });
          }
          addToast('Member added successfully', 'success');
        }
        closeModal();
      } catch (err) {
        setFormErrors({ email: err.message || 'An error occurred' });
      }
    },
    [validate, selectedMember, formData, addMember, updateMember, addToast, closeModal],
  );

  /**
   * Open the delete confirmation dialog.
   * @param {object} member
   */
  const openDeleteDialog = useCallback((member) => {
    setMemberToDelete(member);
    setIsDeleteOpen(true);
  }, []);

  /** Confirm deletion of the selected member. */
  const handleConfirmDelete = useCallback(() => {
    if (memberToDelete) {
      deleteMember(memberToDelete.id);
      addToast('Member deleted successfully', 'success');
    }
    setIsDeleteOpen(false);
    setMemberToDelete(null);
  }, [memberToDelete, deleteMember, addToast]);

  /** Cancel deletion. */
  const closeDeleteDialog = useCallback(() => {
    setIsDeleteOpen(false);
    setMemberToDelete(null);
  }, []);

  /* ── Table columns ── */
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'status',
      label: 'Status',
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_value, row) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon="edit"
            onClick={(e) => {
              e.stopPropagation();
              openModal(row);
            }}
            aria-label={`Edit ${row.name}`}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon="trash"
            onClick={(e) => {
              e.stopPropagation();
              openDeleteDialog(row);
            }}
            aria-label={`Delete ${row.name}`}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  /* ── Render ── */
  return (
    <RoleGate allowedRoles={[ROLES.STAFF]}>
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Members</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage library members, their accounts and statuses.
            </p>
          </div>
          {members.length > 0 && (
            <Button icon="plus" onClick={() => openModal()}>
              Add Member
            </Button>
          )}
        </div>

        {/* Info alert */}
        <Alert variant="info">
          Member data is simulated — all names and emails are fake.
        </Alert>

        {/* Members table or empty state */}
        {members.length === 0 ? (
          <Card>
            <EmptyState
              icon="users"
              title="No members yet"
              description="Add your first library member"
              action={
                <Button icon="plus" onClick={() => openModal()}>
                  Add Member
                </Button>
              }
            />
          </Card>
        ) : (
          <Card>
            <DataTable columns={columns} data={members} />
          </Card>
        )}

        {/* Add / Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          title={selectedMember ? 'Edit Member' : 'Add Member'}
          size="md"
        >
          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label="Name"
              name="name"
              type="text"
              placeholder="Full name"
              required
              value={formData.name}
              onChange={handleChange}
              error={formErrors.name}
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              placeholder="member@example.com"
              required
              value={formData.email}
              onChange={handleChange}
              error={formErrors.email}
            />

            <FormField
              label="Status"
              name="status"
              type="select"
              value={formData.status}
              onChange={handleChange}
              options={STATUS_OPTIONS}
            />

            <div className="flex items-center justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" icon="check-circle">
                {selectedMember ? 'Update Member' : 'Add Member'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={isDeleteOpen}
          onClose={closeDeleteDialog}
          onConfirm={handleConfirmDelete}
          title="Delete Member"
          message="Are you sure you want to delete this member?"
          confirmLabel="Delete"
          cancelLabel="Cancel"
          variant="danger"
        />
      </div>
    </RoleGate>
  );
};

export default MemberPage;
