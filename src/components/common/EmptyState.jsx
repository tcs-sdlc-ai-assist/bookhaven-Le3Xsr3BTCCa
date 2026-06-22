import React from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';

/**
 * Empty-state placeholder with icon, title, description, and optional action.
 *
 * @param {object} props
 * @param {string} [props.icon='clipboard'] - Icon name from the Icon component.
 * @param {string} props.title - Heading text.
 * @param {string} [props.description] - Supporting description text.
 * @param {React.ReactNode} [props.action] - Optional action element (e.g. a Button).
 * @returns {React.ReactElement}
 */
const EmptyState = ({ icon = 'clipboard', title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-4 text-neutral-400">
        <Icon name={icon} size={48} />
      </div>

      <h3 className="text-lg font-semibold text-neutral-700 mb-1">{title}</h3>

      {description && (
        <p className="text-sm text-neutral-500 max-w-md mb-4">{description}</p>
      )}

      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};

EmptyState.propTypes = {
  /** Icon name from the Icon component. */
  icon: PropTypes.string,
  /** Heading text. */
  title: PropTypes.string.isRequired,
  /** Supporting description text. */
  description: PropTypes.string,
  /** Optional action element (e.g. a Button). */
  action: PropTypes.node,
};

export default EmptyState;
