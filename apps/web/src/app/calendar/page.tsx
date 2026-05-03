"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const statusKind = (status?: string) => status === "HELD" ? "passed" : status === "CANCELLED" ? "rejected" : status === "POSTPONED" ? "committee" : "pending";
const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthBounds(month: Date) {
  const from = new Date(month.getFullYear(), month.getMonth(), 1);
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59);
  return { from, to };
}

function isoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function sameDate(a?: string | null, b?: Date) {
  if (!a || !b) return false;
  const date = new Date(a);
  return date.getFullYear() === b.getFullYear() && date.getMonth() === b.getMonth() && date.getDate() === b.getDate();
}

function formatMonth(value: Date) {
  return new Intl.DateTimeFormat("en-NG", { month: "long", year: "numeric" }).format(value);
}

export default function SittingCalendarPage() {
  const { t } = useI18n();
  const [month, setMonth] = React.useState(() => new Date());
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const { from, to } = monthBounds(month);
    setLoading(true);
    clientFetch<any[]>(`/public/calendar?from=${isoDate(from)}&to=${isoDate(to)}`)
      .then(setSessions)
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, [month]);

  const days = React.useMemo(() => {
    const { from, to } = monthBounds(month);
    const firstOffset = from.getDay();
    const count = to.getDate();
    return [
      ...Array.from({ length: firstOffset }, () => null),
      ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))
    ];
  }, [month]);

  const visibleSessions = selectedDate
    ? sessions.filter((session) => sameDate(session.calendarDate || session.scheduledAt || session.heldAt, selectedDate))
    : sessions;

  const nextMonth = (step: number) => setMonth(current => new Date(current.getFullYear(), current.getMonth() + step, 1));

  return (
    <div className="page">
      <TopStrip/>
      <Header active="calendar"/>
      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("calendar.title")}</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("calendar.title")}</h1>
              <p className="pg-sub">{t("calendar.sub")}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="calendar-main">
        <section className="calendar-shell card">
          <div className="calendar-toolbar">
            <button className="icon-btn" onClick={() => nextMonth(-1)} aria-label="Previous month"><Icon name="chevR" size={16}/></button>
            <h2>{formatMonth(month)}</h2>
            <button className="icon-btn" onClick={() => nextMonth(1)} aria-label="Next month"><Icon name="chevR" size={16}/></button>
          </div>
          <div className="calendar-grid">
            {weekday.map(day => <div key={day} className="calendar-weekday">{day}</div>)}
            {days.map((day, index) => {
              const items = day ? sessions.filter((session) => sameDate(session.calendarDate || session.scheduledAt || session.heldAt, day)) : [];
              const selected = day && selectedDate && sameDate(day.toISOString(), selectedDate);
              return (
                <button
                  key={day ? day.toISOString() : `blank-${index}`}
                  type="button"
                  className={`calendar-day${!day ? " blank" : ""}${items.length ? " has-session" : ""}${selected ? " selected" : ""}`}
                  onClick={() => day && setSelectedDate(selected ? null : day)}
                  disabled={!day}
                >
                  {day && <span className="calendar-day-number">{day.getDate()}</span>}
                  {items.slice(0, 2).map(item => <span key={item.id} className="calendar-dot">{item.sittingNo}</span>)}
                </button>
              );
            })}
          </div>
        </section>

        <aside className="calendar-list card">
          <div className="card-head">
            <div>
              <div className="ttl-xs">{selectedDate ? dateLabel(selectedDate.toISOString()) : t("calendar.publishedSittings")}</div>
              <h2 className="serif">{selectedDate ? t("calendar.selectedDate") : t("calendar.thisMonth")}</h2>
            </div>
            {selectedDate && <button className="head-link" onClick={() => setSelectedDate(null)}>{t("calendar.clear")}</button>}
          </div>
          <div className="calendar-session-list">
            {loading ? (
              <div className="ad-empty"><Icon name="clock" size={28}/><p>{t("calendar.loading")}</p></div>
            ) : visibleSessions.length ? visibleSessions.map(session => {
              const stageKey = `stage.${session.status}` as Parameters<typeof t>[0];
              return (
                <a href={`/calendar/${session.id}`} key={session.id} className="calendar-session">
                  <div>
                    <div className="calendar-session-date">{dateLabel(session.calendarDate || session.scheduledAt || session.heldAt)}</div>
                    <h3>{session.title}</h3>
                    <p>{session.sittingNo} · {session.venue || t("calendar.venueToBeAnnounced")}</p>
                    <div className="hearing-meta">
                      <span>{session.relatedBills?.length || 0} {session.relatedBills?.length === 1 ? t("calendar.billSingular") : t("calendar.billPlural")}</span>
                      <span>{session.relatedMotions?.length || 0} {session.relatedMotions?.length === 1 ? t("calendar.motionSingular") : t("calendar.motionPlural")}</span>
                      <span>{session.documents?.length || 0} {session.documents?.length === 1 ? t("calendar.documentSingular") : t("calendar.documentPlural")}</span>
                    </div>
                  </div>
                  <Status kind={statusKind(session.status)}>{t(stageKey)}</Status>
                </a>
              );
            }) : (
              <div className="ad-empty"><Icon name="calendar" size={28}/><p>{t("calendar.noSittings")}</p></div>
            )}
          </div>
        </aside>
      </main>
      <Footer/>
    </div>
  );
}
