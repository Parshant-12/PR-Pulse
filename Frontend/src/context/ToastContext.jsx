import { createContext, useCallback, useContext, useState } from "react";
import { Check, CircleAlert, Copy, Info, X } from "lucide-react";

const ToastContext = createContext(null);
const ICONS = { success: Check, error: CircleAlert, info: Info, copied: Copy };
const COLORS = {
  success: "border-emerald-500/30 text-emerald-600 dark:text-emerald-300",
  error: "border-rose-500/30 text-rose-600 dark:text-rose-300",
  info: "border-indigo-500/30 text-indigo-600 dark:text-indigo-300",
  copied: "border-cyan-500/30 text-cyan-600 dark:text-cyan-300",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const notify = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((items) => [...items, { id, message, type }]);
    window.setTimeout(() => setToasts((items) => items.filter((toast) => toast.id !== id)), 3200);
  }, []);
  const dismiss = useCallback((id) => setToasts((items) => items.filter((toast) => toast.id !== id)), []);
  const value = { notify };
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-20 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || Info;
          return (
            <div key={toast.id} className={`surface flex items-center gap-3 rounded-xl px-4 py-3 shadow-xl ${COLORS[toast.type] || COLORS.info}`}>
              <Icon size={16} aria-hidden="true" />
              <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">{toast.message}</span>
              <button onClick={() => dismiss(toast.id)} aria-label="Dismiss notification" className="text-slate-400 hover:text-slate-700 dark:hover:text-white"><X size={15} /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
