"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { HeroLegislationAnimation } from "@/components/hero-legislation-animation";
import { PowerSearch } from "@/components/power-search";
import { clientFetch, dateLabel, shortDateLabel, sponsorName, type Bill } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const LatestBill = ({ num, title, sponsor, stage, updatedAt, href = "/bills" }) => {
  const { t } = useI18n();
  return (
    <a className="bill-row" href={href}>
      <img className="bill-seal" src="/ktsha.webp" alt="" loading="lazy" decoding="async"/>
      <div className="bill-row-body">
        <div className="bill-title">{num}: {title}</div>
        <div className="bill-meta">
          <span><Icon name="check" size={16}/>{stage}</span>
          <span className="bill-house"><Icon name="building" size={16}/> {t("home.house")}</span>
          <span><Icon name="user" size={16}/>{sponsor}</span>
        </div>
        <div className="bill-updated">{t("home.lastUpdated")} {dateLabel(updatedAt)}</div>
      </div>
    </a>
  );
};

const MotionItem = ({ n, title, sponsor, when, status }) => {
  const { t } = useI18n();
  const stageKey = `stage.${status}` as Parameters<typeof t>[0];
  return (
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
      <Status kind={status.toLowerCase()}>{t(stageKey)}</Status>
    </div>
  );
};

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

const StatsBar = ({ totalBills, passedBills, motions, members }: { totalBills: number; passedBills: number; motions: number; members: number }) => {
  const { t } = useI18n();
  return (
    <div className="stats-bar" aria-label="Assembly at a glance">
      <div className="stats-bar-inner">
        <StatItem n={totalBills} label={t("home.billsIntroduced")} icon="doc"/>
        <StatItem n={passedBills} label={t("home.billsPassed")} icon="check"/>
        <StatItem n={motions} label={t("home.motionsFiled")} icon="gavel"/>
        <StatItem n={members} label={t("home.assemblyMembers")} icon="users"/>
      </div>
    </div>
  );
};

const HomeCtaStrip = () => {
  const { t } = useI18n();
  return (
    <div className="home-cta">
      <div className="home-cta-inner">
        <div className="home-cta-badge"><Icon name="shield" size={13}/> {t("home.cta.badge")}</div>
        <h2 className="home-cta-title serif">{t("home.cta.title")}</h2>
        <p className="home-cta-body">{t("home.cta.body")}</p>
        <div className="home-cta-actions">
          <a href="/account" className="btn btn-gold">{t("home.cta.createAccount")}</a>
          <a href="/bills" className="btn home-cta-ghost">{t("home.cta.browseAll")} <Icon name="arrow" size={14}/></a>
        </div>
      </div>
    </div>
  );
};

const CommitteeCard = ({ name, chair, bills, members, accent }) => {
  const { t } = useI18n();
  return (
    <a href="/committees" className="com-card card hover">
      <div className="com-accent" style={{ background: accent }}/>
      <div className="com-body">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
          <div className="com-name serif">{name}</div>
          <Icon name="chevR" size={16}/>
        </div>
        <div className="com-chair">{t("home.committee.chair")} · <b>{chair}</b></div>
        <div className="com-stats">
          <span><b>{bills}</b> {t(bills !== 1 ? "home.committee.reports" : "home.committee.report")}</span>
          <span className="divider-dot"/>
          <span><b>{members}</b> {t(members !== 1 ? "home.committee.members" : "home.committee.member")}</span>
        </div>
      </div>
    </a>
  );
};

const Home = () => {
  const { t } = useI18n();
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
                {t("home.heroTitle")} <span>{t("home.heroTitleSpan")}</span>
              </h1>
              <p className="hero-lead">{t("home.heroLead")}</p>
            </div>
            <HeroLegislationAnimation/>
          </div>

          <div className="hero-search">
            <PowerSearch/>
            <div className="hero-scroll-hint" aria-hidden="true">
              <span>{t("home.scrollDown")}</span>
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
                <div className="ttl-xs">{t("home.latestBills")}</div>
                <h2 className="serif">{t("home.recentlyIntroduced")}</h2>
              </div>
              <a className="head-link" href="/bills">{t("home.viewAll")} <Icon name="arrow" size={13}/></a>
            </div>
            <div className="bills-list">
              {recentBills.length ? recentBills.slice(0, 6).map((bill) => (
                <LatestBill
                  key={bill.id}
                  href={`/bills/${bill.id}`}
                  num={bill.billNo}
                  title={bill.title}
                  sponsor={sponsorName(bill.sponsor)}
                  stage={t(`stage.${bill.stage}` as Parameters<typeof t>[0])}
                  updatedAt={bill.lastActionAt || bill.updatedAt}
                />
              )) : (
                <div className="ad-empty" style={{ padding: "32px 0" }}>
                  <Icon name="doc" size={28}/>
                  <p>{t("home.noBillsYet")}</p>
                </div>
              )}
            </div>
            <div className="card-foot">
              <a href="/bills" className="more">
                {t("home.seeAll")} {metrics.totalBills > 0 ? metrics.totalBills.toLocaleString("en-NG") : ""} {t("home.billsSuffix")} <Icon name="arrow" size={14}/>
              </a>
            </div>
          </section>

          <aside className="card col-4">
            <div className="card-head">
              <div>
                <div className="ttl-xs">{t("home.recentMotions")}</div>
                <h2 className="serif">{t("home.onTheFloor")}</h2>
              </div>
              <a className="head-link" href="/motions">{t("home.viewAll")} <Icon name="arrow" size={13}/></a>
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
                  <p style={{ fontSize: 13 }}>{t("home.noMotionsYet")}</p>
                </div>
              )}
            </div>
            <div className="card-foot">
              <a href="/motions" className="more">{t("home.allMotions")} <Icon name="arrow" size={14}/></a>
            </div>
          </aside>

          {committees.length > 0 && (
            <section className="col-12 committees-section">
              <div className="section-head">
                <div>
                  <div className="ttl-xs">{t("home.featuredCommittees")}</div>
                  <h2 className="serif" style={{ marginTop: 4 }}>{t("home.whereWorkGetsDone")}</h2>
                </div>
                <a className="more" href="/committees">{t("home.allCommittees")} <Icon name="arrow" size={14}/></a>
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
