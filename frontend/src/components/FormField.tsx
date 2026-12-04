import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  demoOnly?: boolean;
  hint?: string;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  required = false,
  demoOnly = false,
  hint,
  error,
  aside,
  children,
  className = "",
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`fc-field ${className}`.trim()}>
      <div className="fc-field-label-row">
        <label htmlFor={id}>
          {label}
          {required ? (
            <span className="fc-req" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
          {required ? <span className="fc-sr"> required</span> : null}
        </label>
        {aside}
        {demoOnly ? <span className="fc-demo-tag">Demo only</span> : null}
      </div>
      <div data-describedby={describedBy}>{children}</div>
      {hint ? (
        <p id={hintId} className="fc-field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="fc-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
