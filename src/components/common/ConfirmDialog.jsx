import React from 'react';
import PropTypes from 'prop-types';
import Modal from './Modal';
import Button from './Button';

/**
 * Variant-to-button-variant mapping for the confirm action.
 */
const CONFIRM_VARIANT_MAP = {
  danger: 'danger',
  warning: 'primary',
};

/**
 * Confirmation dialog built on top of Modal.
 *
 * Displays a message with cancel and confirm actions.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Whether the dialog is visible.
 * @param {Function} props.onClose - Called to close / cancel the dialog.
 * @param {Function} props.onConfirm - Called when the confirm button is clicked.
 * @param {string} props.title - Dialog title.
 * @param {string} props.message - Body message text.
 * @param {string} [props.confirmLabel='Confirm'] - Label for the confirm button.
 * @param {string} [props.cancelLabel='Cancel'] - Label for the cancel button.
 * @param {'danger'|'warning'} [props.variant='danger'] - Visual variant for the confirm action.
 * @returns {React.ReactElement}
 */
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-neutral-600 mb-6">{message}</p>

      <div className="flex items-center justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={CONFIRM_VARIANT_MAP[variant] || 'danger'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

ConfirmDialog.propTypes = {
  /** Whether the dialog is visible. */
  isOpen: PropTypes.bool.isRequired,
  /** Called to close / cancel the dialog. */
  onClose: PropTypes.func.isRequired,
  /** Called when the confirm button is clicked. */
  onConfirm: PropTypes.func.isRequired,
  /** Dialog title. */
  title: PropTypes.string.isRequired,
  /** Body message text. */
  message: PropTypes.string.isRequired,
  /** Label for the confirm button. */
  confirmLabel: PropTypes.string,
  /** Label for the cancel button. */
  cancelLabel: PropTypes.string,
  /** Visual variant for the confirm action. */
  variant: PropTypes.oneOf(['danger', 'warning']),
};

export default ConfirmDialog;
