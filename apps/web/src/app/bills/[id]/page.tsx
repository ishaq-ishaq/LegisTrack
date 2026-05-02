"use client";

import React from "react";
import { useParams } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, billStatusKind, clientFetch, dateLabel, sponsorName, stageLabel, type Bill } from "@/lib/api";
import { getPublicUser, publicAccountFetch, publicAuth, type PublicUser } from "@/lib/public-account";

const Timeline = ({ stages }: { stages: any[] }) => {
  const [active, setActive] = React.useState(stages[stages.length - 1]?.id || stages[0]?.id);
  React.useEffect(() => { setActive(stages[stages.length - 1]?.id || stages[0]?.id); }, [stages]);

  if (!stages.length) return (
    <div className="ad-empty" style={{ padding: "32px 0" }}>
      <Icon name="clock" size={28}/>
      <p>No stage history recorded yet.</p>
    </div>
  );

  return (
    <div className="tl">
      <div className="tl-track">
        {stages.map((s, i) => (
          <div key={s.id} className={`tl-stage ${s.state} ${active === s.id ? "active" : ""}`} onClick={() => setActive(s.id)}>
            <div className="tl-node">
              {s.state === "done" && <Icon name="check" size={14} stroke={2.5}/>}
              {s.state === "current" && <span className="pulse"/>}
              {s.state === "upcoming" && <span className="dot"/>}
            </div>
            {i < stages.length - 1 && <div className="tl-line"/>}
            <div className="tl-label">
              <div className="tl-label-n">{s.label}</div>
              <div className="tl-label-d mono">{s.date}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="tl-notes">
        {stages.map(s => (
          <div key={s.id} className={`tl-note ${active === s.id ? "on" : ""} ${s.state}`}>
            <div className="tl-note-head">
              <div>
                <div className="ttl-xs">{s.state === "done" ? "Completed" : s.state === "current" ? "In progress" : "Upcoming"}</div>
                <h3 className="serif">{s.label}</h3>
              </div>
              <div className="tl-note-date mono"><Icon name="calendar" size={14}/>{s.date}</div>
            </div>
            <p className="tl-note-body">{s.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const DocItem = ({ name, kind, size, date, href = "#" }) => (
  <a href={href} className="doc-item">
    <div className="doc-ico"><Icon name="doc" size={18}/></div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="doc-name">{name}</div>
      <div className="doc-meta mono">{kind} · {size} · {date}</div>
    </div>
    <Icon name="download" size={16}/>
  </a>
);

function fileKind(doc: NonNullable<Bill["documents"]>[number]) {
  const ext = doc.originalName?.split(".").pop();
  if (ext) return ext.toUpperCase();
  return doc.mimeType?.split("/").pop()?.toUpperCase() || "FILE";
}

function fileSize(bytes?: number) {
  if (!bytes) return "Uploaded";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const SponsorAvatar = ({ name, sub, primary = false }: { name: string; sub: string; primary?: boolean }) => {
  const initials = name.split(" ").filter(Boolean).slice(-2).map(s => s[0]).join("");
  return (
    <div className="sponsor">
      <div className={`avatar ${primary ? "primary" : ""}`}>{initials}</div>
      <div style={{ minWidth: 0 }}>
        <div className="sp-name">{name}</div>
        <div className="sp-sub">{sub}</div>
      </div>
    </div>
  );
};

function ShareButton({ title }: { title: string }) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setUrl(window.location.href);
  }, []);

  React.useEffect(() => {
    function close(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const shareText = encodeURIComponent(`${title} | Katsina LegisTrack`);

  async function nativeShare() {
    if (navigator.share && url) {
      try {
        await navigator.share({ title, text: "View this bill on Katsina LegisTrack", url });
        setOpen(false);
        return;
      } catch {}
    }
    await copyLink();
  }

  async function copyLink() {
    if (!url) return;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="share-menu" ref={menuRef}>
      <button className="btn btn-ghost" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu">
        <Icon name="link" size={16}/> Share
      </button>
      {open && (
        <div className="share-popover" role="menu">
          <h3>Share Bill</h3>
          <div className="share-icons">
            <a className="share-icon email" href={`mailto:?subject=${encodedTitle}&body=${shareText}%0A%0A${encodedUrl}`} aria-label="Share by email">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>
            </a>
            <a className="share-icon x" href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`} target="_blank" rel="noreferrer" aria-label="Share on X">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20"/><path d="M7 4h4l6 16h-4z"/></svg>
            </a>
            <a className="share-icon whatsapp" href={`https://wa.me/?text=${shareText}%20${encodedUrl}`} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1.2-3A8 8 0 1 1 9 18.5z"/><path d="M9 8c.5 3 2 5 5 6l1.5-1.5-2-1-1 1c-1.2-.5-2-1.3-2.5-2.5l1-1-1-2z"/></svg>
            </a>
            <button className="share-icon copy" type="button" onClick={nativeShare} aria-label={copied ? "Link copied" : "Copy link"}>
              <Icon name="doc" size={22}/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RelatedDocumentsModal({ documents, onClose }: { documents: NonNullable<Bill["documents"]>; onClose: () => void }) {
  const [selected, setSelected] = React.useState<NonNullable<Bill["documents"]>[number] | null>(null);

  React.useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <>
      <div className="doc-modal-overlay" onClick={onClose}/>
      <div className={`doc-modal ${selected ? "previewing" : "listing"}`} role="dialog" aria-modal="true" aria-label="Related bill documents">
        <div className="doc-modal-head">
          <div>
            <h2>View Related Documents</h2>
          </div>
          <button className="doc-modal-close" onClick={onClose} aria-label="Close related documents"><Icon name="x" size={34}/></button>
        </div>
        <div className={`doc-modal-body ${selected ? "previewing" : "listing"}`}>
          <aside className="doc-modal-list">
            {documents.map((doc) => (
              <button key={doc.id} className={selected?.id === doc.id ? "active" : ""} onClick={() => setSelected(doc)}>
                <Icon name="doc" size={18}/>
                <span>
                  <strong>{doc.title}</strong>
                  <small>{fileKind(doc)} · {fileSize(doc.size)} · {dateLabel(doc.updatedAt || doc.createdAt)}</small>
                </span>
              </button>
            ))}
          </aside>
          {selected && (
            <section className="doc-viewer">
            {selected ? (
              <>
                <div className="doc-viewer-head">
                  <strong>{selected.title}</strong>
                  <button className="act-btn" onClick={() => setSelected(null)}><Icon name="chevR" size={13}/> Back</button>
                  <a className="act-btn" href={`${API_URL}${selected.url}`} target="_blank" rel="noreferrer"><Icon name="download" size={13}/> Open</a>
                </div>
                <iframe title={selected.title} src={`${API_URL}${selected.url}#toolbar=1&navpanes=0`} />
              </>
            ) : (
              <div className="ad-empty"><Icon name="doc" size={28}/><p>No document selected.</p></div>
            )}
          </section>
          )}
        </div>
      </div>
    </>
  );
}

function SubscribeDialog({
  bill,
  onClose,
  onSubscribed
}: {
  bill: Bill;
  onClose: () => void;
  onSubscribed: (user: PublicUser) => void;
}) {
  const [mode, setMode] = React.useState<"login" | "register">("register");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const data = await publicAuth(mode === "register" ? "/auth/public/register" : "/auth/public/login", {
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        password: String(form.get("password") || "")
      });
      await publicAccountFetch(`/subscriptions/bills/${bill.id}`, { method: "POST" });
      onSubscribed(data.user);
    } catch (e: any) {
      setError(e.message || "Could not subscribe to this bill");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sub-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="sub-modal card" role="dialog" aria-modal="true" aria-labelledby="subscribe-title" onMouseDown={e => e.stopPropagation()}>
        <button className="sub-close" type="button" onClick={onClose} aria-label="Close"><Icon name="x" size={16}/></button>
        <div className="ttl-xs">Bill Updates</div>
        <h2 id="subscribe-title" className="serif">Follow this bill</h2>
        <p className="sub-copy">Create a public LegisTrack account or sign in to track progress on <b>{bill.billNo}</b>.</p>

        <div className="sub-tabs" role="tablist" aria-label="Subscription account mode">
          <button type="button" className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>Register</button>
          <button type="button" className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>Login</button>
        </div>

        <form onSubmit={submit} className="sub-form">
          {mode === "register" && (
            <label>
              <span>Name</span>
              <input name="name" minLength={2} maxLength={120} required autoComplete="name" />
            </label>
          )}
          <label>
            <span>Email address</span>
            <input name="email" type="email" maxLength={160} required autoComplete="email" />
          </label>
          <label>
            <span>Password</span>
            <input name="password" type="password" minLength={8} maxLength={128} required autoComplete={mode === "login" ? "current-password" : "new-password"} />
          </label>
          {error && <div className="sub-error">{error}</div>}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
      </div>
    </div>
  );
}

const BillDetail = () => {
  const params = useParams<{ id: string }>();
  const [bill, setBill] = React.useState<Bill | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [user, setUser] = React.useState<PublicUser | null>(null);
  const [subscribed, setSubscribed] = React.useState(false);
  const [subLoading, setSubLoading] = React.useState(false);
  const [showSubscribe, setShowSubscribe] = React.useState(false);
  const [showDocuments, setShowDocuments] = React.useState(false);

  React.useEffect(() => {
    if (!params?.id) return;
    clientFetch<Bill>(`/public/bills/${params.id}`)
      .then(setBill)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [params?.id]);

  React.useEffect(() => {
    const stored = getPublicUser();
    setUser(stored);
    if (stored && params?.id) {
      publicAccountFetch<{ subscribed: boolean }>(`/subscriptions/bills/${params.id}`)
        .then(data => setSubscribed(data.subscribed))
        .catch(() => setSubscribed(false));
    }
  }, [params?.id]);

  async function toggleSubscribe() {
    if (!bill) return;
    if (!user) {
      setShowSubscribe(true);
      return;
    }

    setSubLoading(true);
    try {
      if (subscribed) {
        await publicAccountFetch(`/subscriptions/bills/${bill.id}`, { method: "DELETE" });
        setSubscribed(false);
      } else {
        await publicAccountFetch(`/subscriptions/bills/${bill.id}`, { method: "POST" });
        setSubscribed(true);
      }
    } catch {
      setShowSubscribe(true);
    } finally {
      setSubLoading(false);
    }
  }

  if (loading) return (
    <div className="page">
      <TopStrip/><Header active="bills"/>
      <div className="ad-empty" style={{ paddingTop: 100 }}><Icon name="clock" size={36}/><p>Loading bill…</p></div>
    </div>
  );

  if (notFound || !bill) return (
    <div className="page">
      <TopStrip/><Header active="bills"/>
      <div className="ad-empty" style={{ paddingTop: 100 }}>
        <Icon name="doc" size={36}/>
        <p>Bill not found or not yet published.</p>
        <a href="/bills" className="btn btn-ghost" style={{ marginTop: 16 }}>← Back to bills</a>
      </div>
    </div>
  );

  const timelineStages = bill.stages?.length
    ? bill.stages.map((stage, index) => ({
        id: stage.id,
        label: stageLabel(stage.stage),
        date: dateLabel(stage.actionAt),
        note: stage.note || `${stageLabel(stage.stage)} recorded for this bill.`,
        state: index === (bill.stages?.length || 1) - 1 ? "current" : "done"
      }))
    : [];

  const documents = bill.documents || [];

  return (
    <div className="page">
      <TopStrip/>
      <Header active="bills"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/>
            <a href="/bills">Bills</a> <Icon name="chevR" size={12}/>
            <span>{bill.billNo}</span>
          </nav>

          <div className="bd-head">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
                <span className="bill-num mono" style={{ fontSize: 11.5 }}>{bill.billNo}</span>
                <Status kind={billStatusKind(bill.stage).toLowerCase()}>{billStatusKind(bill.stage)}</Status>
                {bill.category && <span className="chip">{bill.category}</span>}
              </div>
              <h1 className="serif bd-title">{bill.title}</h1>
              {bill.summary && <p className="bd-summary">{bill.summary}</p>}
              <div className="bd-meta">
                {bill.introducedAt && (
                  <div>
                    <span className="ttl-xs">Introduced</span>
                    <div className="mono" style={{ fontSize: 14 }}>{dateLabel(bill.introducedAt)}</div>
                  </div>
                )}
                <div>
                  <span className="ttl-xs">Current stage</span>
                  <div className="mono" style={{ fontSize: 14 }}>{stageLabel(bill.stage)}</div>
                </div>
              </div>
            </div>
            <div className="bd-actions">
              <button className="btn btn-primary" onClick={() => setShowDocuments(true)} disabled={!documents.length}>
                <Icon name="doc" size={16}/> View Related Documents
              </button>
              <button className="btn btn-ghost" onClick={toggleSubscribe} disabled={subLoading}>
                <Icon name="bell" size={16}/> {subLoading ? "Saving..." : subscribed ? "Following" : "Subscribe"}
              </button>
              {user && <a className="btn btn-ghost" href="/account"><Icon name="user" size={16}/> My bills</a>}
              <ShareButton title={bill.title}/>
            </div>
          </div>
        </div>
      </div>

      <main className="bd-main">
        {bill.summary && (
          <section className="card" style={{ padding: 24, marginBottom: 24, borderLeft: "4px solid var(--gold-500)" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "start" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#FBF3D9", color: "var(--gold-600)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Icon name="user" size={18}/>
              </div>
              <div style={{ flex: 1 }}>
                <div className="ttl-xs" style={{ color: "var(--gold-600)" }}>What this bill means</div>
                <h2 className="serif" style={{ fontSize: 20, color: "var(--green-900)", margin: "6px 0 10px", fontWeight: 500 }}>In plain language</h2>
                <p style={{ color: "var(--ink-700)", lineHeight: 1.65, margin: 0, fontSize: 15 }}>{bill.summary}</p>
              </div>
            </div>
          </section>
        )}

        <section className="card bd-timeline-card">
          <div className="card-head">
            <div>
              <div className="ttl-xs">Legislative Journey</div>
              <h2 className="serif">Stage-by-stage progress</h2>
            </div>
            <div style={{ fontSize: 13, color: "var(--ink-500)"}}>
              <span style={{display:"inline-flex", alignItems:"center", gap:6}}><span style={{width:8,height:8,borderRadius:999,background:"var(--green-700)"}}/> Completed</span>
              <span style={{margin:"0 14px", display:"inline-flex", alignItems:"center", gap:6}}><span style={{width:8,height:8,borderRadius:999,background:"var(--gold-500)"}}/> In progress</span>
            </div>
          </div>
          <div style={{ padding: "8px 20px 28px" }}>
            <Timeline stages={timelineStages}/>
          </div>
        </section>

        <div className="bd-grid">
          <div>
            {documents.length > 0 && (
              <section className="card bd-section">
                <div className="bd-section-head">
                  <h2 className="serif">Documents</h2>
                  <span style={{ fontSize: 12.5, color: "var(--ink-500)" }}>{documents.length} file{documents.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="bd-docs">
                  {documents.map((doc) => (
                    <DocItem
                      key={doc.id}
                      name={doc.title}
                      kind={fileKind(doc)}
                      size={fileSize(doc.size)}
                      date={dateLabel(doc.updatedAt || doc.createdAt)}
                      href={`${API_URL}${doc.url}`}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside>
            {bill.sponsor && (
              <section className="card bd-section">
                <div className="bd-section-head"><h2 className="serif">Sponsorship</h2></div>
                <div className="bd-sponsors">
                  <div>
                    <div className="ttl-xs" style={{ marginBottom: 10 }}>Primary sponsor</div>
                    <SponsorAvatar name={sponsorName(bill.sponsor)} sub={bill.sponsor?.constituency || "Constituency not recorded"} primary/>
                  </div>
                </div>
              </section>
            )}
          </aside>
        </div>
      </main>

      <Footer/>
      {showSubscribe && bill && (
        <SubscribeDialog
          bill={bill}
          onClose={() => setShowSubscribe(false)}
          onSubscribed={(nextUser) => {
            setUser(nextUser);
            setSubscribed(true);
            setShowSubscribe(false);
          }}
        />
      )}
      {showDocuments && <RelatedDocumentsModal documents={documents} onClose={() => setShowDocuments(false)}/>}
    </div>
  );
};

export default BillDetail;
