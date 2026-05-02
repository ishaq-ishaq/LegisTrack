"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Assembly, assemblyDisplayName, clientFetch, dateLabel } from "@/lib/api";

function AssemblySwitcherInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);

  useEffect(() => {
    clientFetch<Assembly[]>("/public/assemblies").then(setAssemblies).catch(() => {});
  }, []);

  const selected = searchParams.get("assembly") || assemblies.find((a) => a.isCurrent)?.slug || assemblies[0]?.slug || "";
  const active = assemblies.find((a) => a.slug === selected || a.id === selected);

  function change(value: string) {
    const next = new URLSearchParams(searchParams.toString());
    const current = assemblies.find((a) => a.isCurrent);
    if (!value || value === current?.slug) next.delete("assembly");
    else next.set("assembly", value);
    window.location.href = `${pathname}${next.toString() ? `?${next}` : ""}`;
  }

  if (!assemblies.length) {
    return <span style={{ opacity: .8 }}>Legislative Assembly</span>;
  }

  return (
    <label className="assembly-switcher">
      <span className="assembly-switcher-label">
        {active ? assemblyDisplayName(active) : "Legislative Assembly"}
      </span>
      <select
        className="assembly-switcher-select"
        value={active?.slug || selected}
        onChange={(event) => change(event.target.value)}
        title={active?.startDate ? `Assembly period: ${dateLabel(active.startDate)} to ${active.endDate ? dateLabel(active.endDate) : "present"}` : "Select assembly"}
      >
        {assemblies.map((assembly) => (
          <option key={assembly.id} value={assembly.slug}>{assembly.name}</option>
        ))}
      </select>
    </label>
  );
}

export function AssemblySwitcher() {
  return (
    <Suspense fallback={<span style={{ opacity: .8 }}>Legislative Assembly</span>}>
      <AssemblySwitcherInner/>
    </Suspense>
  );
}
