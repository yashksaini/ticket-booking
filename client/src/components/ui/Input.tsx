import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  className = "",
  required,
  ...props
}: InputProps) {
  const generatedId = React.useId();
  const id = props.id ?? generatedId;
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label htmlFor={id} className="text-xs font-bold text-foreground">
          {label} {required && <span>*</span>}
        </label>
      )}
      <input
        className={`px-3.5 py-2 border shadow-sm shadow-surface-muted ${
          error ? "border-red-500" : "border-surface-muted"
        } bg-white text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-foreground-muted rounded-md text-sm ${className}`}
        {...props}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + "-error" : props["aria-describedby"]}
      />
      {error && <span id={id + "-error"} role="alert" className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
