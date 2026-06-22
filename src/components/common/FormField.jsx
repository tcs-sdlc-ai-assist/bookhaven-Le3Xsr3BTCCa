import React from 'react';
import PropTypes from 'prop-types';

/**
 * Base input classes shared across input types.
 */
const BASE_INPUT_CLASSES =
  'block w-full rounded-button border px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1';

/**
 * Returns border + ring classes based on error state.
 *
 * @param {string|undefined} error
 * @returns {string}
 */
const getStateClasses = (error) =>
  error
    ? 'border-error focus:ring-error focus:border-error'
    : 'border-neutral-300 focus:ring-primary-300 focus:border-primary-500';

/**
 * Shared FormField primitive that renders label, input/select/textarea, and
 * inline error messaging with full accessibility attributes.
 *
 * @param {object} props
 * @param {string} props.label - Field label text.
 * @param {string} props.name - Input name / id.
 * @param {string} [props.type='text'] - Input type (text, email, password, number, date, select, textarea).
 * @param {string} [props.error] - Error message string.
 * @param {boolean} [props.required] - Mark field as required.
 * @param {React.ReactNode} [props.children] - Custom input to render instead of the default.
 * @param {string} [props.placeholder] - Placeholder text.
 * @param {*} [props.value] - Controlled value.
 * @param {Function} [props.onChange] - Change handler.
 * @param {Array<{value: string, label: string}>} [props.options] - Options for select type.
 * @returns {React.ReactElement}
 */
const FormField = ({
  label,
  name,
  type = 'text',
  error,
  required = false,
  children,
  placeholder,
  value,
  onChange,
  options = [],
}) => {
  const inputId = name;
  const errorId = `${name}-error`;
  const inputClasses = `${BASE_INPUT_CLASSES} ${getStateClasses(error)}`;

  /**
   * Renders the appropriate input element based on type,
   * or the custom children if provided.
   */
  const renderInput = () => {
    if (children) {
      return children;
    }

    const sharedProps = {
      id: inputId,
      name,
      value: value ?? '',
      onChange,
      placeholder,
      'aria-required': required || undefined,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? errorId : undefined,
    };

    if (type === 'select') {
      return (
        <select className={`${inputClasses} bg-white`} {...sharedProps}>
          <option value="">{placeholder || 'Select…'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === 'textarea') {
      return (
        <textarea
          className={`${inputClasses} min-h-[80px] resize-y`}
          rows={4}
          {...sharedProps}
        />
      );
    }

    return <input type={type} className={inputClasses} {...sharedProps} />;
  };

  return (
    <div className="mb-4">
      <label
        htmlFor={inputId}
        className="mb-1 block text-sm font-medium text-neutral-700"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-error" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {renderInput()}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1 text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
};

FormField.propTypes = {
  /** Field label text. */
  label: PropTypes.string.isRequired,
  /** Input name / id. */
  name: PropTypes.string.isRequired,
  /** Input type. */
  type: PropTypes.oneOf([
    'text',
    'email',
    'password',
    'number',
    'date',
    'tel',
    'url',
    'select',
    'textarea',
  ]),
  /** Error message string. */
  error: PropTypes.string,
  /** Mark field as required. */
  required: PropTypes.bool,
  /** Custom input to render instead of the default. */
  children: PropTypes.node,
  /** Placeholder text. */
  placeholder: PropTypes.string,
  /** Controlled value. */
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  /** Change handler. */
  onChange: PropTypes.func,
  /** Options for select type. */
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
};

export default FormField;
