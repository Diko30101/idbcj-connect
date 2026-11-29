import type { ReactNode } from "react";

// Mga class at Field na ligtas gamitin sa client components
export const inputCls =
  "w-full rounded-md border border-white/70 bg-white/75 px-3 py-2 text-sm text-gray-900 shadow-sm backdrop-blur-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:border-white/25 dark:bg-white/10 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-emerald-400";
export const btnCls =
  "inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50";
export const btnGhostCls =
  "inline-flex items-center justify-center rounded-md border border-white/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-gray-700 backdrop-blur-sm hover:bg-white/90 dark:border-white/25 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15";
export const btnDangerCls =
  "inline-flex items-center justify-center rounded-md border border-red-200/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-red-600 backdrop-blur-sm hover:bg-red-50/80 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{label}</span>
      {children}
      {hint && <span className="text-xs text-gray-400 dark:text-slate-300">{hint}</span>}
    </label>
  );
}
