import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';

/**
 * Debounced search bar with search icon and clear button.
 *
 * Maintains internal state and debounces calls to the external onChange
 * callback by 300 ms.
 *
 * @param {object} props
 * @param {string} props.value - Controlled external value.
 * @param {Function} props.onChange - Called with the debounced search string.
 * @param {string} [props.placeholder='Search...'] - Input placeholder text.
 * @param {Function} [props.onClear] - Called when the clear button is clicked.
 * @returns {React.ReactElement}
 */
const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
}) => {
  const [internalValue, setInternalValue] = useState(value ?? '');

  // Sync internal state when external value changes
  useEffect(() => {
    setInternalValue(value ?? '');
  }, [value]);

  // Debounced onChange
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(internalValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [internalValue, onChange]);

  const handleChange = useCallback((e) => {
    setInternalValue(e.target.value);
  }, []);

  const handleClear = useCallback(() => {
    setInternalValue('');
    if (onClear) {
      onClear();
    }
  }, [onClear]);

  return (
    <div className="relative w-full max-w-sm">
      {/* Search icon */}
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
        <Icon name="search" size={18} />
      </div>

      {/* Input */}
      <input
        type="text"
        value={internalValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full rounded-button border border-neutral-300 bg-white py-2 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-colors duration-150"
        aria-label={placeholder}
      />

      {/* Clear button */}
      {internalValue && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-700 focus:outline-none focus:text-neutral-700 transition-colors duration-150"
          aria-label="Clear search"
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
};

SearchBar.propTypes = {
  /** Controlled external value. */
  value: PropTypes.string.isRequired,
  /** Called with the debounced search string. */
  onChange: PropTypes.func.isRequired,
  /** Input placeholder text. */
  placeholder: PropTypes.string,
  /** Called when the clear button is clicked. */
  onClear: PropTypes.func,
};

export default SearchBar;
