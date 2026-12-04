import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useDismiss } from "../hooks/useDismiss";

interface MenuProps {
  label: string;
  align?: "start" | "end";
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: ReactNode;
}

const MenuCloseContext = createContext<() => void>(() => undefined);

export function Menu({ label, align = "start", trigger, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss<HTMLDivElement>(open, close);

  return (
    <div className={`fc-menu align-${align}`} ref={ref}>
      {trigger({ open, toggle: () => setOpen((value) => !value) })}
      {open ? (
        <MenuCloseContext.Provider value={close}>
          <div className="fc-menu-panel" role="menu" aria-label={label}>
            {children}
          </div>
        </MenuCloseContext.Provider>
      ) : null}
    </div>
  );
}

interface MenuItemProps {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export function MenuItem({ children, to, onClick, disabled = false }: MenuItemProps) {
  const close = useContext(MenuCloseContext);
  if (to && !disabled) {
    return (
      <Link role="menuitem" className="fc-menu-item" to={to} onClick={close}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      role="menuitem"
      className="fc-menu-item"
      disabled={disabled}
      onClick={() => {
        onClick?.();
        close();
      }}
    >
      {children}
    </button>
  );
}

export function MenuNote({ children }: { children: ReactNode }) {
  return <p className="fc-menu-note">{children}</p>;
}
