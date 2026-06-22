import React from 'react';
import PropTypes from 'prop-types';

/**
 * Shared Card primitive with optional title header and action slot.
 *
 * @param {object} props
 * @param {string} [props.title] - Optional card title rendered in the header.
 * @param {React.ReactNode} props.children - Card body content.
 * @param {string} [props.className] - Additional CSS class names.
 * @param {React.ReactNode} [props.actions] - ReactNode rendered on the right side of the header.
 * @returns {React.ReactElement}
 */
const Card = ({ title, children, className = '', actions }) => {
  return (
    <div
      className={`bg-white shadow-card rounded-card p-6 transition-shadow duration-200 hover:shadow-card-hover ${className}`.trim()}
    >
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

Card.propTypes = {
  /** Optional card title rendered in the header. */
  title: PropTypes.string,
  /** Card body content. */
  children: PropTypes.node.isRequired,
  /** Additional CSS class names. */
  className: PropTypes.string,
  /** ReactNode rendered on the right side of the header. */
  actions: PropTypes.node,
};

export default Card;
