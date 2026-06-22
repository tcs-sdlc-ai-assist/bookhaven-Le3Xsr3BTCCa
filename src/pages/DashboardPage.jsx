import React, { useMemo } from 'react';
import useCatalogStore from '../hooks/useCatalogStore';
import useMemberStore from '../hooks/useMemberStore';
import useLoanStore from '../hooks/useLoanStore';
import useHoldStore from '../hooks/useHoldStore';
import useFineStore from '../hooks/useFineStore';
import { useRole } from '../contexts/RoleContext';
import Card from '../components/common/Card';
import Icon from '../components/common/Icon';
import { ROLES, COPY_STATUS, HOLD_STATUS } from '../data/constants';
import { isOverdue, getReferenceDate } from '../utils/dates';

/**
 * KPI card color/icon configuration lookup map keyed by card variant.
 */
const KPI_VARIANTS = {
  books: {
    icon: 'book',
    bgCircle: 'bg-primary-100',
    textCircle: 'text-primary-600',
    bgCard: 'bg-primary-50',
    trendColor: 'text-primary-600',
  },
  members: {
    icon: 'users',
    bgCircle: 'bg-secondary-100',
    textCircle: 'text-secondary-600',
    bgCard: 'bg-secondary-50',
    trendColor: 'text-secondary-600',
  },
  activeLoans: {
    icon: 'clipboard',
    bgCircle: 'bg-primary-100',
    textCircle: 'text-primary-600',
    bgCard: 'bg-primary-50',
    trendColor: 'text-primary-600',
  },
  overdue: {
    icon: 'alert-circle',
    bgCircle: 'bg-error-light',
    textCircle: 'text-error',
    bgCard: 'bg-error-light',
    trendColor: 'text-error',
  },
  holds: {
    icon: 'clock',
    bgCircle: 'bg-warning-light',
    textCircle: 'text-warning',
    bgCard: 'bg-warning-light',
    trendColor: 'text-warning',
  },
  fines: {
    icon: 'dollar-sign',
    bgCircle: 'bg-error-light',
    textCircle: 'text-error',
    bgCard: 'bg-error-light',
    trendColor: 'text-error',
  },
  available: {
    icon: 'book',
    bgCircle: 'bg-primary-100',
    textCircle: 'text-primary-600',
    bgCard: 'bg-primary-50',
    trendColor: 'text-primary-600',
  },
};

/**
 * Inline SVG trend arrow (up).
 * @returns {React.ReactElement}
 */
function TrendUp() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

/**
 * Inline SVG trend arrow (down).
 * @returns {React.ReactElement}
 */
function TrendDown() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

/**
 * Inline SVG neutral trend indicator (dash).
 * @returns {React.ReactElement}
 */
function TrendNeutral() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/**
 * Single KPI stat card with icon tile, value, label, and trend indicator.
 *
 * @param {object} props
 * @param {string} props.label - Stat label text.
 * @param {string|number} props.value - Stat value.
 * @param {string} props.variant - Key into KPI_VARIANTS lookup.
 * @param {'up'|'down'|'neutral'} [props.trend='neutral'] - Trend direction.
 * @returns {React.ReactElement}
 */
function KpiCard({ label, value, variant, trend = 'neutral' }) {
  const v = KPI_VARIANTS[variant] || KPI_VARIANTS.books;

  const TrendIcon = trend === 'up' ? TrendUp : trend === 'down' ? TrendDown : TrendNeutral;
  const trendLabel =
    trend === 'up' ? 'Trending up' : trend === 'down' ? 'Trending down' : 'Stable';

  return (
    <Card className={`${v.bgCard} border border-neutral-200`}>
      <div className="flex items-center gap-4">
        {/* Icon tile */}
        <div
          className={`flex items-center justify-center w-12 h-12 rounded-full ${v.bgCircle} ${v.textCircle} shrink-0 transition-colors duration-200`}
        >
          <Icon name={v.icon} size={24} />
        </div>

        {/* Value + label */}
        <div className="flex-1 min-w-0">
          <p className="text-3xl font-bold text-neutral-900 leading-tight" role="status">
            {value}
          </p>
          <p className="text-sm text-neutral-500 truncate">{label}</p>
        </div>

        {/* Trend arrow */}
        <div
          className={`flex items-center ${v.trendColor}`}
          title={trendLabel}
          aria-label={trendLabel}
        >
          <TrendIcon />
        </div>
      </div>
    </Card>
  );
}

/**
 * Hand-rolled SVG mini bar chart showing loan distribution.
 *
 * @param {object} props
 * @param {number} props.active - Active loan count.
 * @param {number} props.overdue - Overdue loan count.
 * @param {number} props.returned - Returned loan count.
 * @returns {React.ReactElement}
 */
function LoanMiniChart({ active, overdue, returned }) {
  const max = Math.max(active, overdue, returned, 1);
  const barHeight = (val) => Math.max((val / max) * 80, 4);

  return (
    <div className="flex flex-col items-center">
      <svg
        width="160"
        height="110"
        viewBox="0 0 160 110"
        aria-hidden="true"
        className="block"
      >
        {/* Grid lines */}
        <line x1="20" y1="10" x2="20" y2="95" stroke="#e5e5e5" strokeWidth="1" />
        <line x1="20" y1="95" x2="150" y2="95" stroke="#e5e5e5" strokeWidth="1" />

        {/* Active bar */}
        <rect
          x="35"
          y={95 - barHeight(active)}
          width="24"
          height={barHeight(active)}
          rx="4"
          fill="#3b82f6"
          className="transition-all duration-300"
        />
        <text x="47" y="108" textAnchor="middle" className="text-[9px] fill-neutral-500">
          Active
        </text>

        {/* Overdue bar */}
        <rect
          x="70"
          y={95 - barHeight(overdue)}
          width="24"
          height={barHeight(overdue)}
          rx="4"
          fill="#dc2626"
          className="transition-all duration-300"
        />
        <text x="82" y="108" textAnchor="middle" className="text-[9px] fill-neutral-500">
          Overdue
        </text>

        {/* Returned bar */}
        <rect
          x="105"
          y={95 - barHeight(returned)}
          width="24"
          height={barHeight(returned)}
          rx="4"
          fill="#16a34a"
          className="transition-all duration-300"
        />
        <text x="117" y="108" textAnchor="middle" className="text-[9px] fill-neutral-500">
          Returned
        </text>
      </svg>
    </div>
  );
}

/**
 * Activity feed icon lookup by event type.
 */
const ACTIVITY_ICON_MAP = {
  checkout: 'clipboard',
  return: 'check-circle',
  hold: 'clock',
};

/**
 * Color classes for activity feed icons by event type.
 */
const ACTIVITY_COLOR_MAP = {
  checkout: 'bg-primary-100 text-primary-600',
  return: 'bg-secondary-100 text-secondary-600',
  hold: 'bg-warning-light text-warning',
};

/**
 * Format a date string as a human-readable label (e.g. "Jun 10, 2024").
 * @param {string} dateStr - ISO or YYYY-MM-DD date string.
 * @returns {string}
 */
function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * DashboardPage — landing page after login with KPI cards, mini chart,
 * and a color-coded activity feed.
 *
 * @returns {React.ReactElement}
 */
function DashboardPage() {
  const { role } = useRole();
  const { books, copies } = useCatalogStore();
  const { members } = useMemberStore();
  const { loans } = useLoanStore();
  const { holds } = useHoldStore();
  const { getTotalUnpaidFines } = useFineStore();

  const isStaff = role === ROLES.STAFF;
  const refDate = useMemo(() => getReferenceDate(), []);

  // ---- Computed KPI values ----
  const activeLoans = useMemo(
    () => loans.filter((l) => !l.returned_at),
    [loans],
  );

  const overdueLoans = useMemo(
    () =>
      activeLoans.filter((l) => isOverdue(new Date(l.due_at), refDate)),
    [activeLoans, refDate],
  );

  const returnedLoans = useMemo(
    () => loans.filter((l) => l.returned_at !== null),
    [loans],
  );

  const activeHolds = useMemo(
    () => holds.filter((h) => h.status === HOLD_STATUS.ACTIVE),
    [holds],
  );

  const availableCopies = useMemo(
    () => copies.filter((c) => c.status === COPY_STATUS.AVAILABLE),
    [copies],
  );

  const unpaidFinesTotal = useMemo(() => {
    const cents = getTotalUnpaidFines();
    return `$${(cents / 100).toFixed(2)}`;
  }, [getTotalUnpaidFines]);

  // ---- Recent activity feed (last 5 events) ----
  const recentActivity = useMemo(() => {
    const events = [];

    // Build a member lookup for display names
    const memberMap = {};
    members.forEach((m) => {
      memberMap[m.id] = m.name;
    });

    // Build a book lookup via copies
    const copyBookMap = {};
    copies.forEach((c) => {
      copyBookMap[c.id] = c.book_id;
    });
    const bookMap = {};
    books.forEach((b) => {
      bookMap[b.id] = b.title;
    });

    // Loan events (checkout + return)
    loans.forEach((loan) => {
      const bookTitle =
        bookMap[loan.book_id] ||
        bookMap[copyBookMap[loan.copy_id]] ||
        'Unknown Book';
      const memberName = memberMap[loan.member_id] || 'Unknown Member';

      events.push({
        id: `checkout-${loan.id}`,
        type: 'checkout',
        date: loan.borrowed_at,
        description: `${bookTitle} checked out to ${memberName}`,
      });

      if (loan.returned_at) {
        events.push({
          id: `return-${loan.id}`,
          type: 'return',
          date: loan.returned_at,
          description: `${bookTitle} returned by ${memberName}`,
        });
      }
    });

    // Hold events
    holds.forEach((hold) => {
      const bookTitle = bookMap[hold.book_id] || 'Unknown Book';
      const memberName = memberMap[hold.member_id] || 'Unknown Member';
      const holdDate = hold.placed_at || hold.queued_at || '';

      events.push({
        id: `hold-${hold.id}`,
        type: 'hold',
        date: holdDate,
        description: `${memberName} placed a hold on ${bookTitle}`,
      });
    });

    // Sort by date descending and take last 5
    events.sort((a, b) => {
      if (a.date > b.date) return -1;
      if (a.date < b.date) return 1;
      return 0;
    });

    return events.slice(0, 5);
  }, [loans, holds, members, copies, books]);

  // ---- Check if there is any data at all ----
  const hasData = books.length > 0 || members.length > 0 || loans.length > 0;

  // ---- Staff KPI cards ----
  const staffCards = [
    {
      label: 'Total Books',
      value: books.length,
      variant: 'books',
      trend: books.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'Total Members',
      value: members.length,
      variant: 'members',
      trend: members.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'Active Loans',
      value: activeLoans.length,
      variant: 'activeLoans',
      trend: activeLoans.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'Overdue Loans',
      value: overdueLoans.length,
      variant: 'overdue',
      trend: overdueLoans.length > 0 ? 'down' : 'neutral',
    },
    {
      label: 'Active Holds',
      value: activeHolds.length,
      variant: 'holds',
      trend: activeHolds.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'Unpaid Fines',
      value: unpaidFinesTotal,
      variant: 'fines',
      trend: unpaidFinesTotal !== '$0.00' ? 'down' : 'neutral',
    },
  ];

  // ---- Member KPI cards ----
  const memberCards = [
    {
      label: 'Books Available',
      value: availableCopies.length,
      variant: 'available',
      trend: availableCopies.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'My Active Loans',
      value: activeLoans.length,
      variant: 'activeLoans',
      trend: activeLoans.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'My Holds',
      value: activeHolds.length,
      variant: 'holds',
      trend: activeHolds.length > 0 ? 'up' : 'neutral',
    },
  ];

  const kpiCards = isStaff ? staffCards : memberCards;

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">
          Welcome back, {role || 'Guest'}!
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Here&apos;s an overview of your library dashboard.
        </p>
      </div>

      {!hasData ? (
        /* Empty state when no data exists */
        <Card>
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="mb-4 text-neutral-400">
              <Icon name="book" size={48} />
            </div>
            <h3 className="text-lg font-semibold text-neutral-700 mb-1">
              No data yet
            </h3>
            <p className="text-sm text-neutral-500 max-w-md mb-4">
              Your library is empty. Start by adding books to the catalog, registering
              members, or exploring the available features.
            </p>
          </div>
        </Card>
      ) : (
        <>
          {/* KPI stat cards */}
          <section aria-label="Key performance indicators">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {kpiCards.map((card) => (
                <KpiCard
                  key={card.label}
                  label={card.label}
                  value={card.value}
                  variant={card.variant}
                  trend={card.trend}
                />
              ))}
            </div>
          </section>

          {/* Loan distribution mini chart (staff only) */}
          {isStaff && (
            <section aria-label="Loan distribution chart">
              <Card title="Loan Distribution">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <LoanMiniChart
                    active={activeLoans.length - overdueLoans.length}
                    overdue={overdueLoans.length}
                    returned={returnedLoans.length}
                  />
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full bg-primary-500" />
                      <span className="text-neutral-600">
                        Active (on time): {activeLoans.length - overdueLoans.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full bg-error" />
                      <span className="text-neutral-600">
                        Overdue: {overdueLoans.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full bg-success" />
                      <span className="text-neutral-600">
                        Returned: {returnedLoans.length}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {/* Recent Activity feed */}
          <section aria-label="Recent activity">
            <Card title="Recent Activity">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-neutral-500 py-4 text-center">
                  No recent activity to display.
                </p>
              ) : (
                <ul className="divide-y divide-neutral-100" aria-live="polite">
                  {recentActivity.map((event) => (
                    <li
                      key={event.id}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      {/* Event icon */}
                      <div
                        className={`flex items-center justify-center w-9 h-9 rounded-full shrink-0 ${
                          ACTIVITY_COLOR_MAP[event.type] || 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        <Icon
                          name={ACTIVITY_ICON_MAP[event.type] || 'info'}
                          size={18}
                        />
                      </div>

                      {/* Description */}
                      <p className="flex-1 text-sm text-neutral-700 min-w-0 truncate">
                        {event.description}
                      </p>

                      {/* Date */}
                      <time
                        dateTime={event.date}
                        className="text-xs text-neutral-400 whitespace-nowrap shrink-0"
                      >
                        {formatDisplayDate(event.date)}
                      </time>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
