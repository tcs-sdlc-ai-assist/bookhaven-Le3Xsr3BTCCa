import React, { useEffect, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { useRole } from '../../contexts/RoleContext';
import { ROLES } from '../../data/constants';
import Icon from '../common/Icon';

/**
 * Navigation link definitions.
 * Links with `staffOnly: true` are hidden when the active role is MEMBER.
 */
const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'home' },
  { path: '/catalog', label: 'Catalog', icon: 'book' },
  { path: '/members', label: 'Members', icon: 'users', staffOnly: true },
  { path: '/loans', label: 'Loans', icon: 'clipboard' },
  { path: '/holds', label: 'Holds', icon: 'clock' },
  { path: '/fines', label: 'Fines', icon: 'dollar-sign', staffOnly: true },
  { path: '/reports', label: 'Reports', icon: 'bar-chart', staffOnly: true },
];

/**
 * Returns Tailwind classes for a NavLink based on active state.
 * @param {boolean} isActive
 * @returns {string}
 */
const linkClasses = (isActive) =>
  [
    'flex items-center gap-3 px-4 py-2.5 rounded-button text-sm font-medium transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
    isActive
      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
  ].join(' ');

/**
 * Sidebar navigation component.
 * Desktop: fixed left sidebar (collapsible). Mobile: off-canvas drawer with overlay.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Whether the mobile drawer is open.
 * @param {Function} props.onClose - Callback to close the mobile drawer.
 * @param {boolean} props.isCollapsed - Whether the desktop sidebar is collapsed.
 * @param {Function} props.onToggleCollapse - Callback to toggle desktop collapse state.
 * @returns {React.ReactElement}
 */
const Sidebar = ({ isOpen, onClose, isCollapsed, onToggleCollapse }) => {
  const { role } = useRole();
  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  const visibleLinks = NAV_LINKS.filter(
    (link) => !link.staffOnly || role !== ROLES.MEMBER,
  );

  /* ---- Mobile drawer: ESC-to-close, body scroll-lock, focus management ---- */
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      // Focus the drawer so keyboard users can interact
      if (drawerRef.current) {
        drawerRef.current.focus();
      }
    } else {
      document.body.style.overflow = '';
      // Restore focus to the trigger element
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  /**
   * Renders the list of navigation links.
   * @param {boolean} showLabels - Whether to show text labels (false when collapsed on desktop).
   * @param {Function|null} onLinkClick - Optional callback after clicking a link (used to close mobile drawer).
   * @returns {React.ReactElement}
   */
  const renderLinks = (showLabels, onLinkClick = null) => (
    <nav aria-label="Main navigation">
      <ul className="flex flex-col gap-1 px-3 py-4" role="list">
        {visibleLinks.map((link) => (
          <li key={link.path}>
            <NavLink
              to={link.path}
              className={({ isActive }) => linkClasses(isActive)}
              onClick={onLinkClick}
              aria-current={undefined}
              end={link.path === '/dashboard'}
            >
              {({ isActive }) => (
                <>
                  <Icon name={link.icon} size={20} />
                  {showLabels && <span>{link.label}</span>}
                  {!showLabels && (
                    <span className="sr-only">{link.label}</span>
                  )}
                  {isActive && <span className="sr-only">(current page)</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      {/* ===== Desktop sidebar ===== */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:top-16 lg:left-0 lg:bottom-0 bg-white border-r border-neutral-200 transition-all duration-200 z-20 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="flex-1 overflow-y-auto">
          {renderLinks(!isCollapsed)}
        </div>

        {/* Collapse / expand toggle */}
        <div className="border-t border-neutral-200 p-3">
          <button
            type="button"
            className="flex items-center justify-center w-full p-2 rounded-button text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon
              name={isCollapsed ? 'chevron-right' : 'chevron-left'}
              size={20}
            />
            {!isCollapsed && (
              <span className="ml-2 text-sm font-medium">Collapse</span>
            )}
          </button>
        </div>
      </aside>

      {/* ===== Mobile off-canvas drawer ===== */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-sidebar-title"
          onKeyDown={handleKeyDown}
        >
          {/* Dark overlay */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <div
            ref={drawerRef}
            tabIndex={-1}
            className="relative flex flex-col w-full max-w-xs bg-white shadow-card-hover focus:outline-none"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-neutral-200">
              <div className="flex items-center gap-2">
                <Icon name="book" size={24} className="text-primary-600" />
                <span
                  id="mobile-sidebar-title"
                  className="text-lg font-bold text-primary-700"
                >
                  BookHaven
                </span>
              </div>
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-button text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
                onClick={onClose}
                aria-label="Close navigation menu"
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            {/* Links */}
            <div className="flex-1 overflow-y-auto">
              {renderLinks(true, onClose)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

Sidebar.propTypes = {
  /** Whether the mobile drawer is open. */
  isOpen: PropTypes.bool.isRequired,
  /** Callback to close the mobile drawer. */
  onClose: PropTypes.func.isRequired,
  /** Whether the desktop sidebar is in collapsed (icon-only) mode. */
  isCollapsed: PropTypes.bool.isRequired,
  /** Callback to toggle the desktop sidebar collapse state. */
  onToggleCollapse: PropTypes.func.isRequired,
};

export default Sidebar;
