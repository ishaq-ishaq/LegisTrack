"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const kind = (status?: string) => status === "CONCLUDED" ? "passed" : status === "CANCELLED" ? "rejected" : status === "ONGOING" ? "committee" : "pending";

export default function HearingsPage() {
  const { t } = useI18n();
  const [hearings, setHearings] = React.useState<any[]>([]);
  const [filter, setFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any[]>("/public/hearings").then(setHearings).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = hearings.filter((h) => filter === "all" || h.status === filter);

  return (
    <div className="page">
      <TopStrip/>
      <Header active="hearings"/>
      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("hearings.title")}</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("hearings.title")}</h1>
              <p className="pg-sub">{t("hearings.sub")}</p>
            </div>
          </div>
        </div>
      </div>
      <main className="hearings-main">
        <div className="mo-tabs">
          {["all", "SCHEDULED", "ONGOING", "CONCLUDED"].map(item => {
            const stageKey = `stage.${item}` as Parameters<typeof t>[0];
            return (
              <button key={item} className={`mo-tab ${filter === item ? "on" : ""}`} onClick={() => setFilter(item)}>
                {item === "all" ? t("hearings.tabAll") : t(stageKey)}
              </button>
            );
          })}
        </div>
        {loading ? (
          <div className="ad-empty"><Icon name="clock" size={32}/><p>{t("hearings.loading")}</p></div>
        ) : (
          <div className="hearing-list">
            {filtered.map(h => {
              const stageKey = `stage.${h.status}` as Parameters<typeof t>[0];
              return (
                <a href={`/hearings/${h.id}`} key={h.id} className="hearing-card card">
                  <div className="hearing-date">
                    <Icon name="calendar" size={20}/>
                    <span>{dateLabel(h.startsAt)}</span>
                  </div>
                  <div>
                    <h2>{h.title}</h2>
                    <p>{h.committee?.name || "Committee"} · {h.venue || t("hearings.venueToBeAnnounced")}</p>
                    <div className="hearing-meta">
                      {h.bill && <span>{h.bill.billNo}</span>}
                      {h.motion && <span>{h.motion.reference}</span>}
                      <span>{h._count?.submissions || 0} {h._count?.submissions === 1 ? t("hearings.submissionSingular") : t("hearings.submissionPlural")}</span>
                    </div>
                  </div>
                  <Status kind={kind(h.status)}>{t(stageKey)}</Status>
                </a>
              );
            })}
            {!filtered.length && <div className="ad-empty"><Icon name="calendar" size={32}/><p>{t("hearings.noMatch")}</p></div>}
          </div>
        )}
      </main>
      <Footer/>
    </div>
  );
}
