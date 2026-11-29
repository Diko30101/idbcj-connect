import Link from "next/link";
import type { ReactNode } from "react";
import { btnCls } from "./form-bits";
import { STATUS_LABEL, ROLE_LABEL, type MemberStatus, type Role } from "@/lib/portal";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#083e31] dark:text-emerald-100">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 dark:text-slate-300 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`glass-panel glass-fade-up ${className}`}>
      {(title || subtitle) && (
        <div className="px-5 py-3 border-b border-white/50 dark:border-white/15">
          {title && <h2 className="font-serif font-semibold text-[#083e31] dark:text-emerald-100">{title}</h2>}
          {subtitle && <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-300">{subtitle}</p>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Notice({ ok, error }: { ok?: string; error?: string }) {
  if (!ok && !error) return null;
  return (
    <div
      role="status"
      className={`mb-5 rounded-lg border px-4 py-3 text-sm font-medium backdrop-blur${
        error
          ? "border-red-300/60 bg-red-50/70 text-red-700 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200"
          : "border-emerald-300/60 bg-emerald-50/70 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
      }`}
    >
      {error || ok}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-gray-500 dark:text-slate-300 py-4 text-center">{children}</p>;
}

export function StatusBadge({ status }: { status: MemberStatus }) {
  const cls =
    status === "active"
      ? "bg-emerald-50/80 text-emerald-700 border-emerald-200/70"
      : status === "visitor"
        ? "bg-amber-50/80 text-amber-700 border-amber-200/70"
        : "bg-white/60 text-gray-600 border-white/60 dark:bg-white/15 dark:text-slate-200 dark:border-white/25";
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm ${cls}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className="inline-block rounded-full border border-purple-200/70 bg-purple-50/80 px-2.5 py-0.5 text-xs font-semibold text-purple-700 backdrop-blur-sm">
      {ROLE_LABEL[role] ?? role}
    </span>
  );
}

// Ang mga class at Field ay nasa form-bits.tsx para magamit din sa client components
export { inputCls, btnCls, btnGhostCls, btnDangerCls, Field } from "./form-bits";
export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={btnCls}>
      {children}
    </Link>
  );
}
