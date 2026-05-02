"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { billStatusKind, clientFetch, dateLabel, sponsorName, stageLabel, type Bill } from "@/lib/api";

const FilterGroup = ({ label, options, active, onChange }) => (
  <div className="f-group">
    <div className="ttl-xs">{label}</div>
    <div className="f-options">
      {options.map(o => (
        <label key={o} className={`f-opt ${active.includes(o) ? "on" : ""}`}>
          <input type="checkbox" checked={active.includes(o)} onChange={() => onChange(o)}/>
          <span>{o}</span>
        </label>
      ))}
    </div>
  </div>
);

const CATEGORIES = ["Health","Education","Infrastructure","Agriculture","Finance","Security","Governance","Technology","Social Welfare","Administration","Environment","Justice","Other"];

const BillListItem = ({ bill }) => (
  <a className="bill-row bl-bill-row" href={`/bills/${bill.id}`}>
    <img className="bill-seal" src="/ktsha.webp" alt="" loading="lazy" decoding="async"/>
    <div className="bill-row-body">
      <div className="bill-title">{bill.num}: {bill.title}</div>
      <div className="bill-meta">
        <span><Icon name="check" size={16}/>{bill.stage}</span>
        <span className="bill-house"><Icon name="building" size={16}/> HOUSE</span>
        <span><Icon name="user" size={16}/>{bill.sponsor}</span>
        <Status kind={bill.status.toLowerCase()}>{bill.status}</Status>
      </div>
      <div className="bill-updated">Last Updated: {bill.updatedAt}</div>
    </div>
  </a>
);

const BillsList = () => {
  const [statusFilter, setStatusFilter] = React.useState<string[]>([]);
  const [category, setCategory] = React.useState<string[]>([]);
  const [q, setQ] = React.useState("");
  const [bills, setBills] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const toggle = (list: string[], setList: (v: string[]) => void) => (v: string) =>
    setList(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

  React.useEffect(() => {
    clientFetch<Bill[]>("/public/bills").then((data) => {
      setBills(data.map((bill) => ({
        id: bill.id,
        num: bill.billNo,
        title: bill.title,
        sponsor: sponsorName(bill.sponsor),
        category: bill.category || "General",
        status: billStatusKind(bill.stage),
        stage: stageLabel(bill.stage),
        date: dateLabel(bill.introducedAt || bill.createdAt || bill.updatedAt),
        updatedAt: dateLabel(bill.lastActionAt || bill.updatedAt),
      })));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = bills.filter(b =>
    (statusFilter.length === 0 || statusFilter.includes(b.status)) &&
    (category.length === 0 || category.includes(b.category)) &&
    (q === "" || b.title.toLowerCase().includes(q.toLowerCase()) || b.num.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="page">
      <TopStrip/>
      <Header active="bills"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>Bills</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">Bills</h1>
              <p className="pg-sub">{bills.length.toLocaleString()} bills · sorted by most recent.</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost"><Icon name="download" size={16}/> Export CSV</button>
              <button className="btn btn-gold"><Icon name="bell" size={16}/> Subscribe</button>
            </div>
          </div>
        </div>
      </div>

      <main className="bl-layout">
        <aside className="bl-side">
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 600, color: "var(--green-900)" }}>Filters</div>
              <button className="bl-clear" onClick={() => { setStatusFilter([]); setCategory([]); }}>Clear all</button>
            </div>
            <FilterGroup label="Status" options={["Draft","Pending","Committee","Passed","Assented","Rejected"]} active={statusFilter} onChange={toggle(statusFilter, setStatusFilter)}/>
            <FilterGroup label="Category" options={CATEGORIES} active={category} onChange={toggle(category, setCategory)}/>
          </div>
        </aside>

        <section className="bl-main">
          <div className="bl-toolbar card">
            <div className="search" style={{ flex: 1, border: "none", padding: "8px 12px", background: "transparent"}}>
              <Icon name="search" size={16}/>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search bills by title or number…"/>
            </div>
            <div className="bl-sep"/>
          </div>

          {(statusFilter.length > 0 || category.length > 0) && (
            <div className="bl-chips">
              {statusFilter.map(s => <span key={s} className="chip">{s} <span className="x" onClick={() => setStatusFilter(statusFilter.filter(x => x !== s))} style={{cursor:"pointer"}}>×</span></span>)}
              {category.map(c => <span key={c} className="chip">{c} <span className="x" onClick={() => setCategory(category.filter(x => x !== c))} style={{cursor:"pointer"}}>×</span></span>)}
            </div>
          )}

          {loading ? (
            <div className="ad-empty" style={{ padding: "60px 0" }}><Icon name="clock" size={32}/><p>Loading bills…</p></div>
          ) : (
            <div className="bills-list bl-list-card card">
              {filtered.map(b => <BillListItem key={b.id} bill={b}/>)}
              {!filtered.length && (
                <div className="ad-empty" style={{ padding: "60px 0", gridColumn: "1 / -1" }}>
                  <Icon name="doc" size={28}/>
                  <p>{q || statusFilter.length || category.length ? "No bills match your filters." : "No bills published yet."}</p>
                </div>
              )}
            </div>
          )}

          {!loading && (
            <div className="bl-pager">
              <div style={{ color: "var(--ink-500)", fontSize: 13 }}>Showing {filtered.length} of {bills.length}</div>
            </div>
          )}
        </section>
      </main>

      <Footer/>
    </div>
  );
};

export default BillsList;
