export const Icon = ({ name, size = 18, stroke = 1.75 }) => {
  const common: any = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
    bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/><path d="M10 21a2 2 0 0 0 4 0"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    download: <><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/></>,
    doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>,
    check: <><path d="m5 12 5 5L20 7"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    gavel: <><path d="m14 3 7 7-3 3-7-7Z"/><path d="m9 9 6 6-4 4-6-6Z"/><path d="M3 21h10"/></>,
    users: <><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3 3-5 7-5s7 2 7 5"/><path d="M17 14c2.5 0 5 1.5 5 4"/></>,
    pie: <><path d="M12 3v9h9"/><path d="M21 12a9 9 0 1 1-9-9"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    pin: <><path d="M12 2v4M4 22l6-6m2-12 6 6-8 4-4-4Z"/></>,
    building: <><path d="M3 21h18M6 21V7l6-4 6 4v14M9 21v-4h6v4M9 9h1m4 0h1M9 13h1m4 0h1"/></>,
    pencil: <><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></>,
    eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
    x: <><path d="M18 6 6 18M6 6l12 12"/></>,
    home: <><path d="M3 11 12 3l9 8"/><path d="M5 10v11h14V10"/><path d="M9 21v-6h6v6"/></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    more: <><path d="M5 12h.01M12 12h.01M19 12h.01"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
};

export const TopStrip = () => (
  <div className="topbar-strip">
    <div className="inner">
      <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
        <span style={{ opacity: .8 }}>LegisTrack Admin</span>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <span style={{ opacity: .8 }}>Staff Access</span>
      </div>
    </div>
  </div>
);

export const Status = ({ kind, children }) => {
  const map = {
    passed: "b-passed", pending: "b-pending", committee: "b-committee",
    draft: "b-draft", rejected: "b-rejected", assented: "b-assented",
    adopted: "b-passed", proposed: "b-draft", debated: "b-committee",
  };
  return <span className={`badge ${map[kind] || "b-draft"}`}>{children}</span>;
};
