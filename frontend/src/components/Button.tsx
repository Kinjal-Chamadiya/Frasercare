import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "md" | "sm" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  to?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  to,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const classes = `fc-btn fc-btn-${variant} fc-btn-${size} ${className}`.trim();
  const content = (
    <>
      {icon ? <span className="fc-btn-glyph">{icon}</span> : null}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
}
