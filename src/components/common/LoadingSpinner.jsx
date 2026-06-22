import React from 'react';
import PropTypes from 'prop-types';

/**
 * Size lookup map — maps size prop to pixel dimensions.
 */
const SIZE_MAP = {
  sm: 16,
  md: 24,
  lg: 32,
};

/**
 * Animated spinning circle SVG used as a loading indicator.
 *
 * @param {object} props
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Spinner size.
 * @param {string} [props.className] - Additional CSS class names.
 * @returns {React.ReactElement}
 */
const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const px = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`animate-spin text-primary-600 ${className}`.trim()}
      role="status"
      aria-label="Loading"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        className="opacity-25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        className="opacity-75"
      />
    </svg>
  );
};

LoadingSpinner.propTypes = {
  /** Spinner size: sm (16px), md (24px), lg (32px). */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** Additional CSS class names. */
  className: PropTypes.string,
};

export default LoadingSpinner;
