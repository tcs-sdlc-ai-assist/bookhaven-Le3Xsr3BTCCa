import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Icon from '../components/common/Icon';
import Alert from '../components/common/Alert';
import { useRole } from '../contexts/RoleContext';
import { ROLES } from '../data/constants';

/**
 * Role-selection cards configuration.
 * Each entry drives one clickable card in the login grid.
 */
const ROLE_OPTIONS = [
  {
    key: ROLES.STAFF,
    icon: 'shield',
    title: 'Staff',
    description:
      'Full access to catalog, members, loans, holds, fines, and reports',
  },
  {
    key: ROLES.MEMBER,
    icon: 'user',
    title: 'Member',
    description: 'Browse catalog, view your loans and holds',
  },
];

/**
 * Mock login page for BookHaven.
 * Presents two role-selection cards; selecting a role persists it via
 * RoleContext and navigates to the dashboard. If a role is already set
 * the user is redirected automatically.
 *
 * @returns {React.ReactElement}
 */
const LoginPage = () => {
  const { role, setRole } = useRole();
  const navigate = useNavigate();

  /* Redirect to dashboard when a role is already active. */
  useEffect(() => {
    if (role) {
      navigate('/dashboard', { replace: true });
    }
  }, [role, navigate]);

  /**
   * Handle role selection: persist the chosen role and navigate.
   * @param {string} selectedRole - A value from the ROLES enum.
   */
  const handleSelectRole = (selectedRole) => {
    setRole(selectedRole);
    navigate('/dashboard');
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <Card className="max-w-md mx-auto w-full">
        {/* ── Branding ── */}
        <div className="flex flex-col items-center text-center mb-6">
          <Icon name="book" size={48} className="text-primary-600 mb-3" />
          <h1 className="text-2xl font-bold text-neutral-900">BookHaven</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Library Management System
          </p>
        </div>

        {/* ── Info alert ── */}
        <div className="mb-6">
          <Alert variant="info">
            This is a simulated login — select a role to continue. No real
            authentication is performed.
          </Alert>
        </div>

        {/* ── Role selection grid ── */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelectRole(opt.key)}
              className="border-2 border-neutral-200 hover:border-primary-500 rounded-card p-6 cursor-pointer transition-colors duration-200 text-center focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 bg-white"
              aria-label={`Continue as ${opt.title}`}
            >
              <Icon
                name={opt.icon}
                size={32}
                className="mx-auto text-primary-600 mb-3"
              />
              <h3 className="text-base font-semibold text-neutral-900 mb-1">
                {opt.title}
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                {opt.description}
              </p>
            </button>
          ))}
        </div>

        {/* ── Footer note ── */}
        <p className="text-center text-xs text-neutral-400">
          All data is stored locally in your browser
        </p>
      </Card>
    </main>
  );
};

export default LoginPage;
