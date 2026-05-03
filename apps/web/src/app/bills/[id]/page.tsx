"use client";

import React from "react";
import { useParams } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import {
  API_URL, billStatusKind, clientFetch, dateLabel, shortDateLabel,
  sponsorName, type Bill
} from "@/lib/api";
import { getPublicUser, publicAccountFetch, publicAuth, type PublicUser } from "@/lib/public-account";
import { useI18n } from "@/lib/i18n";

/* ── Katsina STHA reading stages in order ── */
const STAGE_FLOW = [
  "FIRST_READING",
  "SECOND_READING",
  "COMMITTEE_REVIEW",
  "THIRD_READING",
  "PASSED",
  "ASSENTED",
] as const;

type StageKey = typeof STAGE_FLOW[number];

const TERMINAL_STAGES = ["WITHDRAWN", "REJECTED"];

/* ── Confetti burst for Assented stage ── */
const ConfettiBurst = () => (
  <div className="bdv-confetti" aria-hidden="true">
    <span className="cc c1"/><span className="cc c2"/><span className="cc c3"/><span className="cc c4"/>
    <span className="cc c5"/><span className="cc c6"/><span className="cc c7"/><span className="cc c8"/>
    <span className="cc c9"/><span className="cc c10"/><span className="cc c11"/><span className="cc c12"/>
    <span className="cc c13"/><span className="cc c14"/>
  </div>
);

/* ── Stage progress (horizontal stepper in the dark strip) ── */
const StageProgress = ({ bill }: { bill: Bill }) => {
  const { t } = useI18n();
  const currentIdx = STAGE_FLOW.findIndex(s => s === bill.stage);
  const isTerminal  = TERMINAL_STAGES.includes(bill.stage);
  const stageMap    = new Map((bill.stages || []).map(s => [s.stage, s.actionAt]));

  function tStage(key: string) {
    const stageKey = `stage.${key}` as Parameters<typeof t>[0];
    return t(stageKey);
  }

  return (
    <div className="bdv-stage-inner">
      <div className="bdv-stages">
        {STAGE_FLOW.map((stageKey, i) => {
          let cls: string;
          if (isTerminal) {
            cls = i < currentIdx ? "s-done" : "s-upcoming";
          } else if (i < currentIdx) {
            cls = "s-done";
          } else if (i === currentIdx) {
            cls = stageKey === "ASSENTED" ? "s-assented" : "s-current";
          } else {
            cls = "s-upcoming";
          }
          const date = stageMap.get(stageKey);
          return (
            <div key={stageKey} className={`bdv-stage ${cls}`}>
              {i < STAGE_FLOW.length - 1 && <div className="bdv-stage-connector" />}
              <div className="bdv-stage-node">
                {cls === "s-done"     && <Icon name="check"  size={13} stroke={2.5} />}
                {cls === "s-current"  && <Icon name="loader" size={13} stroke={2.5} />}
                {cls === "s-assented" && <Icon name="check"  size={13} stroke={2.5} />}
              </div>
              {cls === "s-assented" && <ConfettiBurst />}
              <div className="bdv-stage-label">{tStage(stageKey)}</div>
              {date && <div className="bdv-stage-date mono">{shortDateLabel(date)}</div>}
            </div>
          );
        })}
        {isTerminal && (
          <div className="bdv-stage s-terminal">
            <div className="bdv-stage-node">
              <Icon name="x" size={13} stroke={2.5} />
            </div>
            <div className="bdv-stage-label">{tStage(bill.stage)}</div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Vertical timeline for stage history in body ── */
const VTimeline = ({ stages }: { stages: NonNullable<Bill["stages"]> }) => {
  const { t } = useI18n();

  function tStage(key: string) {
    const stageKey = `stage.${key}` as Parameters<typeof t>[0];
    return t(stageKey);
  }

  if (!stages.length) return (
    <div className="ad-empty" style={{ padding: "32px 0" }}>
      <Icon name="clock" size={28} />
      <p>{t("bill.noStageHistory")}</p>
    </div>
  );

  return (
    <div className="vtl">
      {stages.map((s, i) => {
        const isLast = i === stages.length - 1;
        const cls    = isLast ? "v-current" : "v-done";
        return (
          <div key={s.id} className={`vtl-row ${cls}`}>
            <div className="vtl-left">
              <div className="vtl-node">
                {cls === "v-done"    && <Icon name="check" size={13} stroke={2.5} />}
                {cls === "v-current" && <span className="pulse" />}
              </div>
              {!isLast && <div className="vtl-vline" />}
            </div>
            <div className="vtl-content">
              <div className="vtl-stage-name">{tStage(s.stage)}</div>
              <div className="vtl-date mono">{dateLabel(s.actionAt)}</div>
              {s.note && <div className="vtl-note">{s.note}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Document list item ── */
const DocItem = ({ name, kind, size, date, href = "#" }: {
  name: string; kind: string; size: string; date?: string; href?: string;
}) => (
  <a href={href} className="doc-item" target="_blank" rel="noreferrer">
    <div className="doc-ico"><Icon name="doc" size={18} /></div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="doc-name">{name}</div>
      <div className="doc-meta mono">{kind} · {size}{date ? ` · ${date}` : ""}</div>
    </div>
    <Icon name="download" size={16} />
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

/* ── Share button (inline or full-width variant) ── */
function ShareButton({ title, compact }: { title: string; compact?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen]     = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [url, setUrl]       = React.useState("");
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => { setUrl(window.location.href); }, []);

  React.useEffect(() => {
    function close(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const encodedUrl   = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const shareText    = encodeURIComponent(`${title} | Katsina LegisTrack`);

  async function nativeShare() {
    if (navigator.share && url) {
      try { await navigator.share({ title, text: "View this bill on Katsina LegisTrack", url }); setOpen(false); return; }
      catch {}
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
    <div className={`share-menu${compact ? " share-menu--compact" : ""}`} ref={menuRef}>
      <button className="btn btn-ghost" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-haspopup="menu">
        <Icon name="link" size={16} /> {t("bill.share")}
      </button>
      {open && (
        <div className="share-popover" role="menu">
          <h3>{t("bill.share.shareTitle")}</h3>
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
            <button className="share-icon copy" type="button" onClick={nativeShare} aria-label={copied ? t("bill.share.linkCopied") : t("bill.share.copyLink")}>
              <Icon name="doc" size={22} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Documents modal ── */
function RelatedDocumentsModal({ documents, onClose }: {
  documents: NonNullable<Bill["documents"]>;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [selected, setSelected] = React.useState<NonNullable<Bill["documents"]>[number] | null>(null);

  React.useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <>
      <div className="doc-modal-overlay" onClick={onClose} />
      <div className={`doc-modal ${selected ? "previewing" : "listing"}`} role="dialog" aria-modal="true" aria-label={t("bill.docs.relatedDocuments")}>
        <div className="doc-modal-head">
          <div><h2>{t("bill.docs.relatedDocuments")}</h2></div>
          <button className="doc-modal-close" onClick={onClose} aria-label="Close"><Icon name="x" size={34} /></button>
        </div>
        <div className={`doc-modal-body ${selected ? "previewing" : "listing"}`}>
          <aside className="doc-modal-list">
            {documents.length === 0 ? (
              <div className="ad-empty" style={{ padding: "48px 24px" }}>
                <Icon name="doc" size={32} />
                <p>{t("bill.docs.noDownloads")}</p>
              </div>
            ) : documents.map((doc) => (
              <button key={doc.id} className={selected?.id === doc.id ? "active" : ""} onClick={() => setSelected(doc)}>
                <Icon name="doc" size={18} />
                <span>
                  <strong>{doc.title}</strong>
                  <small>{fileKind(doc)} · {fileSize(doc.size)} · {dateLabel(doc.updatedAt || doc.createdAt)}</small>
                </span>
              </button>
            ))}
          </aside>
          {selected && (
            <section className="doc-viewer">
              <div className="doc-viewer-head">
                <strong>{selected.title}</strong>
                <button className="act-btn" onClick={() => setSelected(null)}><Icon name="chevR" size={13} /> {t("bill.docs.back")}</button>
                <a className="act-btn" href={`${API_URL}${selected.url}`} target="_blank" rel="noreferrer"><Icon name="download" size={13} /> {t("bill.docs.open")}</a>
              </div>
              <iframe title={selected.title} src={`${API_URL}${selected.url}#toolbar=1&navpanes=0`} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Subscribe dialog ── */
function SubscribeDialog({ bill, onClose, onSubscribed }: {
  bill: Bill;
  onClose: () => void;
  onSubscribed: (user: PublicUser) => void;
}) {
  const { t } = useI18n();
  const [mode, setMode]       = React.useState<"login" | "register">("register");
  const [loading, setLoading] = React.useState(false);
  const [error, setError]     = React.useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const data = await publicAuth(mode === "register" ? "/auth/public/register" : "/auth/public/login", {
        name:     String(form.get("name")     || ""),
        email:    String(form.get("email")    || ""),
        password: String(form.get("password") || ""),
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
        <button className="sub-close" type="button" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button>
        <div className="ttl-xs">{t("bill.subscribe.billUpdates")}</div>
        <h2 id="subscribe-title" className="serif">{t("bill.subscribe.followThisBill")}</h2>
        <p className="sub-copy">{t("bill.subscribe.copyStart")}<b>{bill.billNo}</b>.</p>
        <div className="sub-tabs" role="tablist" aria-label="Subscription account mode">
          <button type="button" className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>{t("bill.subscribe.register")}</button>
          <button type="button" className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>{t("bill.subscribe.login")}</button>
        </div>
        <form onSubmit={submit} className="sub-form">
          {mode === "register" && (
            <label><span>{t("bill.subscribe.name")}</span><input name="name" minLength={2} maxLength={120} required autoComplete="name" /></label>
          )}
          <label><span>{t("bill.subscribe.email")}</span><input name="email" type="email" maxLength={160} required autoComplete="email" /></label>
          <label><span>{t("bill.subscribe.password")}</span><input name="password" type="password" minLength={8} maxLength={128} required autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {error && <div className="sub-error">{error}</div>}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? t("bill.subscribe.subscribing") : t("bill.subscribe.subscribe")}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Questions or Enquiries sidebar card ── */
function EnquiryCard({ userEmail, billNo, billTitle }: { userEmail?: string; billNo: string; billTitle: string }) {
  const { t } = useI18n();
  const [email,   setEmail]   = React.useState(userEmail || "");
  const [message, setMessage] = React.useState("");
  const [sent,    setSent]    = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    const subject = encodeURIComponent(`Enquiry about ${billNo}: ${billTitle}`);
    const body    = encodeURIComponent(`From: ${email}\n\n${message}`);
    window.location.href = `mailto:info@ktsha.gov.ng?subject=${subject}&body=${body}`;
    setSent(true);
  }

  if (sent) return (
    <section className="card" style={{ padding: "20px 22px", textAlign: "center" }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%", background: "var(--ok-bg)",
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 12px", color: "var(--ok)",
      }}>
        <Icon name="check" size={20} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-900)", marginBottom: 4 }}>
        {t("bill.enquiries.sent")}
      </div>
      <button className="btn btn-ghost" style={{ fontSize: 12, marginTop: 10 }} onClick={() => { setSent(false); setMessage(""); }}>
        {t("contact.sendAnother")}
      </button>
    </section>
  );

  return (
    <section className="card" style={{ padding: "20px 22px" }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: "var(--ink-900)", margin: "0 0 14px" }}>
        {t("bill.enquiries.title")}
      </h3>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder={t("bill.enquiries.emailPlaceholder")}
          style={{
            padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 8,
            fontSize: 14, fontFamily: "inherit", background: "var(--card)",
            color: "var(--ink-900)", outline: "none", width: "100%", boxSizing: "border-box",
          }}
        />
        <textarea
          required
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder={t("bill.enquiries.messagePlaceholder")}
          rows={5}
          style={{
            padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 8,
            fontSize: 14, fontFamily: "inherit", background: "var(--card)",
            color: "var(--ink-900)", outline: "none", width: "100%",
            boxSizing: "border-box", resize: "vertical",
          }}
        />
        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
          {t("bill.enquiries.send")}
        </button>
      </form>
    </section>
  );
}

/* ══════════════════════════════════════════════
   Main BillDetail page
══════════════════════════════════════════════ */
const BillDetail = () => {
  const { t } = useI18n();
  const params = useParams<{ id: string }>();

  const [bill,          setBill]          = React.useState<Bill | null>(null);
  const [loading,       setLoading]       = React.useState(true);
  const [notFound,      setNotFound]      = React.useState(false);
  const [user,          setUser]          = React.useState<PublicUser | null>(null);
  const [subscribed,    setSubscribed]    = React.useState(false);
  const [subLoading,    setSubLoading]    = React.useState(false);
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
    if (!user) { setShowSubscribe(true); return; }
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

  /* ── Loading state ── */
  if (loading) return (
    <div className="page">
      <TopStrip /><Header active="bills" />
      <div className="ad-empty" style={{ paddingTop: 100 }}>
        <Icon name="clock" size={36} /><p>{t("bill.loading")}</p>
      </div>
    </div>
  );

  /* ── Not found ── */
  if (notFound || !bill) return (
    <div className="page">
      <TopStrip /><Header active="bills" />
      <div className="ad-empty" style={{ paddingTop: 100 }}>
        <Icon name="doc" size={36} />
        <p>{t("bill.notFound")}</p>
        <a href="/bills" className="btn btn-ghost" style={{ marginTop: 16 }}>{t("bill.backToBills")}</a>
      </div>
    </div>
  );

  const documents   = bill.documents || [];
  const stages      = bill.stages    || [];
  const statusKind  = billStatusKind(bill.stage).toLowerCase();
  const statusLabel = billStatusKind(bill.stage);

  /* ── Sponsor initials for avatar ── */
  const sponsorInitials = sponsorName(bill.sponsor)
    .split(" ").filter(Boolean).slice(-2).map(s => s[0]).join("");

  return (
    <div className="page">
      <TopStrip />
      <Header active="bills" />

      {/* ── HERO ── */}
      <div className="bdv-hero">
        <div className="bdv-hero-inner">
          <nav className="breadcrumb-light" aria-label="Breadcrumb">
            <a href="/">{t("nav.home")}</a>
            <Icon name="chevR" size={12} />
            <a href="/bills">{t("nav.bills")}</a>
            <Icon name="chevR" size={12} />
            <span>{bill.billNo}</span>
          </nav>

          <div className="bdv-hero-badges">
            <span className="bdv-bill-chip mono">{bill.billNo}</span>
            <Status kind={statusKind}>{statusLabel}</Status>
            {bill.category && <span className="chip">{bill.category}</span>}
          </div>

          <h1 className="serif bdv-hero-title">{bill.title}</h1>
          {bill.summary && <p className="bdv-hero-lead">{bill.summary}</p>}

          <div className="bdv-hero-actions">
            <button
              className="btn btn-primary"
              onClick={() => setShowDocuments(true)}
            >
              <Icon name="doc" size={16} /> {t("bill.viewDocuments")}
              {documents.length > 0 && <span className="bdv-doc-count">{documents.length}</span>}
            </button>
            <button className="btn btn-ghost" onClick={toggleSubscribe} disabled={subLoading}>
              <Icon name="bell" size={16} />
              {subLoading ? t("bill.saving") : subscribed ? t("bill.following") : t("bill.follow")}
            </button>
            <ShareButton title={bill.title} compact />
            {user && (
              <a className="btn btn-ghost" href="/account">
                <Icon name="user" size={16} /> {t("bill.myBills")}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ── READING STAGES STRIP ── */}
      <div className="bdv-stage-strip">
        <StageProgress bill={bill} />
      </div>

      {/* ── KEY FACTS BAR ── */}
      <div className="bdv-facts">
        <div className="bdv-facts-inner">
          {bill.introducedAt && (
            <div className="bdv-fact">
              <div className="bdv-fact-lbl">{t("bill.introduced")}</div>
              <div className="bdv-fact-val mono">{dateLabel(bill.introducedAt)}</div>
            </div>
          )}
          <div className="bdv-fact">
            <div className="bdv-fact-lbl">{t("bill.currentStage")}</div>
            <div className="bdv-fact-val">{t(`stage.${bill.stage}` as Parameters<typeof t>[0])}</div>
          </div>
          {bill.sponsor && (
            <div className="bdv-fact">
              <div className="bdv-fact-lbl">{t("bill.sponsoredBy")}</div>
              <div className="bdv-fact-val">{sponsorName(bill.sponsor)}</div>
              {bill.sponsor.constituency && (
                <div className="bdv-fact-sub">{bill.sponsor.constituency}</div>
              )}
            </div>
          )}
          <div className="bdv-fact">
            <div className="bdv-fact-lbl">{t("bill.lastUpdated")}</div>
            <div className="bdv-fact-val mono">{dateLabel(bill.lastActionAt || bill.updatedAt)}</div>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="bdv-body">
        {/* Main content column */}
        <div className="bdv-main">

          {/* Plain language summary */}
          {bill.summary && (
            <section className="card bdv-plain-card">
              <div className="bdv-plain-row">
                <div className="bdv-plain-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="bdv-plain-lbl">{t("bill.whatThisMeans")}</div>
                  <h2 className="serif bdv-plain-title">{t("bill.inPlainLanguage")}</h2>
                  <p className="bdv-plain-text">{bill.summary}</p>
                </div>
              </div>
            </section>
          )}

          {/* Vertical stage history */}
          <section className="card">
            <div className="bd-section-head">
              <div>
                <div className="ttl-xs">{t("bill.legislativeJourney")}</div>
                <h2 className="serif" style={{ fontSize: 18, margin: "4px 0 0", color: "var(--green-900)", fontWeight: 500 }}>
                  {t("bill.stageHistory")}
                </h2>
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-500)" }}>
                {stages.length} {t(stages.length !== 1 ? "bill.stagePlural" : "bill.stageSingular")}
              </div>
            </div>
            <VTimeline stages={stages} />
          </section>

          {/* Documents */}
          {documents.length > 0 && (
            <section className="card bd-section">
              <div className="bd-section-head">
                <h2 className="serif">{t("bill.documents")}</h2>
                <span style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
                  {documents.length} {t(documents.length !== 1 ? "bill.filePlural" : "bill.fileSingular")}
                </span>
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

        {/* Aside / sidebar */}
        <aside className="bdv-aside">

          {/* Sponsor card */}
          {bill.sponsor && (
            <section className="card">
              <div className="bd-section-head" style={{ paddingBottom: 0 }}>
                <div className="ttl-xs">{t("bill.primarySponsor")}</div>
              </div>
              <div className="bdv-sponsor-card">
                <div className="bdv-sponsor-row">
                  <div className="bdv-sponsor-avatar">
                    {bill.sponsor.photoUrl
                      ? <img src={bill.sponsor.photoUrl.startsWith("/") ? `${API_URL}${bill.sponsor.photoUrl}` : bill.sponsor.photoUrl} alt={sponsorName(bill.sponsor)} />
                      : sponsorInitials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="bdv-sponsor-name">{sponsorName(bill.sponsor)}</div>
                    {bill.sponsor.title && (
                      <div className="bdv-sponsor-meta">{bill.sponsor.title}</div>
                    )}
                    {bill.sponsor.constituency && (
                      <div className="bdv-sponsor-meta">{bill.sponsor.constituency}</div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Enquiries */}
          <EnquiryCard
            billNo={bill.billNo}
            billTitle={bill.title}
            userEmail={user?.email}
          />
        </aside>
      </div>

      <Footer />

      {/* Modals */}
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
      {showDocuments && (
        <RelatedDocumentsModal documents={documents} onClose={() => setShowDocuments(false)} />
      )}
    </div>
  );
};

export default BillDetail;
