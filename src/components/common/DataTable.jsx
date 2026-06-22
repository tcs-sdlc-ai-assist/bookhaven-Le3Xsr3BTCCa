import React from 'react';
import PropTypes from 'prop-types';
import EmptyState from './EmptyState';

/**
 * Responsive data table with column rendering, row click, and empty state.
 *
 * @param {object} props
 * @param {Array<{key: string, label: string, render?: Function}>} props.columns - Column definitions.
 * @param {Array<object>} props.data - Row data objects.
 * @param {Function} [props.onRowClick] - Optional row click handler, receives the row object.
 * @param {string} [props.emptyMessage='No data found'] - Message shown when data is empty.
 * @param {string} [props.emptyIcon='clipboard'] - Icon name for the empty state.
 * @returns {React.ReactElement}
 */
const DataTable = ({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No data found',
  emptyIcon = 'clipboard',
}) => {
  if (!data || data.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-card border border-neutral-200">
      <table className="min-w-full divide-y divide-neutral-200">
        <thead className="bg-neutral-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-neutral-200">
          {data.map((row, rowIndex) => (
            <tr
              key={row.id ?? rowIndex}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`border-b border-neutral-100 transition-colors duration-150 hover:bg-neutral-50 ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((col) => {
                const value = row[col.key];
                return (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-sm text-neutral-700 whitespace-nowrap"
                  >
                    {col.render ? col.render(value, row) : value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

DataTable.propTypes = {
  /** Column definitions. Each must have a key and label; render is optional. */
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      render: PropTypes.func,
    })
  ).isRequired,
  /** Row data objects. */
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  /** Optional row click handler, receives the row object. */
  onRowClick: PropTypes.func,
  /** Message shown when data is empty. */
  emptyMessage: PropTypes.string,
  /** Icon name for the empty state. */
  emptyIcon: PropTypes.string,
};

export default DataTable;
