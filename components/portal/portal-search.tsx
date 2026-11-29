"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { NavItem } from "./portal-shell";

// Hanapin sa portal: keyword -> seksyon (tulad ng search sa design preview).
// Ang mga destinasyon ay galing sa navItems ng user -- kaya walang dead link:
// kung hindi nakikita ng user ang isang seksyon, hindi ito lalabas sa resulta.
type Dest = { label: string; href: string; keywords: string };

function flattenNav(items: NavItem[], parentLabel = ""): Dest[] {
  const out: Dest[] = [];
  for (const it of items) {
    const label = parentLabel ? `${parentLabel} › ${it.label}` : it.label;
    out.push({
      label: it.label,
      href: it.href,
      keywords: `${label} ${it.href}`.toLowerCase(),
    });
    if (it.children) out.push(...flattenNav(it.children, it.label));
  }
  return out;
}

// Mga karaniwang salita -> ruta (sinasala pa rin sa nakikitang nav ng user).
const ALIASES: [string, string, string][] = [
  ["Pananalapi", "pananalapi pera finance", "/portal/finance"],
  ["Abuluyan", "abuluyan koleksyon", "/portal/finance/abuluyan"],
  ["Ambagan", "ambagan", "/portal/finance/ambagan"],
  ["Tulong sa Aral", "tulong aral klase ministeryal", "/portal/finance/tulong"],
  ["Pasalamat", "pasalamat", "/portal/finance/pasalamat"],
  ["Buwanang Resibo", "resibo buwanang", "/portal/finance/resibo"],
  ["Balanse ng Pangasiwaan", "balanse pangasiwaan", "/portal/finance/balances"],
  ["Expenses", "expenses gastos", "/portal/finance/expenses"],
  ["Audit Report", "audit ulat", "/portal/finance/report"],
  ["Mga Miyembro", "miyembro member members kapatiran", "/portal/roster"],
  ["Users", "users account login", "/portal/members"],
  ["Paksa sa Pagsamba", "paksa pagsamba", "/portal/pagsamba"],
  ["SUHAY", "suhay aral pag-aaral", "/portal/suhay"],
  ["Bible Study", "bible study kurso course", "/portal/courses"],
  ["Iskedyul / Events", "iskedyul schedule events", "/portal/events"],
  ["Schedule ng Sugo", "sugo schedule", "/portal/sugo"],
  ["Sermons", "sermon pangangaral", "/portal/sermons"],
  ["Attendance Record", "attendance pagdalo record", "/portal/attendance-record"],
  ["Ministries", "ministry ministries ministeryo", "/portal/ministries"],
  ["Inbox", "inbox liham sulat", "/portal/inbox"],
  ["Announcements", "announcement anunsyo", "/portal/announcements"],
  ["Live Stream", "livestream live stream", "/portal/livestream"],
  ["Prayer", "prayer panalangin", "/portal/prayer"],
  ["My Profile", "profile aking", "/portal/profile"],
  ["Tulong Financial", "tulong financial hiram", "/portal/finance/tulong-financial"],
];

export function PortalSearch({ navItems }: { navItems: NavItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const destinations = useMemo(() => {
    const fromNav = flattenNav(navItems);
    const visibleHrefs = new Set(fromNav.map((d) => d.href));
    const seen = new Set<string>();
    const out: Dest[] = [];
    for (const d of fromNav) {
      if (!seen.has(d.href)) {
        seen.add(d.href);
        out.push(d);
      }
    }
    for (const [label, keywords, href] of ALIASES) {
      if (visibleHrefs.has(href) && !seen.has(href)) {
        seen.add(href);
        out.push({ label, href, keywords: `${label} ${keywords}`.toLowerCase() });
      }
    }
    return out;
  }, [navItems]);

  const rosterHref = useMemo(
    () => (destinations.some((d) => d.href === "/portal/roster") ? "/portal/roster" : null),
    [destinations],
  );

  const query = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!query) return [];
    return destinations
      .filter((d) => d.keywords.includes(query) || d.label.toLowerCase().includes(query))
      .slice(0, 6);
  }, [destinations, query]);

  // Kapag walang tugma sa pangalan ng seksyon, alok ang paghahanap ng pangalan
  // sa Membership Record (sinusuportahan ng /portal/roster ang ?q=).
  const memberSearch: Dest | null =
    query && matches.length === 0 && rosterHref
      ? { label: `Hanapin sa Membership Record: “${q.trim()}”`, href: `${rosterHref}?q=${encodeURIComponent(q.trim())}`, keywords: "" }
      : null;

  const all = memberSearch ? [...matches, memberSearch] : matches;

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open ]);

  function go(dest: Dest) {
    setOpen(false);
    setQ("");
    router.push(dest.href);
  }

  return (
    <div ref={boxRef} className="relative mb-6">
      <div className="glass-panel flex items-center gap-3 !rounded-full px-4 py-2.5">
        <Search className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
        <input
          type="search"
          value={q}
          role="combobox"
          aria-controls="portal-search-listbox"
          aria-expanded={open && all.length > 0}
          aria-activedescendant={open && all.length > 0 ? `portal-search-opt-${active}` : undefined}
          aria-label="Maghanap sa portal"
          placeholder="Maghanap ng miyembro, paksa, o lokal…"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(all.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (all.length > 0) go(all[Math.min(active, all.length - 1)]);
            }
          }}
          className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
        />
      </div>
      {open && query && all.length > 0 && (
        <div
          id="portal-search-listbox"
          role="listbox"
          className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-white/60 bg-white/90 shadow-lg backdrop-blur-xl dark:border-white/25 dark:bg-[#0c3527]/95"
        >
          {all.map((d, i) => (
            <button
              key={d.href + d.label}
              id={`portal-search-opt-${i}`}
              role="option"
              aria-selected={i === active}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                go(d);
              }}
              onMouseEnter={() => setActive(i)}
              className={`block w-full px-4 py-2.5 text-left text-sm ${
                i === active ? "bg-emerald-600/10 font-semibold text-emerald-800 dark:text-emerald-200" : "text-gray-700 dark:text-slate-200"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      )}
      {open && query && all.length === 0 && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-xl border border-white/60 bg-white/90 px-4 py-3 text-sm text-gray-500 shadow-lg backdrop-blur-xl dark:border-white/25 dark:bg-[#0c3527]/95 dark:text-slate-300">
          Walang nakitang seksyon para sa “{q.trim()}”.
        </div>
      )}
    </div>
  );
}
