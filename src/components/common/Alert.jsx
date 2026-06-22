import React from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';

/**
 * Variant-to-style lookup map using brand design tokens.
 */
const VARIANT_STYLES = {
  success: {
    container: 'bg-success-light border-success text-success',
    iconName: 'check-circle',
  },
  warning: {
    container: 'bg-warning-light border-warning text-warning',
    iconName: 'alert-circle',
  },
  error: {
    container: 'bg-error-light border-error text-error',
    iconName: 'x-circle',
  },
  info: {
    container: 'bg-info-light border-info text-info',
    iconName: 'info',
  },
};

/**
 * Contextual alert banner with optional icon and dismiss button.
 *
 * @param {object} props
 * @param {'success'|'warning'|'error'|'info'} [props.variant='info'] - Alert variant.
 * @param {React.ReactNode} props.children - Alert message content.
 * @param {Function} [props.onDismiss] - Optional dismiss handler; shows an X button when provided.
 * @param {boolean} [props.icon=true] - Whether to show the variant icon.
 * @returns {React.ReactElement}
 */
const Alert = ({ variant = 'info', children, onDismiss, icon = true }) => {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.info;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex items-start gap-3 rounded-button border p-4 ${styles.container}`}
    >
      {icon && (
        <Icon
          name={styles.iconName}
          size={20}
          className="mt-0.5 flex-shrink-0"
        />
      )}

      <div className="flex-1 text-sm font-medium">{children}</div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 rounded p-0.5 transition-colors duration-150 hover:opacity-70 focus:outline-none focus:ring-2 focus:ring-current focus:ring-offset-1"
          aria-label="Dismiss alert"
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
};

Alert.propTypes = {
  /** Alert variant controlling color and icon. */
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info']),
  /** Alert message content. */
  children: PropTypes.node.isRequired,
  /** Optional dismiss handler; shows an X button when provided. */
  onDismiss: PropTypes.func,
  /** Whether to show the variant icon. */
  icon: PropTypes.bool,
};

export default Alert;
