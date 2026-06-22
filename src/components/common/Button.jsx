import React from 'react';
import PropTypes from 'prop-types';
import LoadingSpinner from './LoadingSpinner';
import Icon from './Icon';

/**
 * Variant style lookup map — uses brand design tokens.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-300 border border-transparent',
  secondary:
    'bg-white text-primary-700 hover:bg-primary-50 focus:ring-primary-200 border border-primary-300',
  danger:
    'bg-error text-white hover:bg-red-700 focus:ring-red-300 border border-transparent',
  ghost:
    'bg-transparent text-neutral-700 hover:bg-neutral-100 focus:ring-neutral-300 border border-transparent',
};

/**
 * Size style lookup map.
 */
const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

/**
 * Spinner size mapping per button size.
 */
const SPINNER_SIZE_MAP = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
};

/**
 * Icon size mapping per button size.
 */
const ICON_SIZE_MAP = {
  sm: 14,
  md: 16,
  lg: 20,
};

/**
 * Shared Button primitive with variant, size, loading, and icon support.
 *
 * @param {object} props
 * @param {'primary'|'secondary'|'danger'|'ghost'} [props.variant='primary'] - Visual variant.
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Button size.
 * @param {boolean} [props.disabled] - Disabled state.
 * @param {boolean} [props.loading] - Shows inline LoadingSpinner and disables interaction.
 * @param {string} [props.icon] - Icon name rendered before the label.
 * @param {boolean} [props.fullWidth] - Stretch to full container width.
 * @param {React.ReactNode} props.children - Button label / content.
 * @param {Function} [props.onClick] - Click handler.
 * @param {string} [props.type='button'] - HTML button type.
 * @param {string} [props.className] - Additional CSS class names.
 * @returns {React.ReactElement}
 */
const Button = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  children,
  onClick,
  type = 'button',
  className = '',
}) => {
  const isDisabled = disabled || loading;

  const classes = [
    'inline-flex items-center justify-center gap-2 font-medium',
    'rounded-button transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth ? 'w-full' : '',
    isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      onClick={onClick}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <LoadingSpinner size={SPINNER_SIZE_MAP[size] || 'sm'} />
      ) : icon ? (
        <Icon name={icon} size={ICON_SIZE_MAP[size] || 16} />
      ) : null}
      {children}
    </button>
  );
};

Button.propTypes = {
  /** Visual variant. */
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger', 'ghost']),
  /** Button size. */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** Disabled state. */
  disabled: PropTypes.bool,
  /** Shows inline LoadingSpinner and disables interaction. */
  loading: PropTypes.bool,
  /** Icon name rendered before the label. */
  icon: PropTypes.string,
  /** Stretch to full container width. */
  fullWidth: PropTypes.bool,
  /** Button label / content. */
  children: PropTypes.node,
  /** Click handler. */
  onClick: PropTypes.func,
  /** HTML button type attribute. */
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  /** Additional CSS class names. */
  className: PropTypes.string,
};

export default Button;
