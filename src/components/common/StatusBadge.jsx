import React from 'react';
import PropTypes from 'prop-types';

/**
 * Status-to-semantic-color lookup map.
 */
const STATUS_COLOR_MAP = {
  available: 'success',
  on_loan: 'warning',
  reserved: 'info',
  active: 'success',
  inactive: 'neutral',
  paid: 'success',
  unpaid: 'error',
  overdue: 'error',
  fulfilled: 'success',
  cancelled: 'neutral',
};

/**
 * Semantic-color-to-Tailwind-class lookup map using brand tokens.
 */
const COLOR_CLASSES = {
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  error: 'bg-error-light text-error',
  info: 'bg-info-light text-info',
  neutral: 'bg-neutral-200 text-neutral-700',
};

/**
 * Formats a status key into a human-readable label.
 *
 * @param {string} status
 * @returns {string}
 */
const formatLabel = (status) =>
  status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Small rounded pill badge that maps a status string to a semantic color.
 *
 * @param {object} props
 * @param {string} props.status - Status key (e.g. 'available', 'overdue').
 * @returns {React.ReactElement}
 */
const StatusBadge = ({ status }) => {
  const semantic = STATUS_COLOR_MAP[status] || 'neutral';
  const colorClasses = COLOR_CLASSES[semantic] || COLOR_CLASSES.neutral;

  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClasses}`}
    >
      {formatLabel(status)}
    </span>
  );
};

StatusBadge.propTypes = {
  /** Status key that maps to a semantic color. */
  status: PropTypes.string.isRequired,
};

export default StatusBadge;
