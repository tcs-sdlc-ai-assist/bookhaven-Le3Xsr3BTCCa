import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { STORAGE_KEYS, ROLES } from '../data/constants';
import { getItem, setItem, removeItem } from '../utils/storage';

const VALID_ROLES = Object.values(ROLES);

const RoleContext = createContext(undefined);

/**
 * Provides role state (read from localStorage on mount) and helpers to
 * change or clear the active role.
 */
function RoleProvider({ children }) {
  const [role, setRoleState] = useState(() => {
    const stored = getItem(STORAGE_KEYS.currentRole);
    return VALID_ROLES.includes(stored) ? stored : null;
  });

  /**
   * Validate and persist a new role.
   * @param {string} newRole - Must be a value from the ROLES enum.
   */
  const setRole = useCallback((newRole) => {
    if (!VALID_ROLES.includes(newRole)) {
      console.error(
        `[RoleContext] Invalid role "${newRole}". Expected one of: ${VALID_ROLES.join(', ')}.`,
      );
      return;
    }
    setItem(STORAGE_KEYS.currentRole, newRole);
    setRoleState(newRole);
  }, []);

  /** Remove the persisted role and reset state to null (logged-out). */
  const logout = useCallback(() => {
    removeItem(STORAGE_KEYS.currentRole);
    setRoleState(null);
  }, []);

  const value = useMemo(() => ({ role, setRole, logout }), [role, setRole, logout]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

RoleProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Consume the current role context.
 * @returns {{ role: string|null, setRole: function, logout: function }}
 * @throws {Error} If called outside a RoleProvider.
 */
export function useRole() {
  const ctx = useContext(RoleContext);
  if (ctx === undefined) {
    throw new Error('useRole must be used within a <RoleProvider>.');
  }
  return ctx;
}

export default RoleProvider;
