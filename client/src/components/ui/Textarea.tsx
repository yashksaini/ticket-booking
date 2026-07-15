import React from "react";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  className = "",
  required,
  rows = 4,
  ...props
}: TextareaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-text/80">
          {label} {required && <span>*</span>}
        </label>
      )}
      <textarea
        className={`px-3.5 py-2 border  shadow-sm shadow-surface-muted resize-none ${
          error ? "border-red-500" : "border-surface-muted"
        } bg-white text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-foreground-muted rounded-md text-sm ${className}`}
        {...props}
        rows={rows}
        {...{ required }}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
