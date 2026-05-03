"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { API_URL, assemblyDisplayName, clientFetch } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const mediaSrc = (url: string) => url.startsWith("/") ? `${API_URL}${url}` : url;

const LEADERSHIP_RANK: Record<string, number> = {
  "speaker": 0,
  "house speaker": 0,
  "deputy speaker": 1,
  "majority leader": 2,
  "house leader": 2,
  "deputy majority leader": 3,
  "deputy house leader": 3,
  "minority leader": 4,
  "deputy minority leader": 5,
  "chief whip": 6,
  "deputy chief whip": 7,
  "deputy whip": 7,
};

function leaderRank(position?: string): number {
  if (!position) return Infinity;
  return LEADERSHIP_RANK[position.trim().toLowerCase()] ?? Infinity;
}

function isHouseLeader(position?: string) {
  return leaderRank(position) < Infinity;
}

const LeaderCheck = () => (
  <span className="leader-check" title="House leadership rank">
    <Icon name="check" size={11} stroke={3}/>
  </span>
);

function sortMembers(list: any[], sort: string) {
  return [...list].sort((a, b) => {
    if (sort === "name_desc") return b.fullName.localeCompare(a.fullName);
    if (sort === "constituency") return (a.constituency || "").localeCompare(b.constituency || "");
    return a.fullName.localeCompare(b.fullName);
  });
}

const MemberCard = ({ member, partyMap }: { member: any; partyMap: Record<string, any> }) => {
  const initials = member.fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((s: string) => s[0])
    .join("")
    .toUpperCase();

  const displayName = `${member.title ? `${member.title} ` : ""}${member.fullName}`;
  const party = member.party ? partyMap[member.party] : null;
  const leader = isHouseLeader(member.position);

  return (
    <a href={`/members/${member.id}`} className="mb-card card hover">
      <div className="mb-inner">
        <div className="mb-body">
          <div className="mb-avatar">
            {member.photoUrl
              ? <img src={mediaSrc(member.photoUrl)} alt="" loading="lazy" decoding="async"/>
              : initials}
          </div>
          <div className="mb-info">
            <div className="mb-name">{displayName}</div>
            {member.position && (
              <div className="mb-role">
                {leader && <LeaderCheck/>}{member.position}
              </div>
            )}
          </div>
        </div>
        <div className="mb-footer">
          <div className="mb-meta">
            {member.constituency && (
              <span className="mb-const">
                <Icon name="pin" size={12}/> {member.constituency}
              </span>
            )}
            {member.party && (
              <span className="chip" style={{
                fontSize: 11,
                padding: "1px 8px",
                ...(party?.color ? {
                  background: `${party.color}22`,
                  color: party.color,
                  border: `1px solid ${party.color}44`
                } : {})
              }}>
                {party?.logoUrl && (
                  <img src={mediaSrc(party.logoUrl)} alt="" style={{ height: 12, width: 12, objectFit: "contain", marginRight: 4, verticalAlign: "middle" }}/>
                )}
                {member.party}
              </span>
            )}
          </div>
          <div className="mb-seal">
            <Icon name="building" size={16}/>
          </div>
        </div>
      </div>
    </a>
  );
};

const Members = () => {
  const { t } = useI18n();
  const [members, setMembers] = React.useState<any[]>([]);
  const [parties, setParties] = React.useState<any[]>([]);
  const [assembly, setAssembly] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [q, setQ] = React.useState("");
  const [party, setParty] = React.useState("All");
  const [sort, setSort] = React.useState("name_asc");

  const SORTS = [
    { v: "name_asc", l: t("members.sort.nameAsc") },
    { v: "name_desc", l: t("members.sort.nameDesc") },
    { v: "constituency", l: t("members.sort.constituency") },
  ];

  React.useEffect(() => {
    Promise.all([
      clientFetch<any[]>("/public/members"),
      clientFetch<any[]>("/public/parties").catch(() => []),
      clientFetch<any>("/public/home").catch(() => null)
    ])
      .then(([m, p, home]) => { setMembers(m); setParties(p); setAssembly(home?.assembly); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const partyMap: Record<string, any> = React.useMemo(
    () => Object.fromEntries(parties.map(p => [p.acronym, p])),
    [parties]
  );

  const partyOptions = ["All", ...parties.map(p => p.acronym)];

  const filtered = sortMembers(
    members.filter(m => {
      const matchQ = q === "" ||
        m.fullName.toLowerCase().includes(q.toLowerCase()) ||
        (m.constituency || "").toLowerCase().includes(q.toLowerCase()) ||
        (m.position || "").toLowerCase().includes(q.toLowerCase());
      const matchParty = party === "All" || m.party === party;
      return matchQ && matchParty;
    }),
    sort
  );

  const hasFilter = q !== "" || party !== "All";

  const principals = filtered
    .filter(m => isHouseLeader(m.position))
    .sort((a, b) => leaderRank(a.position) - leaderRank(b.position));
  const others = filtered.filter(m => !isHouseLeader(m.position));

  return (
    <div className="page">
      <TopStrip/>
      <Header active="members"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("members.title")}</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("members.title")}</h1>
              <p className="pg-sub">
                {members.length} {members.length !== 1 ? t("members.memberPlural") : t("members.memberSingular")} · Katsina State House of Assembly, {assemblyDisplayName(assembly)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="mb-main">
        <div className="mb-bar card">
          <div className="search" style={{ flex: "1 1 240px" }}>
            <Icon name="search" size={16}/>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={t("members.searchPlaceholder")}
            />
          </div>

          <select
            className="mb-select"
            value={party}
            onChange={e => setParty(e.target.value)}
          >
            {partyOptions.map(p => (
              <option key={p} value={p}>{p === "All" ? t("members.allParties") : p}</option>
            ))}
          </select>

          <select
            className="mb-select"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            {SORTS.map(s => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>

          {hasFilter && (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 13, padding: "7px 14px", whiteSpace: "nowrap" }}
              onClick={() => { setQ(""); setParty("All"); }}
            >
              {t("members.clearFilters")}
            </button>
          )}

          <span className="mb-count">{filtered.length} {t("bills.of")} {members.length}</span>
        </div>

        {loading ? (
          <div className="ad-empty" style={{ padding: "60px 0" }}>
            <Icon name="clock" size={32}/><p>{t("members.loading")}</p>
          </div>
        ) : filtered.length ? (
          <>
            {principals.length > 0 && (
              <div className="mb-group">
                <h2 className="mb-group-label">{t("members.principalOfficers")}</h2>
                <div className="mb-grid">
                  {principals.map(m => <MemberCard key={m.id} member={m} partyMap={partyMap}/>)}
                </div>
              </div>
            )}
            {others.length > 0 && (
              <div className="mb-group">
                {principals.length > 0 && <h2 className="mb-group-label">{t("members.otherMembers")}</h2>}
                <div className="mb-grid">
                  {others.map(m => <MemberCard key={m.id} member={m} partyMap={partyMap}/>)}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="ad-empty" style={{ padding: "60px 0" }}>
            <Icon name="users" size={32}/>
            <p>{hasFilter ? t("members.noMatch") : t("members.nonePublished")}</p>
          </div>
        )}
      </main>

      <Footer/>
    </div>
  );
};

export default Members;
