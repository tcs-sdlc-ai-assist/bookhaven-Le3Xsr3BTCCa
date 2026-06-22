import React from 'react';
import PropTypes from 'prop-types';
import { useRole } from '../../contexts/RoleContext';

/**
 * Conditionally renders children when the current role is in the
 * allowedRoles list; otherwise renders the optional fallback.
 */
function RoleGate({ allowedRoles, children, fallback = null }) {
  const { role } = useRole();

  if (role !== null && allowedRoles.includes(role)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

RoleGate.propTypes = {
  /** Array of role strings that are permitted to see the children. */
  allowedRoles: PropTypes.arrayOf(PropTypes.string).isRequired,
  /** Content rendered when the role is allowed. */
  children: PropTypes.node.isRequired,
  /** Content rendered when the role is NOT allowed (defaults to null). */
  fallback: PropTypes.node,
};

RoleGate.defaultProps = {
  fallback: null,
};

/**
 * Higher-order component that wraps a component inside a RoleGate.
 * @param {React.ComponentType} Component - The component to protect.
 * @param {string[]} allowedRoles - Roles permitted to render the component.
 * @returns {React.ComponentType} A wrapper component with role gating.
 */
export function withRoleGate(Component, allowedRoles) {
  function RoleGatedComponent(props) {
    return (
      <RoleGate allowedRoles={allowedRoles}>
        <Component {...props} />
      </RoleGate>
    );
  }

  const displayName = Component.displayName || Component.name || 'Component';
  RoleGatedComponent.displayName = `withRoleGate(${displayName})`;

  return RoleGatedComponent;
}

export default RoleGate;
