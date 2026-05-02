"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { clearMemberSession, getMemberUser, memberAuth, memberFetch, type MemberUser } from "@/lib/member-account";

type Section = "overview" | "messages" | "bills" | "motions" | "committees" | "profile";

const statusLabel = (status?: string) => (status || "NEW").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

function LoginCard({ error, loading, onSubmit }: { error: string; loading: boolean; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <main className="ud-auth-page">
      <div className="sub-auth card">
        <div className="ttl-xs">Representative Account</div>
        <h2 className="serif">Member login</h2>
        <p className="sub-copy">Sign in to manage constituent messages and review your legislative work.</p>
        <form className="sub-form" onSubmit={onSubmit}>
          <label><span>Email address</span><input name="email" type="email" maxLength={160} required autoComplete="email"/></label>
          <label><span>Password</span><input name="password" type="password" minLength={8} maxLength={128} required autoComplete="current-password"/></label>
          {error && <div className="sub-error">{error}</div>}
          <button className="btn btn-primary" disabled={loading}>{loading ? "Please wait..." : "Login"}</button>
        </form>
      </div>
    </main>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="ud-notice-empty"><p>{children}</p></div>;
}

function WorkItem({ title, meta, status, children }: { title: string; meta: string; status?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <article className="md-work-item">
      <div>
        <h3>{title}</h3>
        <p>{meta}</p>
        {children}
      </div>
      {status}
    </article>
  );
}

export default function MemberDashboardPage() {
  const router = useRouter();
  const [user, setUser] = React.useState<MemberUser | null>(null);
  const [active, setActive] = React.useState<Section>("overview");
  const [overview, setOverview] = React.useState<any>(null);
  const [messages, setMessages] = React.useState<any[]>([]);
  const [bills, setBills] = React.useState<any[]>([]);
  const [motions, setMotions] = React.useState<any[]>([]);
  const [committees, setCommittees] = React.useState<any[]>([]);
  const [selected, setSelected] = React.useState<any>(null);
  const [reply, setReply] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  const loadDashboard = React.useCallback(async (filter = statusFilter) => {
    const stored = getMemberUser();
    setUser(stored);
    if (!stored) {
      setLoading(false);
      return;
    }

    const [overviewData, messageData, billData, motionData, committeeData] = await Promise.all([
      memberFetch<any>("/member-dashboard/overview"),
      memberFetch<any[]>(`/member-dashboard/messages${filter ? `?status=${filter}` : ""}`),
      memberFetch<any[]>("/member-dashboard/bills"),
      memberFetch<any[]>("/member-dashboard/motions"),
      memberFetch<any[]>("/member-dashboard/committees")
    ]);

    setOverview(overviewData);
    setMessages(messageData);
    setBills(billData);
    setMotions(motionData);
    setCommittees(committeeData);
    setLoading(false);
  }, [statusFilter]);

  React.useEffect(() => {
    loadDashboard().catch(() => {
      clearMemberSession();
      setUser(null);
      setLoading(false);
    });
  }, [loadDashboard]);

  React.useEffect(() => {
    if (!loading && !user) router.replace("/account");
  }, [loading, router, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const data = await memberAuth({
        email: String(form.get("email") || ""),
        password: String(form.get("password") || "")
      });
      setUser(data.user);
      await loadDashboard("");
    } catch (e: any) {
      setError(e.message || "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  async function openMessage(id: string) {
    const data = await memberFetch<any>(`/member-dashboard/messages/${id}`);
    setSelected(data);
    setReply("");
    setActive("messages");
    await loadDashboard();
  }

  async function sendReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !reply.trim()) return;
    const data = await memberFetch<any>(`/member-dashboard/messages/${selected.id}/replies`, {
      method: "POST",
      body: JSON.stringify({ body: reply })
    });
    setSelected(data);
    setReply("");
    await loadDashboard();
  }

  async function updateStatus(status: string) {
    if (!selected) return;
    const data = await memberFetch<any>(`/member-dashboard/messages/${selected.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    setSelected(data);
    await loadDashboard();
  }

  function logout() {
    clearMemberSession();
    setUser(null);
    setOverview(null);
    setMessages([]);
    setBills([]);
    setMotions([]);
    setCommittees([]);
    setSelected(null);
  }

  if (!user) {
    return (
      <div className="page">
        <TopStrip/>
        <Header active="members"/>
        <main className="ud-auth-page">
          <div className="sub-auth card">
            <div className="ttl-xs">Representative Account</div>
            <h2 className="serif">Redirecting to account login</h2>
            <p className="sub-copy">Members and constituents now sign in from the same account page.</p>
          </div>
        </main>
        <Footer/>
      </div>
    );
  }

  const metrics = overview?.metrics || {};
  const member = overview?.member || user.member || {};
  const displayName = `${member.title ? `${member.title} ` : ""}${member.fullName || user.name}`;
  const latestMessages = messages.slice(0, 4);
  const latestBills = bills.slice(0, 3);
  const latestMotions = motions.slice(0, 3);

  const navItems: Array<{ id: Section; label: string; icon: string }> = [
    { id: "overview", label: "Overview", icon: "home" },
    { id: "messages", label: "Messages", icon: "bell" },
    { id: "bills", label: "Bills", icon: "doc" },
    { id: "motions", label: "Motions", icon: "gavel" },
    { id: "committees", label: "Committees", icon: "users" },
    { id: "profile", label: "Profile", icon: "user" }
  ];

  return (
    <div className="page">
      <div className="dash-topbar">
        <a className="dash-brand" href="/">
          <img src="/ktsha.webp" alt=""/>
          <span>Katsina LegisTrack</span>
        </a>
        <div className="dash-topbar-meta">
          <span>Member Dashboard</span>
          <strong>{displayName}</strong>
          <button type="button" className="dash-bell" onClick={() => setActive("messages")} aria-label={`${metrics.open || 0} notifications`}>
            <Icon name="bell" size={18}/>
            {(metrics.open || 0) > 0 ? <em>{metrics.open > 9 ? "9+" : metrics.open}</em> : null}
          </button>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </div>
      <div className="ud-shell">
        <aside className="ud-side">
          <nav className="ud-nav" aria-label="Representative dashboard">
            {navItems.map(item => (
              <button key={item.id} type="button" className={active === item.id ? "active" : ""} onClick={() => setActive(item.id)}>
                <Icon name={item.icon} size={19}/><span>{item.label}</span>
              </button>
            ))}
            <button type="button" onClick={logout}><Icon name="logout" size={19}/><span>Logout</span></button>
          </nav>
          <div className="ud-user-card">
            <strong>{displayName}</strong>
            <span>{member.constituency || user.email}</span>
          </div>
        </aside>

        <main className="ud-main">
          <section className="ud-title">
            <h1>{active === "overview" ? "Member Dashboard" : navItems.find(item => item.id === active)?.label}</h1>
            <p>{member.constituency ? `${member.constituency} Constituency` : "Manage representative account activity."}</p>
          </section>

          {active === "overview" && (
            <>
              <div className="ud-stats">
                <div className="ud-stat"><div className="ud-stat-icon green"><Icon name="bell" size={22}/></div><div className="ud-stat-value">{metrics.open || 0}</div><div className="ud-stat-label">Open Messages</div></div>
                <div className="ud-stat"><div className="ud-stat-icon green"><Icon name="doc" size={22}/></div><div className="ud-stat-value">{metrics.bills || 0}</div><div className="ud-stat-label">Sponsored Bills</div></div>
                <div className="ud-stat"><div className="ud-stat-icon green"><Icon name="gavel" size={22}/></div><div className="ud-stat-value">{metrics.motions || 0}</div><div className="ud-stat-label">Sponsored Motions</div></div>
                <div className="ud-stat"><div className="ud-stat-icon green"><Icon name="users" size={22}/></div><div className="ud-stat-value">{metrics.committees || 0}</div><div className="ud-stat-label">Committees</div></div>
              </div>

              <div className="md-overview-grid">
                <section className="ud-panel">
                  <div className="ud-panel-head">
                    <h2>Recent Messages</h2>
                    <button className="act-btn" type="button" onClick={() => setActive("messages")}>Manage</button>
                  </div>
                  <div className="md-mini-list">
                    {latestMessages.map(message => (
                      <button key={message.id} type="button" onClick={() => openMessage(message.id)}>
                        <strong>{message.subject}</strong>
                        <span>{message.account?.name} · {statusLabel(message.status)} · {dateLabel(message.updatedAt)}</span>
                      </button>
                    ))}
                    {!latestMessages.length && <EmptyState>No constituent messages yet.</EmptyState>}
                  </div>
                </section>

                <section className="ud-panel">
                  <div className="ud-panel-head">
                    <h2>Legislative Work</h2>
                  </div>
                  <div className="md-legis-summary">
                    <button type="button" onClick={() => setActive("bills")}><strong>{metrics.activeBills || 0}</strong><span>Active bills</span></button>
                    <button type="button" onClick={() => setActive("motions")}><strong>{metrics.adoptedMotions || 0}</strong><span>Adopted motions</span></button>
                    <button type="button" onClick={() => setActive("committees")}><strong>{metrics.committees || 0}</strong><span>Committee roles</span></button>
                  </div>
                </section>
              </div>
            </>
          )}

          {active === "messages" && (
            <section className="ud-panel">
              <div className="ud-panel-head">
                <h2>Manage Messages</h2>
                <select value={statusFilter} onChange={async e => { setStatusFilter(e.target.value); await loadDashboard(e.target.value); }} className="md-filter-select">
                  <option value="">All statuses</option>
                  <option value="NEW">New</option>
                  <option value="OPEN">Open</option>
                  <option value="RESPONDED">Responded</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div className="ud-message-grid">
                <div className="ud-thread-list">
                  {messages.map(message => (
                    <button key={message.id} className={selected?.id === message.id ? "active" : ""} onClick={() => openMessage(message.id)}>
                      <strong>{message.subject}</strong>
                      <span>{message.account?.name} · {message.lga?.name}</span>
                      <small>{statusLabel(message.status)} · {dateLabel(message.updatedAt)}</small>
                    </button>
                  ))}
                  {!messages.length && <div className="ud-sub-empty" style={{ padding: 24 }}>No messages found.</div>}
                </div>
                <div className="ud-thread-detail">
                  {!selected ? (
                    <EmptyState>Select a message to view and respond.</EmptyState>
                  ) : (
                    <>
                      <div className="ud-thread-head">
                        <div>
                          <h3>{selected.subject}</h3>
                          <p>{selected.account?.name} · {selected.lga?.name} · {selected.ward?.name} · {selected.pollingUnit?.code}</p>
                        </div>
                        <Status kind={selected.status === "RESPONDED" ? "passed" : selected.status === "CLOSED" ? "assented" : "pending"}>{statusLabel(selected.status)}</Status>
                      </div>
                      <div className="ud-thread-bubble">
                        <strong>{selected.account?.name}</strong>
                        <p>{selected.body}</p>
                        <small>{dateLabel(selected.createdAt)}</small>
                      </div>
                      {selected.replies?.map((item: any) => (
                        <div key={item.id} className={`ud-thread-bubble ${item.authorType !== "PUBLIC_ACCOUNT" ? "mine" : ""}`}>
                          <strong>{item.publicAccount?.name || item.memberAccount?.member?.fullName || item.adminUser?.name || "Assembly"}</strong>
                          <p>{item.body}</p>
                          <small>{dateLabel(item.createdAt)}</small>
                        </div>
                      ))}
                      <div className="row-actions" style={{ marginTop: 14, marginBottom: 10 }}>
                        <button className="act-btn" type="button" onClick={() => updateStatus("OPEN")}>Open</button>
                        <button className="act-btn" type="button" onClick={() => updateStatus("CLOSED")}>Close</button>
                      </div>
                      <form className="ud-reply-form" onSubmit={sendReply}>
                        <textarea value={reply} onChange={e => setReply(e.target.value)} minLength={2} maxLength={5000} placeholder="Write a reply" rows={3}/>
                        <button disabled={!reply.trim()}>Reply</button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}

          {active === "bills" && (
            <section className="ud-panel">
              <div className="ud-panel-head">
                <h2>Manage Bills</h2>
                <span>{bills.length} sponsored bill{bills.length === 1 ? "" : "s"}</span>
              </div>
              <div className="md-work-list">
                {bills.map(bill => (
                  <WorkItem
                    key={bill.id}
                    title={bill.title}
                    meta={`${bill.billNo} · ${bill.assembly?.name || "Assembly"} · ${dateLabel(bill.lastActionAt || bill.updatedAt)}`}
                    status={<Status kind={bill.stage === "ASSENTED" ? "assented" : bill.stage === "PASSED" ? "passed" : "committee"}>{statusLabel(bill.stage)}</Status>}
                  >
                    <div className="md-work-meta">
                      <span>{bill.publicationStatus === "PUBLISHED" ? "Public" : statusLabel(bill.publicationStatus)}</span>
                      <span>{bill.documents?.length || 0} document{bill.documents?.length === 1 ? "" : "s"}</span>
                      <span>{bill.followers?.length || 0} follower{bill.followers?.length === 1 ? "" : "s"}</span>
                    </div>
                    {bill.stages?.length ? <small>Latest: {statusLabel(bill.stages[0].stage)} on {dateLabel(bill.stages[0].actionAt)}</small> : null}
                  </WorkItem>
                ))}
                {!bills.length && <EmptyState>No sponsored bills found for this member.</EmptyState>}
              </div>
            </section>
          )}

          {active === "motions" && (
            <section className="ud-panel">
              <div className="ud-panel-head">
                <h2>Manage Motions</h2>
                <span>{motions.length} sponsored motion{motions.length === 1 ? "" : "s"}</span>
              </div>
              <div className="md-work-list">
                {motions.map(motion => (
                  <WorkItem
                    key={motion.id}
                    title={motion.title}
                    meta={`${motion.reference} · ${motion.assembly?.name || "Assembly"} · ${dateLabel(motion.movedAt || motion.updatedAt)}`}
                    status={<Status kind={motion.status === "ADOPTED" ? "passed" : motion.status === "REJECTED" ? "rejected" : "pending"}>{statusLabel(motion.status)}</Status>}
                  >
                    <div className="md-work-meta">
                      <span>{motion.publicationStatus === "PUBLISHED" ? "Public" : statusLabel(motion.publicationStatus)}</span>
                      <span>{motion.documents?.length || 0} document{motion.documents?.length === 1 ? "" : "s"}</span>
                    </div>
                    {motion.histories?.length ? <small>Latest: {statusLabel(motion.histories[0].status)} on {dateLabel(motion.histories[0].actionAt)}</small> : null}
                  </WorkItem>
                ))}
                {!motions.length && <EmptyState>No sponsored motions found for this member.</EmptyState>}
              </div>
            </section>
          )}

          {active === "committees" && (
            <section className="ud-panel">
              <div className="ud-panel-head">
                <h2>Committee Work</h2>
                <span>{committees.length} committee role{committees.length === 1 ? "" : "s"}</span>
              </div>
              <div className="md-work-list">
                {committees.map(item => (
                  <WorkItem
                    key={item.id}
                    title={item.committee?.name}
                    meta={`${item.role} · ${item.committee?.assembly?.name || "Assembly"}`}
                    status={<Status kind={item.role?.toLowerCase().includes("chair") ? "passed" : "committee"}>{item.role}</Status>}
                  >
                    <div className="md-work-meta">
                      <span>{item.committee?.members?.length || 0} members</span>
                      <span>{item.committee?.hearings?.length || 0} recent hearings</span>
                      <span>{item.committee?.reports?.length || 0} reports</span>
                    </div>
                    {item.committee?.mandate ? <small>{item.committee.mandate}</small> : null}
                  </WorkItem>
                ))}
                {!committees.length && <EmptyState>No committee assignment found for this member.</EmptyState>}
              </div>
            </section>
          )}

          {active === "profile" && (
            <section className="ud-panel">
              <div className="ud-panel-head">
                <h2>Member Profile</h2>
                <span>{member.publicationStatus === "PUBLISHED" ? "Public profile" : statusLabel(member.publicationStatus)}</span>
              </div>
              <div className="md-profile">
                <img src={member.photoUrl || "/ktsha.webp"} alt={displayName}/>
                <div>
                  <h3>{displayName}</h3>
                  <p>{member.position || "Member"} · {member.party || "Party not set"}</p>
                  <dl>
                    <div><dt>Constituency</dt><dd>{member.constituency || "Not set"}</dd></div>
                    <div><dt>Email</dt><dd>{user.email}</dd></div>
                    <div><dt>Sponsored Bills</dt><dd>{metrics.bills || 0}</dd></div>
                    <div><dt>Sponsored Motions</dt><dd>{metrics.motions || 0}</dd></div>
                  </dl>
                  {member.biography ? <p className="md-profile-bio">{member.biography}</p> : null}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
