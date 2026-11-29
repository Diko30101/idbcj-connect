import Link from "next/link";
import { redirect } from "next/navigation";
import { getAbuluyanContext, denyAbuluyan, PASTORAL_MINISTRY_NAME } from "@/lib/portal";
import { createAbuluyan } from "../actions";
import { Notice, PageHeader, Panel, btnGhostCls } from "@/components/portal/ui";
import { AbuluyanForm } from "@/components/portal/abuluyan-form";
import { AbuluyanList } from "@/components/portal/abuluyan-list";
import { ABULUYAN_BASE, ABULUYAN_BUWANAN_PATH, type AbuluyanRecord, type SugoChoice } from "@/lib/abuluyan";

// Pahina ng church-wide Finance at Admin: lahat ng local. Dito nagvo-void at gumagawa ng kapalit.
export default async function AbuluyanChurchPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; local?: string }>;
}) {
  const { ok, error, local: localParam } = await searchParams;
  const ctx = await getAbuluyanContext();
  // Tinanggal na ang /void na pahina; ang Admin ay dito na rin sa lahat-pahina.
  if (!ctx.isChurch && !ctx.isAdmin) {
    if (ctx.local) redirect(ABULUYAN_BASE);
    denyAbuluyan();
  }
  const { supabase } = ctx;

  const { data: localsData } = await supabase.from("locals").select("id, name, timezone").order("name");
  const locals = (localsData ?? []) as { id: string; name: string; timezone: string }[];
  // Default: ang sarili nilang local kung mayroon (kasapi rin sila ng Local Finance), kung hindi ang una sa listahan
  const selected = locals.find((l) => l.id === localParam) ?? locals.find((l) => l.id === ctx.local?.id) ?? locals[0];

  const path = selected ? `${ABULUYAN_BASE}/lahat?local=${selected.id}` : `${ABULUYAN_BASE}/lahat`;

  const [{ data }, { data: mmRows }] = selected
    ? await Promise.all([
        supabase
          .from("abuluyan_totals")
          .select(
            "id, local_id, service_date, total_amount, status, void_reason, replaces_id, decision_notes, sugo_id, sugo:profiles!abuluyan_totals_sugo_id_fkey(full_name)",
          )
          .eq("local_id", selected.id)
          .order("service_date", { ascending: false }),
        supabase.from("ministry_members").select("profile_id, ministries(name), profiles(id, full_name, status)").eq("local_id", selected.id),
      ])
    : [{ data: [] }, { data: [] }];

  const records = ((data ?? []) as any[]).map((r) => ({
    ...r,
    total_amount: r.total_amount === null ? null : Number(r.total_amount),
    sugo_name: r.sugo?.full_name ?? null,
  })) as AbuluyanRecord[];

  const sugoChoices: SugoChoice[] = ((mmRows ?? []) as any[])
    .filter((m) => m.ministries?.name === PASTORAL_MINISTRY_NAME && m.profiles && m.profiles.status !== "inactive")
    .map((m) => ({ id: m.profiles.id as string, full_name: (m.profiles.full_name as string) || "(walang pangalan)" }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "fil"));

  return (
    <>
      <PageHeader
        title="Abuluyan — lahat ng local"
        subtitle="Church-wide Finance: lahat ng local"
        action={
          <Link href={ABULUYAN_BUWANAN_PATH} className={btnGhostCls}>
            Buwanang Ulat
          </Link>
        }
      />
      <Notice ok={ok} error={error} />

      <div className="mt-6 flex flex-wrap gap-2">
        {locals.map((l) => (
          <Link
            key={l.id}
            href={`${ABULUYAN_BASE}/lahat?local=${l.id}`}
            className={`rounded-full border px-3 py-1 text-sm font-medium${
              l.id === selected?.id ? "border-emerald-600 bg-emerald-50/80 text-emerald-800 backdrop-blur-sm" : "border-white/70 bg-white/70 text-gray-700 backdrop-blur-sm hover:bg-white/90 dark:border-white/25 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
            }`}
          >
            {l.name}
          </Link>
        ))}
      </div>

      {selected && (
        <>
          <div className="mt-6">
            <Panel title={`Bagong Abuluyan · ${selected.name}`}>
              <AbuluyanForm
                action={createAbuluyan}
                timezone={selected.timezone}
                path={path}
                hidden={{ local_id: selected.id }}
                sugoChoices={sugoChoices}
              />
            </Panel>
          </div>
          <div className="mt-6">
            <Panel title={`Mga Naitalang Abuluyan · ${selected.name}`}>
              <AbuluyanList records={records} timezone={selected.timezone} path={path} mode="church" sugoChoices={sugoChoices} />
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
