"use client";

import React, { useCallback, useState } from "react";

type ToastMsg = { id: number; text: string; ok: boolean };
const ToastCtx = React.createContext<(text: string, ok?: boolean) => void>(() => {});

export const useToast = () => React.useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const push = useCallback((text: string, ok = true) => {
    const id = Date.now();
    setToasts(p => [...p, { id, text, ok }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-stack">
        {toasts.map(t => <div key={t.id} className={`toast ${t.ok ? "ok" : "err"}`}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
