import { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import Icon from '../components/common/Icon';

const ToastContext = createContext(undefined);

const MAX_TOASTS = 5;

/**
 * Lookup map for toast type styling.
 * Uses brand tokens defined in tailwind.config.js.
 */
const TOAST_STYLES = {
  success: {
    container: 'bg-success-light border-l-4 border-success text-green-800',
    icon: 'check-circle',
  },
  error: {
    container: 'bg-error-light border-l-4 border-error text-red-800',
    icon: 'x-circle',
  },
  warning: {
    container: 'bg-warning-light border-l-4 border-warning text-yellow-800',
    icon: 'alert-circle',
  },
  info: {
    container: 'bg-info-light border-l-4 border-info text-blue-800',
    icon: 'info',
  },
};

/**
 * Individual toast notification component.
 *
 * @param {object} props
 * @param {object} props.toast - Toast data object.
 * @param {string|number} props.toast.id - Unique toast identifier.
 * @param {string} props.toast.message - Toast message text.
 * @param {string} props.toast.type - Toast type (success|error|warning|info).
 * @param {function} props.onDismiss - Callback to remove the toast.
 */
function ToastItem({ toast, onDismiss }) {
  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;

  return (
    <div
      className={`${style.container} rounded-card shadow-card p-4 flex items-start gap-3 min-w-[280px] max-w-sm transform transition-all duration-300 ease-in-out animate-slide-in`}
      role="alert"
    >
      <Icon name={style.icon} size={20} className="flex-shrink-0 mt-0.5" />
      <p className="flex-1 text-sm font-medium leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="flex-shrink-0 rounded-button p-1 transition-colors duration-150 hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-current"
        aria-label="Dismiss notification"
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

ToastItem.propTypes = {
  toast: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    message: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['success', 'error', 'warning', 'info']).isRequired,
  }).isRequired,
  onDismiss: PropTypes.func.isRequired,
};

/**
 * Provides a toast notification queue and renders a fixed toast container.
 * Manages auto-dismiss timers and enforces a maximum of 5 visible toasts.
 */
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counterRef = useRef(0);
  const timersRef = useRef(new Map());

  /**
   * Remove a toast by its ID and clear its auto-dismiss timer.
   * @param {string|number} id - The toast ID to remove.
   */
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  /**
   * Add a new toast notification to the queue.
   * @param {string} message - The message to display.
   * @param {'success'|'error'|'warning'|'info'} [type='info'] - Toast type.
   * @param {number} [duration=4000] - Auto-dismiss delay in milliseconds.
   */
  const addToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      counterRef.current += 1;
      const id = `toast-${Date.now()}-${counterRef.current}`;

      setToasts((prev) => {
        const next = [...prev, { id, message, type, duration }];
        // Enforce max visible toasts — remove oldest first
        if (next.length > MAX_TOASTS) {
          const removed = next.splice(0, next.length - MAX_TOASTS);
          removed.forEach((t) => {
            const timer = timersRef.current.get(t.id);
            if (timer) {
              clearTimeout(timer);
              timersRef.current.delete(t.id);
            }
          });
        }
        return next;
      });

      // Set auto-dismiss timer
      const timer = setTimeout(() => {
        removeToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [removeToast],
  );

  // Cleanup all timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Fixed toast container — top-right */}
      <div
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
        role="status"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onDismiss={removeToast} />
          </div>
        ))}
      </div>

      {/* Inline keyframe animation for slide-in */}
      <style>{`
        @keyframes slide-in {
          0% {
            opacity: 0;
            transform: translateX(100%);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Consume the toast context.
 * @returns {{ addToast: function }} Toast helpers.
 * @throws {Error} If called outside a ToastProvider.
 */
function useToast() {
  const ctx = useContext(ToastContext);
  if (ctx === undefined) {
    throw new Error('useToast must be used within a <ToastProvider>.');
  }
  return ctx;
}

export { ToastProvider, useToast };
