"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { API_URL, assemblyDisplayName, clientFetch, type Assembly } from "@/lib/api";
import { Icon } from "@/components/klip-chrome";

export type SearchSuggestion = {
  id: string;
  searchId?: string;
  type: string;
  title: string;
  label?: string;
  subtitle?: string;
  url: string;
  status?: string;
  highlight?: string;
};

const typeLabel = (type: string) => type.charAt(0).toUpperCase() + type.slice(1);

export function PowerSearch({
  initialQuery = "",
  initialAssembly = "",
  compact = false
}: {
  initialQuery?: string;
  initialAssembly?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [assemblies, setAssemblies] = React.useState<Assembly[]>([]);
  const [query, setQuery] = React.useState(initialQuery);
  const [assembly, setAssembly] = React.useState(initialAssembly);
  const [suggestions, setSuggestions] = React.useState<SearchSuggestion[]>([]);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    clientFetch<Assembly[]>("/public/assemblies")
      .then((data) => setAssemblies(data))
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    function close(event: MouseEvent) {
      if (!searchRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  React.useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const handle = window.setTimeout(() => {
      const params = new URLSearchParams({ q: term });
      if (assembly) params.set("assembly", assembly);
      fetch(`${API_URL}/public/search/suggest?${params}`, { headers: { Accept: "application/json" } })
        .then((res) => res.ok ? res.json() : [])
        .then((data: SearchSuggestion[]) => {
          setSuggestions(data);
          setOpen(true);
        })
        .catch(() => setSuggestions([]))
        .finally(() => setLoading(false));
    }, 180);

    return () => window.clearTimeout(handle);
  }, [assembly, query]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    const params = new URLSearchParams({ q: term });
    if (assembly) params.set("assembly", assembly);
    router.push(`/search?${params}`);
    setOpen(false);
  }

  return (
    <div ref={searchRef} className={`power-search ${compact ? "compact" : ""}`}>
      <form className="plac-search-bar" onSubmit={submit}>
        <div className="plac-search-input">
          <Icon name="search" size={20} stroke={1.6}/>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => suggestions.length && setOpen(true)}
            placeholder="Search bills, motions, members, committees, documents..."
            aria-label="Search legislative records"
          />
        </div>
        <div className="plac-search-divider"/>
        <label className="plac-search-assembly">
          <Icon name="building" size={19} stroke={1.6}/>
          <select value={assembly} onChange={(event) => setAssembly(event.target.value)} aria-label="Select assembly">
            <option value="" disabled>Assemblies</option>
            {assemblies.map((item) => (
              <option key={item.id} value={item.slug}>{assemblyDisplayName(item)}</option>
            ))}
          </select>
          <Icon name="arrowDown" size={16} stroke={2}/>
        </label>
        <button className="plac-search-btn" type="submit">Search</button>
      </form>

      {open && (suggestions.length > 0 || loading) ? (
        <div className="power-suggestions" role="listbox">
          {loading && !suggestions.length ? <div className="power-suggestion muted">Searching...</div> : null}
          {suggestions.map((item) => (
            <a key={item.searchId || `${item.type}:${item.id}`} className="power-suggestion" href={item.url}>
              <span className="power-suggestion-icon"><Icon name={item.type === "motion" ? "gavel" : item.type === "member" ? "user" : item.type === "committee" ? "users" : item.type === "document" ? "doc" : "search"} size={16}/></span>
              <span>
                <strong>{item.title || item.label}</strong>
                <small>{typeLabel(item.type)}{item.subtitle ? ` · ${item.subtitle}` : ""}</small>
              </span>
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
