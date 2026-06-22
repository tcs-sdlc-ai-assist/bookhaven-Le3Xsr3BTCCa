import React, { useState, useId } from 'react';
import PropTypes from 'prop-types';

/**
 * Accessible tabbed interface.
 *
 * Renders a tab list with tab buttons and the active tab's content panel.
 *
 * @param {object} props
 * @param {Array<{id: string, label: string, content: React.ReactNode}>} props.tabs - Tab definitions.
 * @param {string} [props.defaultTab] - ID of the initially active tab (defaults to the first tab).
 * @returns {React.ReactElement}
 */
const Tabs = ({ tabs, defaultTab }) => {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState(
    defaultTab || (tabs.length > 0 ? tabs[0].id : '')
  );

  const activeContent = tabs.find((t) => t.id === activeTab);

  return (
    <div>
      {/* Tab list */}
      <div
        role="tablist"
        className="flex border-b border-neutral-200 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-inset ${
                isActive
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-neutral-500 hover:text-neutral-700 border-b-2 border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panel */}
      {activeContent && (
        <div
          id={`${baseId}-panel-${activeContent.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeContent.id}`}
          tabIndex={0}
          className="pt-4"
        >
          {activeContent.content}
        </div>
      )}
    </div>
  );
};

Tabs.propTypes = {
  /** Tab definitions. Each must have an id, label, and content. */
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      content: PropTypes.node.isRequired,
    })
  ).isRequired,
  /** ID of the initially active tab (defaults to the first tab). */
  defaultTab: PropTypes.string,
};

export default Tabs;
