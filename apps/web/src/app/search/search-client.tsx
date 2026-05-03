"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { PowerSearch } from "@/components/power-search";
import { API_URL, dateLabel } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

type SearchItem = {
  id: string;
  searchId?: string;
  type: string;
  title: string;
  label?: string;
  subtitle?: string;
  body?: string;
  url: string;
  status?: string;
  date?: string;
  updatedAt?: string;
  highlight?: string;
};

type SearchResponse = {
  results: SearchItem[];
  bills: SearchItem[];
  motions: SearchItem[];
  members: SearchItem[];
  committees: SearchItem[];
  sessions: SearchItem[];
  documents: SearchItem[];
};

const emptyResults: SearchResponse = {
  results: [],
  bills: [],
  motions: [],
  members: [],
  committees: [],
  sessions: [],
  documents: []
};

const typeIcon = (type: string) => {
  if (type === "motion") return "gavel";
  if (type === "member") return "user";
  if (type === "committee") return "users";
  if (type === "document") return "doc";
  if (type === "session") return "calendar";
  return "search";
};

const typeLabel = (type: string) => type.charAt(0).toUpperCase() + type.slice(1);
const highlightMarkup = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("&lt;b&gt;", "<mark>")
    .replaceAll("&lt;/b&gt;", "</mark>");

export function SearchClient() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const assembly = searchParams.get("assembly") || "";
  const [results, setResults] = React.useState<SearchResponse>(emptyResults);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!q.trim()) {
      setResults(emptyResults);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const params = new URLSearchParams({ q });
    if (assembly) params.set("assembly", assembly);

    fetch(`${API_URL}/public/search?${params}`, { headers: { Accept: "application/json" } })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data: SearchResponse) => setResults({ ...emptyResults, ...data }))
      .catch(() => {
        setResults(emptyResults);
        setError(t("search.unavailable"));
      })
      .finally(() => setLoading(false));
  }, [assembly, q]);

  const total = results.results?.length || 0;

  return (
    <div className="page">
      <TopStrip/>
      <Header active="search"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("search.title")}</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("search.title")}</h1>
              <p className="pg-sub">{t("search.sub")}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="search-page-main">
        <PowerSearch initialQuery={q} initialAssembly={assembly} compact/>

        {!q ? (
          <div className="search-empty">
            <Icon name="search" size={40}/>
            <p>{t("search.typePrompt")}</p>
            <div>
              {["Health", "Education", "Daura", "Public Accounts", "Appropriation"].map((term) => (
                <a key={term} href={`/search?q=${encodeURIComponent(term)}${assembly ? `&assembly=${encodeURIComponent(assembly)}` : ""}`} className="chip">{term}</a>
              ))}
            </div>
          </div>
        ) : (
          <div className="search-results-wrap">
            <p className="search-summary">
              {loading
                ? t("search.searching")
                : <><strong>{total}</strong> {total === 1 ? t("search.resultSingular") : t("search.resultPlural")} {t("search.for")} <strong>&ldquo;{q}&rdquo;</strong></>
              }
            </p>

            {error ? <div className="card search-error">{error}</div> : null}

            {!loading && !error && total === 0 ? (
              <div className="card search-empty-card">
                <Icon name="search" size={36}/>
                <p>{t("search.noResults")} <strong>&ldquo;{q}&rdquo;</strong>.</p>
                <span>{t("search.noResultsHint")}</span>
              </div>
            ) : null}

            {results.results?.length ? (
              <section>
                <SectionHead title={t("search.topResults")} count={results.results.length}/>
                <div className="search-result-list">
                  {results.results.map((item) => <ResultCard key={item.searchId || `${item.type}:${item.id}`} item={item}/>)}
                </div>
              </section>
            ) : null}

            <GroupedResults title={t("nav.bills")} items={results.bills}/>
            <GroupedResults title={t("nav.motions")} items={results.motions}/>
            <GroupedResults title={t("nav.members")} items={results.members}/>
            <GroupedResults title={t("nav.committees")} items={results.committees}/>
            <GroupedResults title="Sessions" items={results.sessions}/>
            <GroupedResults title={t("nav.documents")} items={results.documents}/>
          </div>
        )}
      </main>

      <Footer/>
    </div>
  );
}

function SectionHead({ title, count }: { title: string; count: number }) {
  return (
    <div className="search-section-head">
      <h3 className="serif">{title}</h3>
      <span className="badge b-draft">{count}</span>
    </div>
  );
}

function ResultCard({ item }: { item: SearchItem }) {
  return (
    <a href={item.url} className="card hover search-result-card">
      <div className="search-result-icon"><Icon name={typeIcon(item.type)} size={17}/></div>
      <div>
        <div className="search-result-top">
          <span>{typeLabel(item.type)}</span>
          {item.status ? <Status kind={item.status.toLowerCase()}>{item.status.replace(/_/g, " ")}</Status> : null}
        </div>
        <strong>{item.title || item.label}</strong>
        {item.subtitle ? <p>{item.subtitle}</p> : null}
        {item.highlight ? <small dangerouslySetInnerHTML={{ __html: highlightMarkup(item.highlight) }}/> : item.body ? <small>{item.body}</small> : null}
        {item.date || item.updatedAt ? <em>{dateLabel(item.date || item.updatedAt)}</em> : null}
      </div>
    </a>
  );
}

function GroupedResults({ title, items }: { title: string; items: SearchItem[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <SectionHead title={title} count={items.length}/>
      <div className="search-result-list compact">
        {items.map((item) => <ResultCard key={`${title}:${item.searchId || item.id}`} item={item}/>)}
      </div>
    </section>
  );
}
