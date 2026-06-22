import React from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { useRole } from '../../contexts/RoleContext';
import Icon from '../common/Icon';
import StatusBadge from '../common/StatusBadge';

/**
 * Top application header bar.
 * Fixed at the top of the viewport with hamburger toggle, logo, role badge, and logout.
 *
 * @param {object} props
 * @param {Function} props.onToggleSidebar - Callback to open/close the mobile sidebar drawer.
 * @returns {React.ReactElement}
 */
const Header = ({ onToggleSidebar }) => {
  const { role, logout } = useRole();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white shadow-nav z-30 flex items-center justify-between px-4 lg:px-6">
      {/* Left section: hamburger + logo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-button text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Icon name="menu" size={24} />
        </button>

        <div className="flex items-center gap-2">
          <Icon name="book" size={24} className="text-primary-600" />
          <h1 className="text-xl font-bold text-primary-700 leading-none">
            BookHaven
          </h1>
        </div>
      </div>

      {/* Right section: role badge + logout */}
      <div className="flex items-center gap-3">
        {role && <StatusBadge status={role} />}

        <button
          type="button"
          className="inline-flex items-center justify-center p-2 rounded-button text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <Icon name="log-out" size={20} />
        </button>
      </div>
    </header>
  );
};

Header.propTypes = {
  /** Callback to toggle the mobile sidebar drawer. */
  onToggleSidebar: PropTypes.func.isRequired,
};

export default Header;
