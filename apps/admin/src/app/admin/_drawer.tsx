"use client";

import { useEffect } from "react";
import { Icon } from "@/components/klip-chrome";

export function Drawer({ title, open, onClose, children }: {
  title: string; open: boolean; onClose: () => void; children: React.ReactNode;
}) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  return (
    <>
      <div className="drawer-overlay" onClick={onClose}/>
      <aside className="drawer">
        <div className="drawer-head">
          <button className="act-btn" onClick={onClose}><Icon name="chevR" size={16}/></button>
          <h2>{title}</h2>
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  );
}
