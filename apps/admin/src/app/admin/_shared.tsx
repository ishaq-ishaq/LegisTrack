"use client";

import { Icon } from "@/components/klip-chrome";

export const BILL_STAGES = ["DRAFTING","FIRST_READING","SECOND_READING","COMMITTEE_REVIEW","THIRD_READING","PASSED","ASSENTED","WITHDRAWN"];
export const BILL_CATEGORIES = ["Administration","Agriculture","Education","Environment","Finance","Governance","Health","Infrastructure","Justice","Security","Social Welfare","Other"];
export const MOTION_STATUSES = ["PENDING","PROPOSED","DEBATED","ADOPTED","REJECTED","WITHDRAWN"];
export const PUB_OPTIONS = [
  { value: "DRAFT", label: "Draft — hidden from public" },
  { value: "PUBLISHED", label: "Published — visible to public" },
  { value: "ARCHIVED", label: "Archived" }
];

export const Field = ({ label, children, span }: { label: string; children: React.ReactNode; span?: boolean }) => (
  <div className="ad-field" style={span ? { gridColumn: "1 / -1" } : {}}>
    <label>{label}</label>
    {children}
  </div>
);

export const FormGrid = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>
);

export function PubToggle({ status, onClick }: { status: string; onClick: () => void }) {
  const pub = status === "PUBLISHED";
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick(); }}
      className={`pub-toggle ${pub ? "published" : "draft"}`}
    >
      {pub ? "Published" : "Draft"}
    </button>
  );
}

export function SectionHead({ eyebrow, title, actions }: { eyebrow: string; title: string; actions?: React.ReactNode }) {
  return (
    <div className="ad-h">
      <div className="ad-h-left">
        <div className="ttl-xs">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      {actions && <div style={{ display: "flex", gap: 8 }}>{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="ad-empty">
      <Icon name={icon} size={36}/>
      <p>{message}</p>
    </div>
  );
}

export const DrawerFooter = ({ onClose, onSave, saving, label }: {
  onClose: () => void; onSave: () => void; saving: boolean; label: string;
}) => (
  <div className="drawer-foot" style={{ position: "static", padding: 0, border: 0 }}>
    <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
    <button className="btn btn-primary" style={{ flex: 2 }} onClick={onSave} disabled={saving}>
      {saving ? "Saving…" : label}
    </button>
  </div>
);
