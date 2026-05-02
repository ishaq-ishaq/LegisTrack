import Link from "next/link";
import { ArrowRight, Calendar, UserRound } from "lucide-react";
import type { Bill } from "@/lib/api";
import { formatDate, formatStage } from "@/lib/format";

export function BillCard({ bill }: { bill: Bill }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-civic">{bill.billNo}</span>
        <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-brass">
          {formatStage(bill.stage)}
        </span>
        {bill.category ? (
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{bill.category}</span>
        ) : null}
      </div>
      <h3 className="mt-4 text-lg font-bold leading-snug text-ink">{bill.title}</h3>
      {bill.summary ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{bill.summary}</p> : null}
      <div className="mt-4 grid gap-2 text-sm text-slate-500">
        <span className="flex items-center gap-2">
          <UserRound size={16} />
          {bill.sponsor ? `${bill.sponsor.title ? `${bill.sponsor.title} ` : ""}${bill.sponsor.fullName}` : "Sponsor not recorded"}
        </span>
        <span className="flex items-center gap-2">
          <Calendar size={16} />
          Updated {formatDate(bill.updatedAt)}
        </span>
      </div>
      <Link href={`/bills/${bill.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-civic">
        View bill <ArrowRight size={16} />
      </Link>
    </article>
  );
}
