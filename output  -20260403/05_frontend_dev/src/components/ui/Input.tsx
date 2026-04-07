'use client';

import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hasError, className = '', id, ...props }, ref) => {
    const isError = hasError || !!error;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          aria-invalid={isError}
          aria-describedby={error && id ? `${id}-error` : undefined}
          className={`w-full h-11 px-3 border rounded-md text-sm bg-white placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
            disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:opacity-60
            ${isError ? 'border-red-500 bg-red-50 focus:ring-red-500' : 'border-gray-200'}
            ${className}`}
          {...props}
        />
        {error && (
          <p
            id={id ? `${id}-error` : undefined}
            role="alert"
            aria-live="polite"
            className="flex items-center gap-1 mt-1 text-xs text-red-600"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
