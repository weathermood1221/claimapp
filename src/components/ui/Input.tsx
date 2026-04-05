"use client";

import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  prefix?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, prefix, error, className = "", ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-warm-700">
          {label}
        </label>
        <div className="relative">
          {prefix && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-warm-700 font-medium">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            className={`
              w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-warm-900
              placeholder:text-warm-700/40
              focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400
              transition-colors duration-200
              ${prefix ? "pl-10" : ""}
              ${error ? "border-red-300 focus:ring-red-400" : "border-pink-200"}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
