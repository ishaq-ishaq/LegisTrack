import type { LucideIcon } from "lucide-react";

export function MetricCard({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className="rounded-md bg-teal-50 p-2 text-civic">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold text-ink">{value.toLocaleString("en-NG")}</p>
    </div>
  );
}
