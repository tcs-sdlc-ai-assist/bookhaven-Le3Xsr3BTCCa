import React, { useEffect, useRef, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import Icon from './Icon';

/**
 * Width lookup map keyed by size prop.
 */
const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

/**
 * Selects all focusable elements inside a container.
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
const getFocusableElements = (container) => {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
};

/**
 * Overlay modal rendered via createPortal into document.body.
 *
 * Features:
 * - Escape key closes the modal.
 * - Backdrop click closes the modal.
 * - Basic focus trap (Tab / Shift+Tab cycle within the dialog).
 * - Body scroll-lock while open.
 * - Focus restore to the trigger element on close.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Whether the modal is visible.
 * @param {Function} props.onClose - Called to close the modal.
 * @param {string} [props.title] - Dialog title rendered in the header.
 * @param {React.ReactNode} props.children - Modal body content.
 * @param {'sm'|'md'|'lg'|'xl'} [props.size='md'] - Width of the dialog card.
 * @returns {React.ReactElement|null}
 */
const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const dialogRef = useRef(null);
  const previousActiveRef = useRef(null);
  const titleId = useId();

  // Store the element that had focus before the modal opened
  useEffect(() => {
    if (isOpen) {
      previousActiveRef.current = document.activeElement;
    }
  }, [isOpen]);

  // Focus the first focusable element when the modal opens
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      const focusable = getFocusableElements(dialogRef.current);
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // Restore focus on close
  useEffect(() => {
    if (!isOpen && previousActiveRef.current) {
      previousActiveRef.current.focus();
      previousActiveRef.current = null;
    }
  }, [isOpen]);

  // Body scroll-lock
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus trap handler
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key !== 'Tab') return;

      const focusable = getFocusableElements(dialogRef.current);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    []
  );

  // Backdrop click handler
  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleBackdropClick}
      aria-hidden="true"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        onKeyDown={handleKeyDown}
        className={`relative w-full ${SIZE_CLASSES[size] || SIZE_CLASSES.md} rounded-card bg-white shadow-card-hover p-6 transition-all duration-200`}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h2
              id={titleId}
              className="text-lg font-semibold text-neutral-900"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-button p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2 transition-colors duration-150"
              aria-label="Close dialog"
            >
              <Icon name="x" size={20} />
            </button>
          </div>
        )}

        {/* Close button when no title */}
        {!title && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex items-center justify-center rounded-button p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2 transition-colors duration-150"
            aria-label="Close dialog"
          >
            <Icon name="x" size={20} />
          </button>
        )}

        {/* Body */}
        <div>{children}</div>
      </div>
    </div>,
    document.body
  );
};

Modal.propTypes = {
  /** Whether the modal is visible. */
  isOpen: PropTypes.bool.isRequired,
  /** Called to close the modal. */
  onClose: PropTypes.func.isRequired,
  /** Dialog title rendered in the header. */
  title: PropTypes.string,
  /** Modal body content. */
  children: PropTypes.node,
  /** Width of the dialog card. */
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
};

export default Modal;
