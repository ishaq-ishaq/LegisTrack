"use client";

import React from "react";
import { Footer, Header, Icon, TopStrip } from "@/components/klip-chrome";
import { API_URL, clientFetch, dateLabel } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

function fmtSize(bytes: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function mimeLabel(mime?: string) {
  if (!mime) return "Document";
  if (mime.includes("pdf")) return "PDF";
  if (mime.includes("word") || mime.includes("docx") || mime.includes("doc")) return "Word";
  if (mime.includes("sheet") || mime.includes("xlsx") || mime.includes("xls")) return "Spreadsheet";
  if (mime.includes("text")) return "Text";
  if (mime.includes("image")) return "Image";
  return "File";
}

const RELATED_OPTIONS = ["All", "Bill", "Motion", "Other"];

const Documents = () => {
  const { t } = useI18n();
  const [rel, setRel] = React.useState("All");
  const [q, setQ] = React.useState("");
  const [docs, setDocs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any[]>("/public/documents").then((data) => {
      setDocs(data.map((d) => ({
        id: d.id,
        title: d.title,
        type: mimeLabel(d.mimeType),
        related: d.billId ? "Bill" : d.motionId ? "Motion" : d.reportId || d.hearingId ? "Committee" : "Other",
        entity: d.originalName || "Public record",
        date: dateLabel(d.updatedAt || d.createdAt),
        size: fmtSize(d.size),
        href: `${API_URL}${d.url}`
      })));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = docs.filter(d =>
    (rel === "All" || d.related === rel) &&
    (q === "" || d.title.toLowerCase().includes(q.toLowerCase()) || d.entity.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="page">
      <TopStrip/>
      <Header active="documents"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("docs.title")}</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("docs.title")}</h1>
              <p className="pg-sub">{docs.length.toLocaleString("en-NG")} {docs.length !== 1 ? t("docs.documentPlural") : t("docs.documentSingular")} · {t("docs.docsSubSuffix")}</p>
            </div>
          </div>
        </div>
      </div>

      <main style={{maxWidth: 1240, margin: "0 auto", padding: "28px 24px 40px"}}>
        <div className="card" style={{padding: 10, marginBottom: 20, display:"flex", gap: 10, flexWrap:"wrap", alignItems:"center"}}>
          <div className="search" style={{flex: "1 1 280px", padding: "8px 12px"}}>
            <Icon name="search" size={16}/>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t("docs.searchPlaceholder")}/>
          </div>
          <select className="btn btn-ghost" style={{padding:"8px 12px", background:"#fff"}} value={rel} onChange={e=>setRel(e.target.value)}>
            {RELATED_OPTIONS.map(r => <option key={r} value={r}>{r === "All" ? t("docs.allDocuments") : `${t("docs.relatedTo")} ${r}`}</option>)}
          </select>
          <div style={{marginLeft:"auto", fontSize: 13, color:"var(--ink-500)"}}>{filtered.length} {t("bills.of")} {docs.length}</div>
        </div>

        {loading ? (
          <div className="ad-empty" style={{ padding: "60px 0" }}><Icon name="clock" size={32}/><p>{t("docs.loading")}</p></div>
        ) : (
          <div className="docs-grid">
            {filtered.map((d) => (
              <a key={d.id} href={d.href} target="_blank" rel="noreferrer" className="card hover" style={{padding: 18, display:"flex", gap: 14, alignItems:"start"}}>
                <div className="doc-ico" style={{width: 44, height: 44}}><Icon name="doc" size={20}/></div>
                <div style={{flex:1, minWidth:0}}>
                  <div style={{fontSize:11, color:"var(--gold-600)", fontWeight:600, letterSpacing:".06em", textTransform:"uppercase", marginBottom: 4}}>{d.type}</div>
                  <div style={{fontSize: 15, fontWeight:500, color:"var(--ink-900)", lineHeight:1.4, marginBottom: 8}}>{d.title}</div>
                  <div style={{fontSize: 12, color:"var(--ink-500)", display:"flex", gap: 4, alignItems:"center", flexWrap:"wrap"}}>
                    {d.related !== "Other" && <><span className="chip" style={{padding:"2px 10px"}}>{d.related}</span><span className="divider-dot"/></>}
                    <span className="mono">{d.date}</span>
                    <span className="divider-dot"/>
                    <span className="mono">{d.size}</span>
                  </div>
                </div>
                <div className="icon-btn" style={{flexShrink:0}}><Icon name="download" size={16}/></div>
              </a>
            ))}
            {!filtered.length && (
              <div className="ad-empty" style={{ padding: "60px 0", gridColumn: "1 / -1" }}>
                <Icon name="doc" size={32}/>
                <p>{q || rel !== "All" ? t("docs.noMatch") : t("docs.nonePublished")}</p>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer/>
    </div>
  );
};

export default Documents;
