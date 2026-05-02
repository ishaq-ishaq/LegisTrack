"use client";

import React from "react";
import { use } from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, assemblyDisplayName, billStatusKind, clientFetch, shortDateLabel, stageLabel } from "@/lib/api";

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

const MemberDetail = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const [member, setMember] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);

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
            <a href="/members">Members</a> <Icon name="chevR" size={12}/>
            <span>{loading ? "…" : notFound ? "Not found" : member?.fullName}</span>
          </nav>
        </div>
      </div>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px 48px" }}>
        {loading ? (
          <div className="ad-empty" style={{ padding: "80px 0" }}>
            <Icon name="clock" size={36}/><p>Loading member profile…</p>
          </div>
        ) : notFound || !member ? (
          <div className="ad-empty" style={{ padding: "80px 0" }}>
            <Icon name="users" size={36}/><p>Member not found.</p>
            <a href="/members" className="btn btn-ghost" style={{ marginTop: 16, display: "inline-flex" }}>← Back to members</a>
          </div>
        ) : (
          <>
            {/* Hero card */}
            <div className="card mb-hero">
              <div className="mb-hero-top">
                <div className="mb-hero-avatar">
                  {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : initials}
                </div>
                <div className="mb-hero-info">
                  <div className="ttl-xs" style={{ marginBottom: 6 }}>Member of the House</div>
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
                </div>
              </div>

              {member.biography && (
                <div className="mb-hero-bio">
                  <div className="ttl-xs" style={{ marginBottom: 10 }}>Biography</div>
                  <p style={{ color: "var(--ink-700)", lineHeight: 1.65, margin: 0 }}>{member.biography}</p>
                </div>
              )}
            </div>

            <div className="mb-detail-grid">
              {/* Committee memberships */}
              {committees.length > 0 && (
                <section className="card bd-section">
                  <div className="bd-section-head">
                    <h2 className="serif">Committee Memberships</h2>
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

              {/* Sponsored bills */}
              {bills.length > 0 && (
                <section className="card bd-section">
                  <div className="bd-section-head">
                    <h2 className="serif">Sponsored Bills</h2>
                  </div>
                  <div style={{ padding: "0 0 8px" }}>
                    {bills.map((bill: any) => (
                      <a key={bill.id} href={`/bills/${bill.id}`} className="bill-row">
                        <div className="bill-num mono">{bill.billNo}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="bill-title">{bill.title}</div>
                          <div className="bill-meta">
                            <span>{stageLabel(bill.stage)}</span>
                            <span className="divider-dot"/>
                            <span>{shortDateLabel(bill.updatedAt)}</span>
                          </div>
                        </div>
                        <Status kind={billStatusKind(bill.stage)}>{billStatusKind(bill.stage)}</Status>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </>
        )}
      </main>

      <Footer/>
    </div>
  );
};

export default MemberDetail;
