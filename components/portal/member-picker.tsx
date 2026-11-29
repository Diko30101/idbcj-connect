"use client";

import { useEffect, useRef, useState } from "react";
import { inputCls, btnGhostCls } from "./form-bits";
import type { MemberChoice } from "@/lib/giving";

// Pagpili ng kaanib para sa handog. Naghahanap gamit ang search_members (database function; kumpirmado at Active lang,
// o Inactive na may aktibong pahintulot). Walang free-text na pangalan: ang tanging isinusumite ay ang id ng napili.
// Magagamit muli sa Ambagan, Tulong sa Klase Ministeryal at Pasalamat.
export function MemberPicker({
  search,
  name = "member_id",
  compact = false,
}: {
  search: (q: string) => Promise<MemberChoice[]>;
  name?: string;
  // compact: walang label (gamitin sa loob ng talahanayan/table, e.g. pasalamat-grid-form.tsx) —
  // aria-label pa rin ang ginagamit para sa accessibility.
  compact?: boolean;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<MemberChoice[]>([]);
  const [chosen, setChosen] = useState<MemberChoice | null>(null);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (chosen) return;
    if (q.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        setResults(await search(q));
      } catch {
        setResults([]);
      }
      setSearching(false);
      setSearched(true);
    }, 300);
    return () => clearTimeout(t);
  }, [q, chosen, search]);

  // Ang field ay "required" hangga't walang napili (katutubong validation ng browser)
  useEffect(() => {
    input.current?.setCustomValidity(chosen ? "" : "Pumili ng kaanib mula sa listahan.");
  }, [chosen, q]);

  if (chosen) {
    return (
      <div className="grid gap-1.5">
        {!compact && <span className="text-sm font-medium text-gray-700 dark:text-slate-200">Kaanib</span>}
        <input type="hidden" name={name} value={chosen.id} />
        <div
          className={`flex flex-wrap items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-900 ${compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
        >
          <span className="font-semibold">{chosen.full_name}</span>
          {!compact && (
            <span className="text-emerald-700 dark:text-emerald-300">
              · {chosen.local_name} · {chosen.status}
            </span>
          )}
          <button
            type="button"
            className={compact ? "ml-auto text-xs font-medium text-emerald-800 dark:text-emerald-200 hover:underline" : `${btnGhostCls} ml-auto`}
            onClick={() => {
              setChosen(null);
              setQ("");
              setResults([]);
            }}
          >
            Palitan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative grid gap-1.5">
      {compact ? (
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
          required
          placeholder="Hanapin ang pangalan…"
          aria-label="Kaanib (hanapin ang pangalan)"
          className={inputCls}
        />
      ) : (
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-gray-700 dark:text-slate-200">Kaanib (hanapin ang pangalan)</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
            required
            className={inputCls}
          />
        </label>
      )}
      {searching && <span className="text-xs text-gray-500 dark:text-slate-300">Hinahanap…</span>}
      {results.length > 0 && (
        <ul className="max-h-56 overflow-auto rounded-md border border-white/60 bg-white/85 text-sm shadow-sm backdrop-blur-xl dark:border-white/25 dark:bg-[#0c3527]/95">
          {results.map((m) => (
            <li key={m.id}>
              <button type="button" className="block w-full px-3 py-2 text-left hover:bg-emerald-50 dark:hover:bg-white/10" onClick={() => setChosen(m)}>
                <span className="font-medium text-gray-800 dark:text-slate-100">{m.full_name}</span>
                <span className="text-gray-500 dark:text-slate-300">
                  {" "}
                  · {m.local_name} · {m.status}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {searched && !searching && results.length === 0 && q.trim().length >= 2 && (
        <span className="text-xs text-gray-500 dark:text-slate-300">
          Walang nakita. Ang mga kumpirmadong kaanib lang ang lumalabas (at ang Inactive na may aktibong pahintulot).
        </span>
      )}
    </div>
  );
}
