import Image from "next/image";
import Link from "next/link";
import { Search, Shield } from "lucide-react";

const nav = [
  ["Bills", "/bills"],
  ["Search", "/search"],
  ["Admin", "/admin"]
];

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image src="/ktsha.png" alt="Katsina LegisTrack" width={42} height={42} className="h-11 w-11 object-contain" />
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wide text-civic">Katsina</p>
            <h1 className="truncate text-lg font-bold text-ink">LegisTrack</h1>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          {nav.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-ink"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/search"
            aria-label="Search"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-ink sm:hidden"
          >
            <Search size={18} />
          </Link>
          <Link
            href="/login"
            aria-label="Staff login"
            className="rounded-md p-2 text-civic hover:bg-teal-50"
          >
            <Shield size={18} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
