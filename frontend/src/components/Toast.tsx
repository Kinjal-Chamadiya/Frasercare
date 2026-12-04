import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";

interface ToastItem {
  id: string;
  tone: "success" | "error" | "info";
  text: string;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error("ToastProvider is missing.");
  return value;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    setItems((current) => [...current, { ...toast, id: crypto.randomUUID() }]);
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    const timer = window.setTimeout(() => {
      setItems((current) => current.slice(1));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [items]);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fc-toasts" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`fc-toast fc-toast-${item.tone}`} role={item.tone === "error" ? "alert" : "status"}>
            <p>{item.text}</p>
            <button
              type="button"
              className="fc-toast-close"
              aria-label="Dismiss notification"
              onClick={() => setItems((current) => current.filter((toast) => toast.id !== item.id))}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
