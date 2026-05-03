"use client";

/* Shared page chrome: TopStrip, Header, Footer, common UI bits */
import Link from "next/link";
import * as React from "react";
import { AssemblySwitcher } from "./assembly-switcher";
import { getPublicToken, getPublicUser, publicAccountFetch, PUBLIC_SESSION_EVENT, type PublicUser } from "../lib/public-account";
import { getMemberUser, MEMBER_SESSION_EVENT, type MemberUser } from "../lib/member-account";
import { useI18n } from "../lib/i18n";

export const Icon = ({ name, size = 18, stroke = 1.75 }) => {
  const common: any = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
    bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/><path d="M10 21a2 2 0 0 0 4 0"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    arrowDown: <><path d="M6 9l6 6 6-6"/></>,
    filter: <><path d="M4 5h16l-6 8v5l-4 2v-7Z"/></>,
    download: <><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/></>,
    doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>,
    check: <><path d="m5 12 5 5L20 7"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    vote: <><path d="M3 10l9-6 9 6v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2Z"/></>,
    gavel: <><path d="m14 3 7 7-3 3-7-7Z"/><path d="m9 9 6 6-4 4-6-6Z"/><path d="M3 21h10"/></>,
    users: <><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3 3-5 7-5s7 2 7 5"/><path d="M17 14c2.5 0 5 1.5 5 4"/></>,
    pie: <><path d="M12 3v9h9"/><path d="M21 12a9 9 0 1 1-9-9"/></>,
    link: <><path d="M10 14a4 4 0 0 1 0-6l3-3a4 4 0 0 1 6 6l-1.5 1.5"/><path d="M14 10a4 4 0 0 1 0 6l-3 3a4 4 0 0 1-6-6L6.5 11.5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    pin: <><path d="M12 2v4M4 22l6-6m2-12 6 6-8 4-4-4Z"/></>,
    chevR: <><path d="m9 6 6 6-6 6"/></>,
    building: <><path d="M3 21h18M6 21V7l6-4 6 4v14M9 21v-4h6v4M9 9h1m4 0h1M9 13h1m4 0h1"/></>,
    pencil: <><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></>,
    eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
    x: <><path d="M18 6 6 18M6 6l12 12"/></>,
    home: <><path d="M3 11 12 3l9 8"/><path d="M5 10v11h14V10"/><path d="M9 21v-6h6v6"/></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    alert: <><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 17h.01"/></>,
    more: <><path d="M5 12h.01M12 12h.01M19 12h.01"/></>,
    language: <><path d="M5 8h10"/><path d="M9 4v4"/><path d="M11 8c-.8 4-3.2 6.6-6 8"/><path d="M6.5 11c1.1 2 2.7 3.6 5.5 5"/><path d="M13 20l4-9 4 9"/><path d="M14.5 17h5"/></>,
    loader: <><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></>,
    star:   <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
};

export const TopStrip = () => {
  const { language, setLanguage, t } = useI18n();

  return (
    <div className="topbar-strip">
      <div className="inner">
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <AssemblySwitcher/>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <label className="language-switcher">
            <span className="language-switcher-icon" aria-hidden="true"><Icon name="language" size={16}/></span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as "en" | "ha")}
              aria-label={t("language.label")}
            >
              <option value="en">{t("language.english")}</option>
              <option value="ha">{t("language.hausa")}</option>
            </select>
          </label>
          <span style={{ opacity: .4 }}>|</span>
          <Link href="/accessibility" style={{ opacity: .8 }}>{t("chrome.accessibility")}</Link>
          <span style={{ opacity: .4 }}>|</span>
          <Link href="/contact" style={{ opacity: .8 }}>{t("chrome.contact")}</Link>
        </div>
      </div>
    </div>
  );
};

export const Header = ({ active = "home" }) => {
  const { t } = useI18n();
  const [publicUser, setPublicUser] = React.useState<PublicUser | null>(null);
  const [memberUser, setMemberUser] = React.useState<MemberUser | null>(null);
  const [notificationCount, setNotificationCount] = React.useState(0);

  const refreshPublicSession = React.useCallback(() => {
    const user = getPublicUser();
    const member = getMemberUser();
    setPublicUser(user);
    setMemberUser(member);

    if (!user || !getPublicToken()) {
      setNotificationCount(0);
      return;
    }

    Promise.all([
      publicAccountFetch<Array<{ status?: string; replies?: Array<{ authorType?: string }> }>>("/messages").catch(() => []),
      publicAccountFetch<Array<{ readAt?: string | null }>>("/notifications").catch(() => [])
    ])
      .then(([messages, notifications]) => {
        const count = messages.filter((message) => {
          const latestReply = message.replies?.[0];
          return latestReply?.authorType && latestReply.authorType !== "PUBLIC_ACCOUNT";
        }).length + notifications.filter((item) => !item.readAt).length;
        setNotificationCount(count);
      })
      .catch(() => setNotificationCount(0));
  }, []);

  React.useEffect(() => {
    refreshPublicSession();
    window.addEventListener("storage", refreshPublicSession);
    window.addEventListener(PUBLIC_SESSION_EVENT, refreshPublicSession);
    window.addEventListener(MEMBER_SESSION_EVENT, refreshPublicSession);
    return () => {
      window.removeEventListener("storage", refreshPublicSession);
      window.removeEventListener(PUBLIC_SESSION_EVENT, refreshPublicSession);
      window.removeEventListener(MEMBER_SESSION_EVENT, refreshPublicSession);
    };
  }, [refreshPublicSession]);

  const items = [
    { id: "home", label: t("nav.home"), href: "/" },
    { id: "bills", label: t("nav.bills"), href: "/bills" },
    { id: "motions", label: t("nav.motions"), href: "/motions" },
    { id: "members", label: t("nav.members"), href: "/members" },
    { id: "committees", label: t("nav.committees"), href: "/committees" },
    { id: "hearings", label: t("nav.hearings"), href: "/hearings" },
    { id: "calendar", label: t("nav.calendar"), href: "/calendar" },
    { id: "analytics", label: t("nav.analytics"), href: "/analytics" },
  ];
  return (
    <header className="header">
      <div className="inner">
        <Link className="brand" href="/" prefetch>
          <img src="/ktsha.webp" alt="Katsina State Government" loading="eager" decoding="async" fetchPriority="high"/>
          <div className="names">
            <div className="name-1">{t("brand.title")}</div>
            <div className="name-2">{t("brand.subtitle")}</div>
          </div>
        </Link>
        <nav className="nav">
          {items.map(it => (
            <Link key={it.id} href={it.href} prefetch className={active === it.id ? "active" : ""}>{it.label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="icon-btn" href="/search" aria-label={t("chrome.search")} prefetch><Icon name="search"/></Link>
          <Link
            className={`icon-btn notify-btn${notificationCount > 0 ? " has-notifications" : ""}`}
            href="/account"
            prefetch
            aria-label={notificationCount > 0 ? `${notificationCount} ${t("chrome.notifications")}` : t("chrome.notifications")}
          >
            <Icon name="bell"/>
            {notificationCount > 0 ? (
              <span className="notification-dot">{notificationCount > 9 ? "9+" : notificationCount}</span>
            ) : null}
          </Link>
          <Link className="btn btn-ghost account-link" href={memberUser ? "/member-dashboard" : "/account"} prefetch style={{ padding: "8px 14px" }}>
            {publicUser?.name ? publicUser.name.split(" ")[0] : memberUser?.name ? memberUser.name.split(" ")[0] : t("chrome.signIn")}
          </Link>
        </div>
      </div>
    </header>
  );
};

export const Footer = () => {
  const { t } = useI18n();

  return (
    <footer className="footer">
      <div className="inner">
        <div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
            <img src="/ktsha.webp" alt="" style={{ width: 40, height: 40 }}/>
            <div>
              <div style={{ fontFamily: "var(--font-serif)", color: "#fff", fontSize: 18 }}>{t("brand.title")}</div>
              <div style={{ fontSize: 12, color: "#9FB8A7", marginTop: 2 }}>{t("footer.tagline")}</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "#A4BFAC", maxWidth: 380, lineHeight: 1.6 }}>
            {t("footer.description")}
          </p>
        </div>
        <div>
          <h4>{t("footer.explore")}</h4>
          <Link href="/bills" prefetch>{t("nav.bills")}</Link>
          <Link href="/motions" prefetch>{t("nav.motions")}</Link>
          <Link href="/committees" prefetch>{t("nav.committees")}</Link>
          <Link href="/members" prefetch>{t("nav.members")}</Link>
          <Link href="/documents" prefetch>{t("nav.documents")}</Link>
          <Link href="/analytics" prefetch>{t("nav.analytics")}</Link>
        </div>
        <div>
          <h4>{t("footer.transparency")}</h4>
          <Link href="/calendar" prefetch>{t("footer.sittingCalendar")}</Link>
          <a href="#">{t("footer.hansardArchive")}</a>
          <a href="#">{t("footer.openData")}</a>
          <a href="#">{t("footer.foiRequests")}</a>
        </div>
        <div>
          <h4>{t("chrome.contact")}</h4>
          <a href="#">{t("footer.visitAssembly")}</a>
          <Link href="/members" prefetch>{t("footer.writeMember")}</Link>
          <Link href="/contact" prefetch>{t("footer.pressOffice")}</Link>
          <Link href="/accessibility" prefetch>{t("chrome.accessibility")}</Link>
        </div>
      </div>
      <div className="footer-bar">
        <div>© {t("footer.copyright")}</div>
      </div>
    </footer>
  );
};

export const Status = ({ kind, children }) => {
  const map = {
    passed: "b-passed", pending: "b-pending", committee: "b-committee",
    draft: "b-draft", rejected: "b-rejected", assented: "b-assented",
    adopted: "b-passed", proposed: "b-draft", debated: "b-committee",
  };
  return <span className={`badge ${map[kind] || "b-draft"}`}>{children}</span>;
};
