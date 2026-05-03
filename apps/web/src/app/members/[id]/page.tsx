"use client";

import React from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, assemblyDisplayName, billStatusKind, clientFetch, shortDateLabel } from "@/lib/api";
import { getPublicUser, publicAccountFetch } from "@/lib/public-account";
import { useI18n } from "@/lib/i18n";

const mediaSrc = (url: string) => url.startsWith("/") ? `${API_URL}${url}` : url;

const LEADERSHIP_POSITIONS = new Set([
  "speaker",
  "house speaker",
  "deputy speaker",
  "majority leader",
  "house leader",
  "deputy majority leader",
  "deputy house leader",
  "minority leader",
  "deputy minority leader",
  "chief whip",
  "deputy chief whip",
  "deputy whip"
]);

function isHouseLeader(position?: string) {
  return position ? LEADERSHIP_POSITIONS.has(position.trim().toLowerCase()) : false;
}

const LeaderCheck = () => (
  <span className="leader-check" title="House leadership rank">
    <Icon name="check" size={11} stroke={3}/>
  </span>
);

function ComposeDrawer({ member, onClose }: { member: any; onClose: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const user = getPublicUser();
  const [saving, setSaving] = React.useState(false);
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) { router.push("/account"); return; }
    setSaving(true);
    setResult(null);
    const form = new FormData(e.currentTarget);
    try {
      await publicAccountFetch("/messages", {
        method: "POST",
        body: JSON.stringify({
          memberId: member.id,
          subject: form.get("subject"),
          body: form.get("body"),
          priority: form.get("priority") || "NORMAL"
        })
      });
      setResult({ ok: true, text: t("member.compose.sent") });
    } catch (err: any) {
      setResult({ ok: false, text: err.message || "Could not send message." });
    } finally {
      setSaving(false);
    }
  }

  const displayName = `${member.title ? `${member.title} ` : ""}${member.fullName}`;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose}/>
      <div className="drawer" role="dialog" aria-modal="true" aria-label={`${t("member.compose.writeToPrefix")}${displayName}`}>
        <div className="drawer-head">
          <Icon name="bell" size={18}/>
          <h2>{t("member.compose.writeToPrefix")}{displayName}</h2>
          <button className="sub-close" onClick={onClose} aria-label="Close" style={{ position: "static", marginLeft: "auto" }}>
            <Icon name="x" size={16}/>
          </button>
        </div>

        {!user ? (
          <div className="drawer-body">
            <div className="ad-empty" style={{ padding: "40px 0" }}>
              <Icon name="lock" size={32}/>
              <p>{t("member.compose.mustSignIn")}</p>
              <a href="/account" className="btn btn-primary" style={{ marginTop: 12 }}>{t("member.compose.signIn")}</a>
            </div>
          </div>
        ) : result?.ok ? (
          <div className="drawer-body">
            <div className="ad-empty" style={{ padding: "40px 0", color: "var(--green-800)" }}>
              <Icon name="check" size={32}/>
              <p style={{ color: "var(--green-800)" }}>{result.text}</p>
              <a href="/account" className="btn btn-ghost" style={{ marginTop: 12 }}>{t("member.compose.viewMessages")}</a>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: "contents" }}>
            <div className="drawer-body">
              <label className="sub-form" style={{ gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-500)" }}>{t("member.compose.subject")}</span>
                <input
                  name="subject"
                  className="sub-form input"
                  style={{ border: "1px solid var(--line)", borderRadius: 9, padding: "11px 12px", font: "inherit", color: "var(--ink-900)", background: "#fff", width: "100%" }}
                  minLength={3}
                  maxLength={160}
                  placeholder={t("member.compose.subjectPlaceholder")}
                  required
                />
              </label>
              <label className="sub-form" style={{ gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-500)" }}>{t("member.compose.message")}</span>
                <textarea
                  name="body"
                  style={{ border: "1px solid var(--line)", borderRadius: 9, padding: "11px 12px", font: "inherit", color: "var(--ink-900)", background: "#fff", width: "100%", resize: "vertical", minHeight: 140 }}
                  minLength={10}
                  maxLength={5000}
                  placeholder={`${t("member.compose.messagePlaceholderPrefix")}${displayName}…`}
                  required
                />
              </label>
              <label className="sub-form" style={{ gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-500)" }}>{t("member.compose.priority")}</span>
                <select
                  name="priority"
                  style={{ border: "1px solid var(--line)", borderRadius: 9, padding: "11px 12px", font: "inherit", color: "var(--ink-900)", background: "#fff", width: "100%" }}
                >
                  <option value="NORMAL">{t("member.compose.normal")}</option>
                  <option value="HIGH">{t("member.compose.high")}</option>
                  <option value="URGENT">{t("member.compose.urgent")}</option>
                </select>
              </label>
              {result && !result.ok && (
                <p style={{ margin: 0, fontSize: 13, color: "var(--err)", background: "var(--err-bg)", borderRadius: 8, padding: "10px 14px" }}>
                  {result.text}
                </p>
              )}
            </div>
            <div className="drawer-foot">
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1 }}>
                {saving ? t("member.compose.sending") : t("member.compose.send")}
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>{t("member.compose.cancel")}</button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

const MemberDetail = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const { t } = useI18n();
  const [member, setMember] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [composing, setComposing] = React.useState(false);

  React.useEffect(() => {
    clientFetch<any>(`/public/members/${id}`)
      .then(setMember)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const initials = member
    ? member.fullName.split(" ").filter(Boolean).slice(-2).map((s: string) => s[0]).join("").toUpperCase()
    : "";

  const displayName = member
    ? `${member.title ? `${member.title} ` : ""}${member.fullName}`
    : "";
  const photo = member?.photoUrl ? mediaSrc(member.photoUrl) : "";

  const committees: any[] = member?.committees || [];
  const bills: any[] = member?.sponsoredBills || [];
  const leader = isHouseLeader(member?.position);

  return (
    <div className="page">
      <TopStrip/>
      <Header active="members"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/>
            <a href="/members">{t("members.title")}</a> <Icon name="chevR" size={12}/>
            <span>{loading ? "…" : notFound ? "Not found" : member?.fullName}</span>
          </nav>
        </div>
      </div>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px 48px" }}>
        {loading ? (
          <div className="ad-empty" style={{ padding: "80px 0" }}>
            <Icon name="clock" size={36}/><p>{t("member.loading")}</p>
          </div>
        ) : notFound || !member ? (
          <div className="ad-empty" style={{ padding: "80px 0" }}>
            <Icon name="users" size={36}/><p>{t("member.notFound")}</p>
            <a href="/members" className="btn btn-ghost" style={{ marginTop: 16, display: "inline-flex" }}>{t("member.backToMembers")}</a>
          </div>
        ) : (
          <>
            <div className="card mb-hero">
              <div className="mb-hero-top">
                <div className="mb-hero-avatar">
                  {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : initials}
                </div>
                <div className="mb-hero-info">
                  <div className="ttl-xs" style={{ marginBottom: 6 }}>{t("member.ofHouse")}</div>
                  <h1 className="serif mb-hero-name">{displayName}</h1>
                  {member.position && (
                    <div className="mb-hero-pos">
                      {leader && <LeaderCheck/>}{member.position}
                    </div>
                  )}
                  <div className="mb-hero-chips">
                    {member.constituency && (
                      <span className="chip">
                        <Icon name="pin" size={12}/> {member.constituency}
                      </span>
                    )}
                    {member.party && (
                      <span className="chip" style={{ background: "var(--green-25)", color: "var(--green-800)" }}>
                        {member.party}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mb-hero-seal">
                  <Icon name="building" size={28}/>
                  <div style={{ fontSize: 11, color: "var(--ink-400)", marginTop: 6, textAlign: "center" }}>
                    {assemblyDisplayName(member.assembly)}
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ marginTop: 12, fontSize: 12, padding: "7px 14px", whiteSpace: "nowrap" }}
                    onClick={() => setComposing(true)}
                  >
                    <Icon name="bell" size={13}/> {t("member.writeTo")}
                  </button>
                </div>
              </div>

              {member.biography && (
                <div className="mb-hero-bio">
                  <div className="ttl-xs" style={{ marginBottom: 10 }}>{t("member.biography")}</div>
                  <p style={{ color: "var(--ink-700)", lineHeight: 1.65, margin: 0 }}>{member.biography}</p>
                </div>
              )}
            </div>

            <div className="mb-detail-grid">
              {committees.length > 0 && (
                <section className="card bd-section">
                  <div className="bd-section-head">
                    <h2 className="serif">{t("member.committeeMemberships")}</h2>
                  </div>
                  <div style={{ padding: "12px 24px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                    {committees.map((cm: any) => (
                      <div key={cm.id} className="mb-cm-row">
                        <div className="mb-cm-dot"/>
                        <div style={{ flex: 1 }}>
                          <a href="/committees" style={{ fontWeight: 500, fontSize: 14, color: "var(--green-800)" }}>
                            {cm.committee.name}
                          </a>
                          <span className="mb-cm-role">{cm.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {bills.length > 0 && (
                <section className="card bd-section">
                  <div className="bd-section-head">
                    <h2 className="serif">{t("member.sponsoredBills")}</h2>
                  </div>
                  <div style={{ padding: "0 0 8px" }}>
                    {bills.map((bill: any) => {
                      const stageKey = `stage.${bill.stage}` as Parameters<typeof t>[0];
                      return (
                        <a key={bill.id} href={`/bills/${bill.id}`} className="bill-row">
                          <div className="bill-num mono">{bill.billNo}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="bill-title">{bill.title}</div>
                            <div className="bill-meta">
                              <span>{t(stageKey)}</span>
                              <span className="divider-dot"/>
                              <span>{shortDateLabel(bill.updatedAt)}</span>
                            </div>
                          </div>
                          <Status kind={billStatusKind(bill.stage)}>{billStatusKind(bill.stage)}</Status>
                        </a>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </>
        )}
      </main>

      {composing && member && (
        <ComposeDrawer member={member} onClose={() => setComposing(false)}/>
      )}

      <Footer/>
    </div>
  );
};

export default MemberDetail;
