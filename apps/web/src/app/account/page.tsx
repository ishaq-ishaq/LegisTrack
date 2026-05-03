"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, billStatusKind, clientFetch, dateLabel, shortDateLabel, sponsorName } from "@/lib/api";
import { clearPublicSession, getPublicUser, getPublicToken, publicAccountFetch, publicAuth, savePublicSession, type PublicUser } from "@/lib/public-account";
import { clearMemberSession, getMemberUser, memberAuth } from "@/lib/member-account";
import { useI18n } from "@/lib/i18n";

type View = "dashboard" | "bills" | "messages" | "hearings" | "subscriptions" | "profile" | "security";

const MSG_STATUS_LABEL = (s?: string) => (s || "NEW").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

function StatusPill({ status }: { status?: string }) {
  const s = (status || "NEW").toUpperCase();
  const map: Record<string, { bg: string; color: string }> = {
    NEW:       { bg: "var(--info-bg)",  color: "var(--info)" },
    OPEN:      { bg: "var(--warn-bg)",  color: "var(--warn)" },
    RESPONDED: { bg: "var(--ok-bg)",    color: "var(--ok)" },
    CLOSED:    { bg: "var(--muted-bg)", color: "var(--muted)" },
    PENDING:   { bg: "var(--warn-bg)",  color: "var(--warn)" },
    ACCEPTED:  { bg: "var(--ok-bg)",    color: "var(--ok)" },
    REJECTED:  { bg: "var(--err-bg)",   color: "var(--err)" },
  };
  const style = map[s] || map.NEW;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 8px", borderRadius: 999,
      background: style.bg, color: style.color,
      fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase",
      whiteSpace: "nowrap",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: style.color, display: "inline-block" }}/>
      {MSG_STATUS_LABEL(s)}
    </span>
  );
}

function AuthCard({ loading, mode, setMode, error, onSubmit }: {
  loading: boolean;
  mode: "login" | "register";
  setMode: (mode: "login" | "register") => void;
  error: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const { t } = useI18n();
  const [lgas, setLgas] = React.useState<any[]>([]);
  const [wards, setWards] = React.useState<any[]>([]);
  const [pollingUnits, setPollingUnits] = React.useState<any[]>([]);
  const [lgaId, setLgaId] = React.useState("");
  const [wardId, setWardId] = React.useState("");

  React.useEffect(() => {
    if (mode !== "register") return;
    fetch(`${API_URL}/constituency/lgas`).then(res => res.json()).then(setLgas).catch(() => {});
  }, [mode]);

  React.useEffect(() => {
    setWardId(""); setPollingUnits([]);
    if (!lgaId) { setWards([]); return; }
    fetch(`${API_URL}/constituency/lgas/${lgaId}/wards`).then(res => res.json()).then(setWards).catch(() => setWards([]));
  }, [lgaId]);

  React.useEffect(() => {
    setPollingUnits([]);
    if (!wardId) return;
    fetch(`${API_URL}/constituency/wards/${wardId}/polling-units`).then(res => res.json()).then(setPollingUnits).catch(() => setPollingUnits([]));
  }, [wardId]);

  return (
    <main className="ud-auth-page">
      <div className={`sub-auth card ${mode === "register" ? "sub-auth-wide" : ""}`}>
        <div className="sub-auth-logo">
          <img src="/ktsha.webp" alt="Katsina State House of Assembly"/>
        </div>
        <div className="ttl-xs">LegisTrack Account</div>
        <h2 className="serif">{t("account.loginOrRegister")}</h2>
        <p className="sub-copy">{t("account.signInDesc")}</p>
        <div className="sub-tabs">
          <button className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>{t("account.login")}</button>
          <button className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>{t("account.register")}</button>
        </div>
        <form className="sub-form" onSubmit={onSubmit}>
          {mode === "register" && (
            <>
              <label><span>{t("account.name")}</span><input name="name" minLength={2} maxLength={120} required autoComplete="name"/></label>
              <div className="sub-form-section">
                <div>
                  <strong>{t("account.constituencyLocation")}</strong>
                  <p>{t("account.constituencyDesc")}</p>
                </div>
                <div className="sub-location-grid">
                  <label>
                    <span>{t("account.lga")}</span>
                    <select value={lgaId} onChange={e => setLgaId(e.target.value)} required>
                      <option value="">{t("account.selectLga")}</option>
                      {lgas.map(lga => <option key={lga.id} value={lga.id}>{lga.name}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>{t("account.ward")}</span>
                    <select value={wardId} onChange={e => setWardId(e.target.value)} required disabled={!lgaId}>
                      <option value="">{t("account.selectWard")}</option>
                      {wards.map(ward => <option key={ward.id} value={ward.id}>{ward.name}</option>)}
                    </select>
                  </label>
                  <label className="sub-location-full">
                    <span>{t("account.pollingUnit")}</span>
                    <select name="pollingUnitId" required disabled={!wardId}>
                      <option value="">{t("account.selectPollingUnit")}</option>
                      {pollingUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.code} · {unit.name}</option>)}
                    </select>
                  </label>
                </div>
              </div>
            </>
          )}
          <label><span>{t("account.email")}</span><input name="email" type="email" maxLength={160} required autoComplete="email"/></label>
          <label><span>{t("account.password")}</span><input name="password" type="password" minLength={8} maxLength={128} required autoComplete={mode === "login" ? "current-password" : "new-password"}/></label>
          {error && <div className="sub-error">{error}</div>}
          <button className="btn btn-primary" disabled={loading}>{loading ? t("account.pleaseWait") : mode === "login" ? t("account.login") : t("account.register")}</button>
        </form>
      </div>
    </main>
  );
}

function StatCard({ icon, value, label, sub }: { icon: string; value: number; label: string; sub?: string }) {
  return (
    <div className="ud-stat">
      <div className="ud-stat-icon"><Icon name={icon} size={20}/></div>
      <div className="ud-stat-body">
        <div className="ud-stat-value">{value}</div>
        <div className="ud-stat-label">{label}</div>
        {sub && <div style={{ fontSize: 11, color: "var(--ink-400)", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function FollowedBill({ item, onRemove }: { item: any; onRemove: () => void }) {
  const { t } = useI18n();
  const bill = item.bill;
  const stageKey = `stage.${bill.stage}` as Parameters<typeof t>[0];
  return (
    <div className="ud-bill-row">
      <a href={`/bills/${bill.id}`} className="ud-bill-main">
        <div className="bill-num mono">{bill.billNo}</div>
        <div style={{ minWidth: 0 }}>
          <div className="bill-title">{bill.title}</div>
          <div className="bill-meta">
            <span>{sponsorName(bill.sponsor)}</span>
            <span className="divider-dot"/>
            <span>{t(stageKey)} · {shortDateLabel(bill.updatedAt)}</span>
          </div>
        </div>
      </a>
      <Status kind={billStatusKind(bill.stage).toLowerCase()}>{billStatusKind(bill.stage)}</Status>
      <button className="act-btn danger" onClick={onRemove}><Icon name="trash" size={13}/> {t("account.unfollow")}</button>
    </div>
  );
}

function BillsPanel({ items, onRemove }: { items: any[]; onRemove: (billId: string) => void }) {
  const { t } = useI18n();
  if (!items.length) {
    return (
      <div className="ud-panel">
        <div className="ud-notice-empty">
          <div className="ud-empty-icon"><Icon name="doc" size={22}/></div>
          <p>{t("account.notFollowingAny")}</p>
          <a className="btn btn-primary" href="/bills" style={{ marginTop: 8 }}>{t("account.browseBills")}</a>
        </div>
      </div>
    );
  }
  return (
    <div className="ud-panel">
      <div className="ud-panel-head">
        <h2>{t("account.trackedBills")}</h2>
        <span className="ud-panel-count">{items.length} {t("account.trackedSuffix")}</span>
      </div>
      <div className="ud-bill-list">
        {items.map(item => <FollowedBill key={item.id} item={item} onRemove={() => onRemove(item.billId)}/>)}
      </div>
    </div>
  );
}

function SubscriptionPanel({ subscriptionTypes, committees, members, onAdd, onRemove }: {
  subscriptionTypes: { bills: any[]; committees: any[]; members: any[] };
  committees: any[];
  members: any[];
  onAdd: (type: "COMMITTEE" | "MEMBER", id: string) => Promise<void>;
  onRemove: (type: "COMMITTEE" | "MEMBER", id: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const [type, setType] = React.useState<"COMMITTEE" | "MEMBER">("COMMITTEE");
  const [detailId, setDetailId] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const options = type === "COMMITTEE" ? committees : members;
  const rows = [
    ...subscriptionTypes.committees.map(item => ({
      id: item.committeeId, rowId: item.id, type: "COMMITTEE" as const,
      details: item.committee.name, billCount: item.committee.reports?.length || 0, added: item.createdAt
    })),
    ...subscriptionTypes.members.map(item => ({
      id: item.memberId, rowId: item.id, type: "MEMBER" as const,
      details: `${item.member.title ? `${item.member.title} ` : ""}${item.member.fullName} · ${item.member.constituency}`,
      billCount: item.member.sponsoredBills?.length || 0, added: item.createdAt
    }))
  ];

  React.useEffect(() => { setDetailId(""); }, [type]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detailId) return;
    setSaving(true);
    try { await onAdd(type, detailId); setDetailId(""); } finally { setSaving(false); }
  }

  return (
    <div className="ud-subscriptions">
      <section className="ud-sub-card">
        <h2>{t("account.addSubscription")}</h2>
        <form onSubmit={submit}>
          <label>
            <span>{t("account.subscriptionType")}</span>
            <select value={type} onChange={e => setType(e.target.value as "COMMITTEE" | "MEMBER")}>
              <option value="COMMITTEE">{t("nav.committees").replace(/s$/, "")}</option>
              <option value="MEMBER">{t("nav.members").replace(/s$/, "")}</option>
            </select>
          </label>
          <label>
            <span>{type === "COMMITTEE" ? t("nav.committees").replace(/s$/, "") : t("nav.members").replace(/s$/, "")}</span>
            <select value={detailId} onChange={e => setDetailId(e.target.value)}>
              <option value="">Choose one…</option>
              {options.map((opt: any) => (
                <option key={opt.id} value={opt.id}>
                  {type === "COMMITTEE" ? opt.name : `${opt.title ? `${opt.title} ` : ""}${opt.fullName} · ${opt.constituency}`}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={!detailId || saving}>{saving ? t("account.subscribing") : t("account.subscribeBtn")}</button>
        </form>
      </section>

      <section className="ud-sub-card ud-sub-list-card">
        <h2>{t("account.yourSubscriptions")}</h2>
        <p>{rows.length} {rows.length === 1 ? t("account.activeSubscriptionSingular") : t("account.activeSubscriptionPlural")}</p>
        <div className="ud-sub-table-wrap">
          <table className="ud-sub-table">
            <thead>
              <tr><th>{t("account.type")}</th><th>{t("account.details")}</th><th>{t("account.numBills")}</th><th>{t("account.added")}</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.rowId}>
                  <td><span style={{ padding: "2px 8px", borderRadius: 999, background: "var(--green-25)", color: "var(--green-700)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>{row.type}</span></td>
                  <td style={{ color: "var(--ink-700)" }}>{row.details}</td>
                  <td>{row.billCount}</td>
                  <td>{dateLabel(row.added)}</td>
                  <td>
                    <button className="ud-sub-delete" onClick={() => onRemove(row.type, row.id)} aria-label={`Remove ${row.details}`}>
                      <Icon name="trash" size={15}/>
                    </button>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={5} className="ud-sub-empty">{t("account.noSubscriptions")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="ud-sub-pager">
          <button aria-label="Previous page"><Icon name="arrow" size={18}/></button>
          <span>1</span>
          <button aria-label="Next page"><Icon name="arrow" size={18}/></button>
        </div>
      </section>
    </div>
  );
}

function MessagesPanel({ user, messages, onRefresh }: { user: PublicUser; messages: any[]; onRefresh: () => Promise<void> }) {
  const { t } = useI18n();
  const [representative, setRepresentative] = React.useState<any>(null);
  const [selected, setSelected] = React.useState<any>(null);
  const [reply, setReply] = React.useState("");
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setRepresentative(null); setError("");
    if (!user.pollingUnitId) return;
    publicAccountFetch<any>(`/constituency/polling-units/${user.pollingUnitId}/representative`)
      .then(setRepresentative)
      .catch(e => setError(e.message || "Representative not found"));
  }, [user.pollingUnitId]);

  async function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const el = event.currentTarget;
    setError(""); setSaving(true);
    const form = new FormData(el);
    try {
      const created = await publicAccountFetch<any>("/messages", {
        method: "POST",
        body: JSON.stringify({ subject: String(form.get("subject") || ""), body: String(form.get("body") || ""), priority: String(form.get("priority") || "NORMAL") })
      });
      el.reset(); await onRefresh(); setSelected(created);
    } catch (e: any) { setError(e.message || "Could not submit message"); } finally { setSaving(false); }
  }

  async function openMessage(id: string) {
    const data = await publicAccountFetch<any>(`/messages/${id}`);
    setSelected(data); setReply("");
  }

  async function sendReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !reply.trim()) return;
    const data = await publicAccountFetch<any>(`/messages/${selected.id}/replies`, {
      method: "POST", body: JSON.stringify({ body: reply })
    });
    setSelected(data); setReply(""); await onRefresh();
  }

  const repName = representative?.member
    ? `${representative.member.title ? `${representative.member.title} ` : ""}${representative.member.fullName}`
    : null;

  return (
    <div className="cd-messages-layout">
      <section className="ud-sub-card cd-compose-card">
        <h2>{t("account.writeToRep")}</h2>
        {!user.pollingUnitId ? (
          <div className="sub-error" style={{ marginBottom: 16 }}>{t("account.noPollingUnit")}</div>
        ) : (
          <div className="ud-rep-card" style={{ marginBottom: 20 }}>
            <img src={representative?.member?.photoUrl || "/ktsha.webp"} alt=""/>
            <div>
              <strong>{repName || t("account.findingRep")}</strong>
              <span>{user.lga?.name} · {user.ward?.name} · {user.pollingUnit?.code}</span>
            </div>
          </div>
        )}
        <form onSubmit={submitMessage} className="cd-compose-form">
          <label>
            <span>{t("account.priority")}</span>
            <select name="priority">
              <option value="NORMAL">{t("account.normal")}</option>
              <option value="HIGH">{t("account.high")}</option>
              <option value="URGENT">{t("account.urgent")}</option>
            </select>
          </label>
          <label>
            <span>{t("account.subject")}</span>
            <input name="subject" minLength={3} maxLength={160} required placeholder={t("account.subjectPlaceholder")}/>
          </label>
          <label>
            <span>{t("account.messageLabel")}</span>
            <textarea name="body" minLength={10} maxLength={5000} required rows={5} placeholder={t("account.messagePlaceholder")}/>
          </label>
          {error && <div className="sub-error">{error}</div>}
          <button type="submit" disabled={!user.pollingUnitId || !representative || saving}>
            {saving ? t("account.sending") : t("account.sendMessage")}
          </button>
        </form>
      </section>

      <section className="ud-panel">
        <div className="ud-panel-head">
          <h2>{t("account.messageHistory")}</h2>
          <span className="ud-panel-count">{messages.length} {messages.length === 1 ? t("account.threadSingular") : t("account.threadPlural")}</span>
        </div>
        <div className="ud-message-grid">
          <div className="ud-thread-list">
            {messages.map(message => (
              <button key={message.id} className={selected?.id === message.id ? "active" : ""} onClick={() => openMessage(message.id)}>
                <strong>{message.subject}</strong>
                <span>{message.member?.title ? `${message.member.title} ` : ""}{message.member?.fullName}</span>
                <span className="ud-thread-foot">
                  <StatusPill status={message.status}/>
                  <small>{dateLabel(message.updatedAt)}</small>
                </span>
              </button>
            ))}
            {!messages.length && <div className="ud-sub-empty">{t("account.noMessages")}</div>}
          </div>
          <div className="ud-thread-detail">
            {!selected ? (
              <div className="ud-notice-empty">
                <div className="ud-empty-icon"><Icon name="bell" size={20}/></div>
                <p>{t("account.selectMessage")}</p>
              </div>
            ) : (
              <>
                <div className="ud-thread-head">
                  <div>
                    <h3>{selected.subject}</h3>
                    <p>{selected.lga?.name} · {selected.ward?.name} · {selected.pollingUnit?.code}</p>
                  </div>
                  <StatusPill status={selected.status}/>
                </div>
                <div className="ud-thread-bubble mine">
                  <strong>{t("account.you")}</strong>
                  <p>{selected.body}</p>
                  <small>{dateLabel(selected.createdAt)}</small>
                </div>
                {selected.replies?.map((item: any) => (
                  <div key={item.id} className={`ud-thread-bubble ${item.authorType === "PUBLIC_ACCOUNT" ? "mine" : ""}`}>
                    <strong>{item.publicAccount?.name || item.memberAccount?.member?.fullName || item.adminUser?.name || "Assembly"}</strong>
                    <p>{item.body}</p>
                    <small>{dateLabel(item.createdAt)}</small>
                  </div>
                ))}
                <form className="ud-reply-form" onSubmit={sendReply}>
                  <textarea value={reply} onChange={e => setReply(e.target.value)} minLength={2} maxLength={5000} placeholder={t("account.addFollowup")} rows={3}/>
                  <button disabled={!reply.trim()}>{t("account.reply")}</button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProfilePanel({ user, onUpdated }: { user: PublicUser; onUpdated: (u: PublicUser) => void }) {
  const { t } = useI18n();
  const [name, setName] = React.useState(user.name);
  const [bio, setBio] = React.useState(user.bio || "");
  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [success, setSuccess] = React.useState("");
  const [error, setError] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      const data = await publicAccountFetch<{ accessToken: string; user: PublicUser }>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), bio: bio.trim() })
      });
      savePublicSession(data);
      onUpdated(data.user);
      setSuccess(t("account.profileUpdated"));
    } catch (e: any) {
      setError(e.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true); setError(""); setSuccess("");
    try {
      const form = new FormData();
      form.append("photo", file);
      const data = await publicAccountFetch<{ accessToken: string; user: PublicUser }>("/auth/me/photo", {
        method: "POST",
        body: form
      });
      savePublicSession(data);
      onUpdated(data.user);
      setSuccess(t("account.profileUpdated"));
    } catch (e: any) {
      setError(e.message || "Could not upload photo");
    } finally {
      setUploadingPhoto(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const photoSrc = user.photoUrl
    ? `${API_URL.replace(/\/api$/, "")}${user.photoUrl}`
    : null;

  const initial = (user.name.charAt(0) || "?").toUpperCase();

  return (
    <section className="ud-panel">
      <div className="ud-panel-head">
        <h2>{t("account.myProfile")}</h2>
        <span className="ud-panel-count">{user.lga?.name ? `${user.lga.name} LGA` : t("account.constituent")}</span>
      </div>
      <div className="cp-layout">
        <div className="cp-photo-col">
          <div className="cp-avatar">
            {photoSrc
              ? <img src={photoSrc} alt={user.name}/>
              : <span className="cp-avatar-initial">{initial}</span>
            }
          </div>
          <button
            type="button"
            className="cp-photo-btn"
            onClick={() => fileRef.current?.click()}
            disabled={uploadingPhoto}
          >
            <Icon name="pencil" size={14}/>
            {uploadingPhoto ? t("account.uploading") : t("account.changePhoto")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            style={{ display: "none" }}
            onChange={handlePhotoChange}
          />
          <p className="cp-photo-hint">JPG, PNG, WebP · max 5 MB</p>
        </div>

        <form className="cp-form" onSubmit={saveProfile}>
          <div className="cp-field">
            <label htmlFor="cp-name">{t("account.fullName")}</label>
            <input
              id="cp-name"
              value={name}
              onChange={e => setName(e.target.value)}
              minLength={2} maxLength={120} required
              placeholder={t("account.yourFullName")}
            />
          </div>
          <div className="cp-field">
            <label htmlFor="cp-email">{t("account.email")}</label>
            <input id="cp-email" value={user.email} disabled/>
          </div>
          <div className="cp-field cp-field--location">
            <label>{t("account.constituency")}</label>
            <div className="cp-location-row">
              <span>{user.lga?.name || "—"}</span>
              <span className="cp-location-sep">·</span>
              <span>{user.ward?.name || "—"}</span>
              <span className="cp-location-sep">·</span>
              <span>{user.pollingUnit?.code || "—"}</span>
            </div>
            <p className="cp-location-note">{t("account.locationNote")}</p>
          </div>
          <div className="cp-field">
            <label htmlFor="cp-bio">{t("account.shortBio")} <span className="cp-optional">({t("account.optional")})</span></label>
            <textarea
              id="cp-bio"
              value={bio}
              onChange={e => setBio(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder={t("account.bioPlaceholder")}
            />
            <span className="cp-char-count">{bio.length} / 1000</span>
          </div>

          {error   && <div className="cp-feedback cp-feedback--error">{error}</div>}
          {success && <div className="cp-feedback cp-feedback--ok">{success}</div>}

          <div className="cp-actions">
            <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
              {saving ? t("account.saving") : t("account.saveChanges")}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function HearingSubmissionsPanel({ items }: { items: any[] }) {
  const { t } = useI18n();
  return (
    <section className="ud-panel">
      <div className="ud-panel-head">
        <h2>{t("account.myHearings")}</h2>
        <span className="ud-panel-count">{items.length} {t("account.memoranda")}</span>
      </div>
      <div className="ud-hearing-submissions" style={{ padding: "8px 0" }}>
        {items.map(item => (
          <a key={item.id} className="ud-hearing-submission" href={`/hearings/${item.hearingId}`}>
            <div>
              <strong style={{ display: "block", color: "var(--ink-900)", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{item.subject}</strong>
              <span style={{ color: "var(--ink-500)", fontSize: 12.5 }}>{item.hearing?.title} · {item.hearing?.committee?.name}</span>
              <small style={{ display: "block", color: "var(--ink-400)", fontSize: 11.5, marginTop: 4 }}>{dateLabel(item.createdAt)}</small>
            </div>
            <StatusPill status={item.status}/>
          </a>
        ))}
        {!items.length && (
          <div className="ud-notice-empty">
            <div className="ud-empty-icon"><Icon name="calendar" size={20}/></div>
            <p>{t("account.noHearings")}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function AccountPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [user, setUser] = React.useState<PublicUser | null>(null);
  const [items, setItems] = React.useState<any[]>([]);
  const [subscriptionTypes, setSubscriptionTypes] = React.useState<{ bills: any[]; committees: any[]; members: any[] }>({ bills: [], committees: [], members: [] });
  const [messages, setMessages] = React.useState<any[]>([]);
  const [hearingSubmissions, setHearingSubmissions] = React.useState<any[]>([]);
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [committees, setCommittees] = React.useState<any[]>([]);
  const [members, setMembers] = React.useState<any[]>([]);
  const [active, setActive] = React.useState<View>("dashboard");
  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const NAV_ITEMS: { id: View; label: string; icon: string }[] = [
    { id: "dashboard",     label: t("account.nav.overview"),       icon: "home" },
    { id: "bills",         label: t("account.nav.myBills"),        icon: "doc" },
    { id: "messages",      label: t("account.nav.messages"),       icon: "bell" },
    { id: "hearings",      label: t("account.nav.hearings"),       icon: "calendar" },
    { id: "subscriptions", label: t("account.nav.subscriptions"),  icon: "users" },
    { id: "profile",       label: t("account.nav.profile"),        icon: "user" },
    { id: "security",      label: t("account.nav.security"),       icon: "lock" },
  ];

  const load = React.useCallback(() => {
    const member = getMemberUser();
    if (member) { router.replace("/member-dashboard"); return; }
    const stored = getPublicUser();
    setUser(stored);
    if (!stored) { setLoading(false); return; }
    publicAccountFetch<any[]>("/subscriptions")
      .then(setItems)
      .catch(() => { clearPublicSession(); setUser(null); })
      .finally(() => setLoading(false));
    publicAccountFetch<{ bills: any[]; committees: any[]; members: any[] }>("/subscriptions/types").then(setSubscriptionTypes).catch(() => {});
    publicAccountFetch<any[]>("/messages").then(setMessages).catch(() => {});
    publicAccountFetch<any[]>("/hearing-submissions").then(setHearingSubmissions).catch(() => {});
    publicAccountFetch<any[]>("/notifications").then(setNotifications).catch(() => {});
    Promise.all([
      clientFetch<any[]>("/public/committees").catch(() => []),
      clientFetch<any[]>("/public/members").catch(() => [])
    ]).then(([c, m]) => { setCommittees(c); setMembers(m); });
  }, [router]);

  React.useEffect(() => { load(); }, [load]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const credentials = {
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        password: String(form.get("password") || ""),
        pollingUnitId: String(form.get("pollingUnitId") || "")
      };
      if (mode === "login") {
        try {
          const data = await publicAuth("/auth/public/login", credentials);
          clearMemberSession(); setUser(data.user);
          await Promise.all([refreshSubscriptions(), refreshMessages(), refreshHearingSubmissions(), refreshNotifications(),
            clientFetch<any[]>("/public/committees").then(setCommittees).catch(() => []),
            clientFetch<any[]>("/public/members").then(setMembers).catch(() => [])]);
          return;
        } catch (publicError: any) {
          try {
            await memberAuth({ email: credentials.email, password: credentials.password });
            clearPublicSession(); router.push("/member-dashboard"); return;
          } catch { throw publicError; }
        }
      }
      const data = await publicAuth("/auth/public/register", credentials);
      clearMemberSession(); setUser(data.user);
      await Promise.all([refreshSubscriptions(), refreshMessages(), refreshHearingSubmissions(), refreshNotifications(),
        clientFetch<any[]>("/public/committees").then(setCommittees).catch(() => []),
        clientFetch<any[]>("/public/members").then(setMembers).catch(() => [])]);
    } catch (e: any) { setError(e.message || "Could not sign in"); } finally { setLoading(false); }
  }

  async function unfollow(billId: string) {
    await publicAccountFetch(`/subscriptions/bills/${billId}`, { method: "DELETE" });
    setItems(cur => cur.filter(i => i.billId !== billId));
    setSubscriptionTypes(cur => ({ ...cur, bills: cur.bills.filter(i => i.billId !== billId) }));
  }

  async function refreshSubscriptions() {
    const [subs, types] = await Promise.all([publicAccountFetch<any[]>("/subscriptions"), publicAccountFetch<{ bills: any[]; committees: any[]; members: any[] }>("/subscriptions/types")]);
    setItems(subs); setSubscriptionTypes(types);
  }
  async function refreshMessages() { setMessages(await publicAccountFetch<any[]>("/messages")); }
  async function refreshHearingSubmissions() { setHearingSubmissions(await publicAccountFetch<any[]>("/hearing-submissions")); }
  async function refreshNotifications() { setNotifications(await publicAccountFetch<any[]>("/notifications")); }

  async function addTypedSubscription(type: "COMMITTEE" | "MEMBER", id: string) {
    await publicAccountFetch(type === "COMMITTEE" ? `/subscriptions/committees/${id}` : `/subscriptions/members/${id}`, { method: "POST" });
    await refreshSubscriptions();
  }
  async function removeTypedSubscription(type: "COMMITTEE" | "MEMBER", id: string) {
    await publicAccountFetch(type === "COMMITTEE" ? `/subscriptions/committees/${id}` : `/subscriptions/members/${id}`, { method: "DELETE" });
    await refreshSubscriptions();
  }

  function logout() {
    clearPublicSession(); setUser(null); setItems([]); setMessages([]); setHearingSubmissions([]); setNotifications([]);
    setSubscriptionTypes({ bills: [], committees: [], members: [] }); setActive("dashboard");
  }

  if (!user) {
    return (
      <div className="page">
        <TopStrip/>
        <Header active="bills"/>
        <AuthCard loading={loading} mode={mode} setMode={setMode} error={error} onSubmit={submit}/>
        <Footer/>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0] || user.email.split("@")[0];
  const initial = (user.name.charAt(0) || user.email.charAt(0)).toUpperCase();
  const awaitingAssent = items.filter(i => i.bill.stage === "PASSED").length;
  const rejected       = items.filter(i => i.bill.stage === "WITHDRAWN").length;
  const assented       = items.filter(i => i.bill.stage === "ASSENTED").length;
  const unreadNotifs   = notifications.filter(i => !i.readAt).length;
  const unreadMessages = messages.filter(m => m.replies?.[0]?.authorType && m.replies[0].authorType !== "PUBLIC_ACCOUNT").length;
  const notificationCount = unreadNotifs + unreadMessages;

  const SECTION_TITLES: Record<View, string> = {
    dashboard: t("account.nav.overview"),
    bills: t("account.nav.myBills"),
    messages: t("account.nav.messages"),
    hearings: t("account.nav.hearings"),
    subscriptions: t("account.nav.subscriptions"),
    profile: t("account.nav.profile"),
    security: t("account.nav.security"),
  };
  const SECTION_SUBS: Record<View, string> = {
    dashboard: `Welcome back, ${firstName}`,
    bills: `${items.length} ${items.length === 1 ? t("account.trackedSuffix") : t("account.trackedSuffix")}`,
    messages: t("account.writeToRep"),
    hearings: t("account.myHearings"),
    subscriptions: t("account.addSubscription"),
    profile: t("account.myProfile"),
    security: t("account.security"),
  };

  return (
    <div className="page">
      <div className="dash-topbar">
        <a className="dash-brand" href="/">
          <img src="/ktsha.webp" alt=""/>
          <span>Katsina LegisTrack</span>
        </a>
        <div className="dash-topbar-meta">
          <span className="dash-topbar-label">{t("account.constituentDashboard")}</span>
          <strong className="dash-topbar-name">{user.name}</strong>
          <button type="button" className="dash-bell" onClick={() => setActive("messages")} aria-label={`${notificationCount} notifications`}>
            <Icon name="bell" size={18}/>
            {notificationCount > 0 && <em>{notificationCount > 9 ? "9+" : notificationCount}</em>}
          </button>
          <button type="button" className="dash-logout-btn" onClick={logout}>{t("account.logout")}</button>
        </div>
      </div>

      <div className="ud-shell">
        <aside className="ud-side">
          <nav className="ud-nav" aria-label="Constituent dashboard">
            <div className="ud-nav-section">{t("account.navigation")}</div>
            {NAV_ITEMS.map(item => (
              <button key={item.id} type="button" className={`ud-nav-btn${active === item.id ? " active" : ""}`} onClick={() => setActive(item.id)}>
                <span className={`ud-nav-icon${active === item.id ? " active" : ""}`}><Icon name={item.icon} size={16}/></span>
                <span>{item.label}</span>
                {item.id === "messages" && notificationCount > 0 && (
                  <span className="ud-nav-badge">{notificationCount > 9 ? "9+" : notificationCount}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="ud-user-card">
            <div className="ud-user-avatar" style={user.photoUrl ? { padding: 0, overflow: "hidden" } : undefined}>
              {user.photoUrl
                ? <img src={`${API_URL.replace(/\/api$/, "")}${user.photoUrl}`} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                : initial}
            </div>
            <div style={{ minWidth: 0 }}>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </aside>

        <main className="ud-main">
          <div className="ud-title">
            <div className="ttl-xs">{SECTION_SUBS[active]}</div>
            <h1>{SECTION_TITLES[active]}</h1>
          </div>

          {active === "dashboard" && (
            <>
              <div className="ud-stats">
                <StatCard icon="doc"   value={items.length}    label={t("account.billsTracked")}      sub={t("account.followingLegislation")}/>
                <StatCard icon="more"  value={awaitingAssent}  label={t("account.awaitingAssent")}    sub={t("account.passedPendingAssent")}/>
                <StatCard icon="check" value={assented}        label={t("account.assented")}           sub={t("account.signedIntoLaw")}/>
                <StatCard icon="x"     value={rejected}        label={t("account.withdrawn")}          sub={t("account.removedFromConsideration")}/>
              </div>

              <section className="ud-panel">
                <div className="ud-panel-head">
                  <h2>{t("account.notifications")}</h2>
                  {unreadNotifs > 0 && <span className="ud-panel-count">{unreadNotifs} {t("account.unreadSuffix")}</span>}
                </div>
                {notifications.length ? (
                  <div style={{ padding: "4px 0" }}>
                    {notifications.slice(0, 5).map(item => (
                      <a key={item.id} href={item.url || "/account"} className="ud-notification-row">
                        <strong style={{ color: "var(--ink-900)", fontWeight: 600, fontSize: 14 }}>{item.title}</strong>
                        <span style={{ color: "var(--ink-500)", fontSize: 13, marginTop: 3 }}>{item.body}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="ud-notice-empty">
                    <div className="ud-empty-icon"><Icon name="bell" size={20}/></div>
                    <p>{t("account.notifsDesc")}</p>
                  </div>
                )}
              </section>
            </>
          )}

          {active === "bills"         && <BillsPanel items={items} onRemove={unfollow}/>}
          {active === "messages"      && <MessagesPanel user={user} messages={messages} onRefresh={refreshMessages}/>}
          {active === "hearings"      && <HearingSubmissionsPanel items={hearingSubmissions}/>}
          {active === "subscriptions" && <SubscriptionPanel subscriptionTypes={subscriptionTypes} committees={committees} members={members} onAdd={addTypedSubscription} onRemove={removeTypedSubscription}/>}
          {active === "profile" && <ProfilePanel user={user} onUpdated={setUser}/>}

          {active === "security" && (
            <section className="ud-panel">
              <div className="ud-panel-head"><h2>{t("account.security")}</h2></div>
              <div className="ud-security-row">
                <Icon name="lock" size={22}/>
                <div>
                  <strong>{t("account.passwordProtected")}</strong>
                  <p>{t("account.passwordDesc")}</p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
