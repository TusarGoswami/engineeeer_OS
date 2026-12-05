import { forwardRef, useId } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

/**
 * Form input field with accessible label association, icons, helper text, and error states.
 */
export const Input = forwardRef(
  (
    {
      label,
      error,
      helperText,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const fallbackId = useId();
    const inputId = id || props.name || fallbackId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const describedBy =
      props['aria-describedby'] || (error ? errorId : helperText ? helperId : undefined);

    return (
      <div className="w-full flex flex-col space-y-1.5">
        {label && (
          <div className="flex items-center gap-0.5">
            <label htmlFor={inputId} className="text-[13px] font-medium text-surface-100">
              {label}
            </label>
            {props.required && (
              <span
                className="text-rose-600 dark:text-rose-400 text-[13px] font-medium"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </div>
        )}
        <div className="relative flex items-center">
          {LeftIcon && (
            <div className="pointer-events-none absolute left-3 text-surface-400">
              <LeftIcon className="w-4 h-4" aria-hidden="true" />
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={cn(
              'w-full rounded-lg bg-auth-input border border-surface-600 text-surface-100 placeholder:text-surface-500 text-sm px-3.5 py-2 transition-colors duration-150 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 disabled:opacity-55 disabled:cursor-not-allowed',
              LeftIcon && 'pl-9',
              RightIcon && 'pr-9',
              error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
              className
            )}
            {...props}
          />
          {RightIcon && (
            <div className="absolute right-3 flex items-center text-surface-400">
              {typeof RightIcon === 'function' ? <RightIcon className="w-4 h-4" /> : RightIcon}
            </div>
          )}
        </div>
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-surface-400">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
