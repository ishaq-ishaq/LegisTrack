"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { clientFetch } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const ACCENTS = ["var(--green-700)", "var(--gold-500)", "var(--green-600)", "var(--green-900)"];

const Committees = () => {
  const { t } = useI18n();
  const [sel, setSel] = React.useState<string | null>(null);
  const [committees, setCommittees] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any[]>("/public/committees").then((data) => {
      const mapped = data.map((c, i) => ({
        id: c.id,
        name: c.name,
        mandate: c.mandate || "",
        chair: c.members?.find((m: any) => m.role === "Chair")?.member?.fullName || "Not recorded",
        chairTitle: c.members?.find((m: any) => m.role === "Chair")?.member?.title || "",
        members: c.members || [],
        hearingsCount: c.hearings?.length || 0,
        reportsCount: c.reports?.length || 0,
        accent: ACCENTS[i % ACCENTS.length],
      }));
      setCommittees(mapped);
      if (mapped.length) setSel(mapped[0].id);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const c = committees.find(x => x.id === sel) || committees[0];
  const totalMemberships = committees.reduce((sum, co) => sum + co.members.length, 0);
  const totalReports = committees.reduce((sum, co) => sum + co.reportsCount, 0);
  const totalHearings = committees.reduce((sum, co) => sum + co.hearingsCount, 0);

  return (
    <div className="page">
      <TopStrip/>
      <Header active="committees"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("committees.title")}</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("committees.title")}</h1>
              <p className="pg-sub">{t("committees.sub")}</p>
            </div>
            <div className="pg-kpis" aria-label="Committee summary">
              <div className="pg-kpi">
                <span>{committees.length}</span>
                <small>{t("committees.kpis.committees")}</small>
              </div>
              <div className="pg-kpi">
                <span>{totalMemberships}</span>
                <small>{t("committees.kpis.memberships")}</small>
              </div>
              <div className="pg-kpi">
                <span>{totalReports + totalHearings}</span>
                <small>{t("committees.kpis.reportsHearings")}</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="ad-empty" style={{ paddingTop: 80 }}><Icon name="clock" size={36}/><p>{t("committees.loading")}</p></div>
      ) : !committees.length ? (
        <div className="ad-empty" style={{ paddingTop: 80 }}><Icon name="users" size={36}/><p>{t("committees.nonePublished")}</p></div>
      ) : (
        <main className="cm-main">
          <div className="cm-grid">
            <aside className="cm-side">
              <div className="ttl-xs" style={{marginBottom:10, padding: "0 4px"}}>{t("committees.allLabel")} · {committees.length}</div>
              <div className="cm-list">
                {committees.map(co => (
                  <button key={co.id} className={`cm-item ${sel === co.id ? "on" : ""}`} onClick={() => setSel(co.id)}>
                    <div className="cm-item-accent" style={{background: co.accent}}/>
                    <div style={{flex:1, minWidth:0, textAlign:"left"}}>
                      <div className="cm-item-name">{co.name}</div>
                      <div className="cm-item-sub">
                        {co.members.length} {co.members.length !== 1 ? t("committees.memberPlural") : t("committees.memberSingular")} · {co.reportsCount} {co.reportsCount !== 1 ? t("committees.reportPlural") : t("committees.reportSingular")}
                      </div>
                    </div>
                    <Icon name="chevR" size={14}/>
                  </button>
                ))}
              </div>
            </aside>

            {c && (
              <section className="cm-detail">
                <div className="card cm-hero" style={{borderTop: `4px solid ${c.accent}`}}>
                  <div style={{display:"flex", justifyContent:"space-between", alignItems:"start", gap: 20, padding: "24px 28px"}}>
                    <div>
                      <div className="ttl-xs">{t("committees.standing")}</div>
                      <h2 className="serif" style={{fontSize:30, color:"var(--green-900)", margin:"6px 0 10px", fontWeight: 500, letterSpacing:"-0.02em"}}>{c.name}</h2>
                      {c.mandate && (
                        <p style={{color:"var(--ink-700)", maxWidth: 640, lineHeight: 1.55, margin:0}}>{c.mandate}</p>
                      )}
                    </div>
                    <div style={{display:"flex", flexDirection:"column", gap:6, alignItems:"flex-end", flexShrink: 0}}>
                      <div className="avatar primary" style={{width:52, height:52, fontSize:16}}>
                        {c.chair.split(" ").filter(Boolean).slice(-2).map((s: string) => s[0]).join("")}
                      </div>
                      <div style={{fontSize:12, color:"var(--ink-500)"}}>{t("committees.chairperson")}</div>
                      <div style={{fontWeight:500, fontSize:14}}>{c.chairTitle ? `${c.chairTitle} ` : ""}{c.chair}</div>
                    </div>
                  </div>
                  <div className="cm-stats">
                    <div><span className="ttl-xs">{t("committees.stats.members")}</span><div className="serif cm-sn">{c.members.length}</div></div>
                    <div><span className="ttl-xs">{t("committees.stats.hearingsYtd")}</span><div className="serif cm-sn">{c.hearingsCount}</div></div>
                    <div><span className="ttl-xs">{t("committees.stats.reportsIssued")}</span><div className="serif cm-sn">{c.reportsCount}</div></div>
                  </div>
                </div>

                <div className="cm-content">
                  {c.members.length > 0 && (
                    <section className="card bd-section">
                      <div className="bd-section-head"><h2 className="serif">{t("committees.stats.members")}</h2></div>
                      <div style={{padding: "16px 24px 24px", display: "grid", gridTemplateColumns:"1fr 1fr", gap: 14}}>
                        {c.members.map((cm: any) => {
                          const name = `${cm.member.title ? `${cm.member.title} ` : ""}${cm.member.fullName}`;
                          const initials = cm.member.fullName.split(" ").filter(Boolean).slice(-2).map((s: string) => s[0]).join("");
                          return (
                            <div key={cm.id} className="cm-member">
                              <div className="avatar">{initials}</div>
                              <div style={{minWidth:0}}>
                                <div style={{fontWeight:500, fontSize:13.5, color:"var(--ink-900)"}}>{name}</div>
                                <div style={{fontSize:12, color:"var(--ink-500)", marginTop:2}}>
                                  {cm.member.constituency ? `${cm.member.constituency} · ` : ""}{cm.role}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>
              </section>
            )}
          </div>
        </main>
      )}

      <Footer/>
    </div>
  );
};

export default Committees;
