"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { HeroLegislationAnimation } from "@/components/hero-legislation-animation";
import { PowerSearch } from "@/components/power-search";
import { clientFetch, dateLabel, shortDateLabel, sponsorName, stageLabel, type Bill } from "@/lib/api";

const LatestBill = ({ num, title, sponsor, stage, updatedAt, href = "/bills" }) => (
  <a className="bill-row" href={href}>
    <img className="bill-seal" src="/ktsha.webp" alt="" loading="lazy" decoding="async"/>
    <div className="bill-row-body">
      <div className="bill-title">{num}: {title}</div>
      <div className="bill-meta">
        <span><Icon name="check" size={16}/>{stage}</span>
        <span className="bill-house"><Icon name="building" size={16}/> HOUSE</span>
        <span><Icon name="user" size={16}/>{sponsor}</span>
      </div>
      <div className="bill-updated">Last Updated: {dateLabel(updatedAt)}</div>
    </div>
  </a>
);

const MotionItem = ({ n, title, sponsor, when, status }) => (
  <div className="motion-item">
    <div className="motion-n mono">M/{n}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="motion-title">{title}</div>
      <div className="bill-meta">
        <span>{sponsor}</span>
        <span className="divider-dot"/>
        <span>{when}</span>
      </div>
    </div>
    <Status kind={status.toLowerCase()}>{stageLabel(status)}</Status>
  </div>
);

const useCountUp = (target: number, duration = 1100) => {
  const [count, setCount] = React.useState(0);
  React.useEffect(() => {
    if (target <= 0) return;
    let rafId: number;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) { rafId = requestAnimationFrame(step); }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);
  return count;
};

const StatItem = ({ n, label, icon }: { n: number; label: string; icon: string }) => {
  const count = useCountUp(n);
  return (
    <div className="stats-bar-item">
      <div className="stats-bar-icon"><Icon name={icon} size={16}/></div>
      <div className="stats-bar-n">{n > 0 ? count.toLocaleString("en-NG") : "—"}</div>
      <div className="stats-bar-label">{label}</div>
    </div>
  );
};

const StatsBar = ({ totalBills, passedBills, motions, members }: { totalBills: number; passedBills: number; motions: number; members: number }) => (
  <div className="stats-bar" aria-label="Assembly at a glance">
    <div className="stats-bar-inner">
      <StatItem n={totalBills} label="Bills Introduced" icon="doc"/>
      <StatItem n={passedBills} label="Bills Passed" icon="check"/>
      <StatItem n={motions} label="Motions Filed" icon="gavel"/>
      <StatItem n={members} label="Assembly Members" icon="users"/>
    </div>
  </div>
);

const HomeCtaStrip = () => (
  <div className="home-cta">
    <div className="home-cta-inner">
      <div className="home-cta-badge"><Icon name="shield" size={13}/> Open Government Initiative</div>
      <h2 className="home-cta-title serif">Follow every bill from introduction to assent</h2>
      <p className="home-cta-body">LegisTrack makes Katsina State Assembly records accessible to every citizen. Create a free account to save bills, receive notifications on key votes, and contact your representative directly.</p>
      <div className="home-cta-actions">
        <a href="/account" className="btn btn-gold">Create free account</a>
        <a href="/bills" className="btn home-cta-ghost">Browse all bills <Icon name="arrow" size={14}/></a>
      </div>
    </div>
  </div>
);

const CommitteeCard = ({ name, chair, bills, members, accent }) => (
  <a href="/committees" className="com-card card hover">
    <div className="com-accent" style={{ background: accent }}/>
    <div className="com-body">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
        <div className="com-name serif">{name}</div>
        <Icon name="chevR" size={16}/>
      </div>
      <div className="com-chair">Chair · <b>{chair}</b></div>
      <div className="com-stats">
        <span><b>{bills}</b> report{bills !== 1 ? "s" : ""}</span>
        <span className="divider-dot"/>
        <span><b>{members}</b> member{members !== 1 ? "s" : ""}</span>
      </div>
    </div>
  </a>
);

const Home = () => {
  const [metrics, setMetrics] = React.useState({ totalBills: 0, passedBills: 0, motions: 0, members: 0 });
  const [recentBills, setRecentBills] = React.useState<Bill[]>([]);
  const [motions, setMotions] = React.useState<any[]>([]);
  const [committees, setCommittees] = React.useState<any[]>([]);

  React.useEffect(() => {
    clientFetch<any>("/public/home").then((data) => {
      setMetrics({
        totalBills: data.metrics?.totalBills ?? 0,
        passedBills: data.metrics?.passedBills ?? 0,
        motions: data.metrics?.motions ?? 0,
        members: data.metrics?.members ?? 0,
      });
      if (data.recentBills?.length) setRecentBills(data.recentBills);
      if (data.recentMotions?.length) setMotions(data.recentMotions);
      if (data.featuredCommittees?.length) setCommittees(data.featuredCommittees.map((c, i) => ({
        name: c.name,
        chair: c.members?.find?.((m: any) => m.role === "Chair")?.member?.fullName || "Not recorded",
        bills: c.reports?.length || 0,
        members: c.members?.length || 0,
        accent: ["var(--green-700)", "var(--gold-500)", "var(--green-600)", "var(--green-900)"][i % 4],
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="page home-immersive">
      <TopStrip/>
      <Header active="home"/>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-copy">
              <h1 className="serif hero-title">
                Track Bills. Follow Motions. <span>Understand the Assembly.</span>
              </h1>
              <p className="hero-lead">
                Access structured, up-to-date information on bills, motions, committees, and members of the Katsina State House of Assembly in one place.
              </p>
            </div>
            <HeroLegislationAnimation/>
          </div>

          <div className="hero-search">
            <PowerSearch/>
            <div className="hero-scroll-hint" aria-hidden="true">
              <span>SCROLL DOWN</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3v14M4 11l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <StatsBar totalBills={metrics.totalBills} passedBills={metrics.passedBills} motions={metrics.motions} members={metrics.members}/>

      <main className="main">
        <div className="main-grid">
          <section className="card col-8">
            <div className="card-head">
              <div>
                <div className="ttl-xs">Latest Bills</div>
                <h2 className="serif">Recently introduced</h2>
              </div>
              <a className="head-link" href="/bills">View all <Icon name="arrow" size={13}/></a>
            </div>
            <div className="bills-list">
              {recentBills.length ? recentBills.slice(0, 6).map((bill) => (
                <LatestBill
                  key={bill.id}
                  href={`/bills/${bill.id}`}
                  num={bill.billNo}
                  title={bill.title}
                  sponsor={sponsorName(bill.sponsor)}
                  stage={stageLabel(bill.stage)}
                  updatedAt={bill.lastActionAt || bill.updatedAt}
                />
              )) : (
                <div className="ad-empty" style={{ padding: "32px 0" }}>
                  <Icon name="doc" size={28}/>
                  <p>No bills published yet.</p>
                </div>
              )}
            </div>
            <div className="card-foot">
              <a href="/bills" className="more">See all {metrics.totalBills > 0 ? metrics.totalBills.toLocaleString("en-NG") : ""} bills <Icon name="arrow" size={14}/></a>
            </div>
          </section>

          <aside className="card col-4">
            <div className="card-head">
              <div>
                <div className="ttl-xs">Recent Motions</div>
                <h2 className="serif">On the floor</h2>
              </div>
              <a className="head-link" href="/motions">View all <Icon name="arrow" size={13}/></a>
            </div>
            <div className="motions-list">
              {motions.length ? motions.map((motion: any, index) => (
                <MotionItem
                  key={motion.id || motion.reference || index}
                  n={(motion.reference || "").replace(/^M\//, "")}
                  title={motion.title}
                  sponsor={sponsorName(motion.sponsor)}
                  when={shortDateLabel(motion.movedAt || motion.updatedAt)}
                  status={motion.status || "PENDING"}
                />
              )) : (
                <div className="ad-empty" style={{ padding: "32px 0" }}>
                  <Icon name="gavel" size={24}/>
                  <p style={{ fontSize: 13 }}>No motions published yet.</p>
                </div>
              )}
            </div>
            <div className="card-foot">
              <a href="/motions" className="more">All motions <Icon name="arrow" size={14}/></a>
            </div>
          </aside>

          {committees.length > 0 && (
            <section className="col-12 committees-section">
              <div className="section-head">
                <div>
                  <div className="ttl-xs">Featured Committees</div>
                  <h2 className="serif" style={{ marginTop: 4 }}>Where the work gets done</h2>
                </div>
                <a className="more" href="/committees">All committees <Icon name="arrow" size={14}/></a>
              </div>
              <div className="committees-grid">
                {committees.map((committee) => (
                  <CommitteeCard key={committee.name} {...committee}/>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <HomeCtaStrip/>
      <Footer/>
    </div>
  );
};

export default Home;
