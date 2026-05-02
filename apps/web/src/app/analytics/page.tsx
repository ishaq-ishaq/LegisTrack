"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { assemblyDisplayName, clientFetch } from "@/lib/api";

const DonutChart = ({ passed, pending, total }: { passed: number; pending: number; total: number }) => {
  const size = 180;
  const r = size / 2 - 20;
  const c = 2 * Math.PI * r;
  const other = Math.max(0, total - passed - pending);
  const segs = [
    { v: passed, color: "var(--green-700)" },
    { v: pending, color: "var(--gold-500)" },
    { v: other, color: "var(--err)" },
  ];
  let offset = 0;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--line)" strokeWidth="18"/>
      {total > 0 && segs.map((s, i) => {
        const len = (s.v / total) * c;
        const dash = `${len} ${c - len}`;
        const el = <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={s.color} strokeWidth="18" strokeDasharray={dash} strokeDashoffset={-offset} strokeLinecap="butt"/>;
        offset += len;
        return el;
      })}
      <text x={size/2} y={size/2 + 6} textAnchor="middle" fontSize="28" fontFamily="var(--font-serif)" fill="var(--green-900)" transform={`rotate(90 ${size/2} ${size/2})`}>{total}</text>
    </svg>
  );
};

const Analytics = () => {
  const [metrics, setMetrics] = React.useState<any>(null);
  const [assembly, setAssembly] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any>("/public/home").then((data) => {
      setMetrics(data.metrics);
      setAssembly(data.assembly);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const total = metrics?.totalBills || 0;
  const passed = metrics?.passedBills || 0;
  const active = metrics?.activeBills || 0;
  const motions = metrics?.motions || 0;
  const members = metrics?.members || 0;
  const committees = metrics?.committees || 0;

  return (
    <div className="page">
      <TopStrip/>
      <Header active="analytics"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>Analytics</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">Legislative Analytics</h1>
              <p className="pg-sub">{assemblyDisplayName(assembly)} at a glance · updated daily.</p>
            </div>
          </div>
        </div>
      </div>

      <main className="an-main">
        {loading ? (
          <div className="ad-empty" style={{ paddingTop: 80 }}><Icon name="clock" size={36}/><p>Loading analytics…</p></div>
        ) : (
          <>
            <div className="an-kpis">
              {[
                { n: total.toLocaleString("en-NG"), l: "Total bills", s: "All published records" },
                { n: passed.toLocaleString("en-NG"), l: "Passed", s: `${total > 0 ? Math.round((passed / total) * 100) : 0}% of introduced` },
                { n: active.toLocaleString("en-NG"), l: "Active bills", s: "In progress" },
                { n: motions.toLocaleString("en-NG"), l: "Motions", s: "Published motions" },
                { n: members.toLocaleString("en-NG"), l: "Members", s: "In public directory" },
                { n: committees.toLocaleString("en-NG"), l: "Committees", s: "Published committees" },
              ].map(k => (
                <div key={k.l} className="an-kpi">
                  <div className="ttl-xs">{k.l}</div>
                  <div className="an-kpi-n serif">{k.n}</div>
                  <div className="an-kpi-s">{k.s}</div>
                </div>
              ))}
            </div>

            <div className="an-grid">
              <section className="card an-card" style={{ gridColumn: "span 4" }}>
                <div className="an-head">
                  <div><div className="ttl-xs">Bills</div><h2 className="serif">Passed vs active</h2></div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 24px 24px" }}>
                  <DonutChart passed={passed} pending={active} total={total}/>
                  <div style={{ flex: 1 }}>
                    <div className="an-legend"><span className="sw" style={{ background: "var(--green-700)" }}/>Passed<b>{passed}</b></div>
                    <div className="an-legend"><span className="sw" style={{ background: "var(--gold-500)" }}/>Active<b>{active}</b></div>
                    <div className="an-legend"><span className="sw" style={{ background: "var(--err)" }}/>Other<b>{Math.max(0, total - passed - active)}</b></div>
                  </div>
                </div>
              </section>

              <section className="card an-card" style={{ gridColumn: "span 8" }}>
                <div className="an-head">
                  <div><div className="ttl-xs">Summary</div><h2 className="serif">Assembly at a glance</h2></div>
                </div>
                <div style={{ padding: "16px 24px 24px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
                  {[
                    { label: "Bills published", value: total, icon: "doc" },
                    { label: "Passed / assented", value: passed, icon: "check" },
                    { label: "Active bills", value: active, icon: "clock" },
                    { label: "Motions raised", value: motions, icon: "gavel" },
                    { label: "Assembly members", value: members, icon: "users" },
                    { label: "Standing committees", value: committees, icon: "users" },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: "center", padding: "12px 0" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, background: "var(--green-25)", color: "var(--green-700)", marginBottom: 10 }}>
                        <Icon name={s.icon} size={18}/>
                      </div>
                      <div className="serif" style={{ fontSize: 28, color: "var(--green-900)", fontWeight: 500 }}>
                        {s.value.toLocaleString("en-NG")}
                      </div>
                      <div className="ttl-xs" style={{ marginTop: 6 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </main>
      <Footer/>
    </div>
  );
};

export default Analytics;
