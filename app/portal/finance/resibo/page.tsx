import Link from "next/link";
import { getAbuluyanContext, denyAbuluyan } from "@/lib/portal";
import { sendResiboToAdmin } from "./actions";
import { Empty, Notice, PageHeader, Panel, btnCls, btnGhostCls } from "@/components/portal/ui";
import { isValidMonth } from "@/lib/abuluyan";
import { currentMonthPH, fmtPeso } from "@/lib/finance";
import { pasalamatTypeLabel } from "@/lib/giving";
import { RESIBO_BASE, groupAmbaganByMember, groupGivingByMember } from "@/lib/resibo";
import { getResiboSummary } from "./summary";
import { PrintButton } from "./print-button";
import { MonthYearNav } from "@/components/portal/month-year-nav";
import { KAANIB_RESIBO_BASE } from "./kaanib/page";

// Buwanang Resibo: printable monthly receipt per lokal — pinagsasama sa iisang
// buwan ang Abuluyan, Ambagan, Tulong sa Aral, at Pasalamat.
// Church-wide Finance at Admin: pipili ng lokal. Local Finance: sariling lokal lang.
export default async function ResiboPage({
  searchParams,
}: {
  searchParams: Promise<{ buwan?: string; local?: string; ok?: string; error?: string }>;
}) {
  const { buwan: buwanParam, local: localParam, ok, error } = await searchParams;
  const ctx = await getAbuluyanContext();
  const wide = ctx.isChurch || ctx.isAdmin;

  type L = { id: string; name: string };
  let locals: L[];
  if (wide) {
    const { data } = await ctx.supabase.from("locals").select("id, name").order("name");
    locals = (data ?? []) as L[];
  } else {
    const local = ctx.local;
    if (!local) denyAbuluyan();
    locals = [{ id: local.id, name: local.name }];
  }
  if (locals.length === 0) denyAbuluyan();
  const selected =
    locals.find((l) => l.id === localParam) ?? locals.find((l) => l.id === ctx.local?.id) ?? locals[0];

  const buwan = buwanParam && isValidMonth(buwanParam) ? buwanParam : currentMonthPH();
  const pagePath = (b: string, localId: string) => `${RESIBO_BASE}?buwan=${b}&local=${localId}`;
  const summary = await getResiboSummary(ctx.supabase, selected.id, selected.name, buwan);
  const ambaganGrid = groupAmbaganByMember(summary.ambagan);
  const aralRows = groupGivingByMember(summary.tulong);
  const ambaganWeekTotals = [0, 1, 2, 3, 4].map((i) => ambaganGrid.reduce((s, r) => s + (r.weeks[i] ?? 0), 0));

  const th = "border border-gray-400 bg-emerald-700 px-2 py-1.5 text-left font-semibold text-white";
  const thRight = "border border-gray-400 bg-emerald-700 px-2 py-1.5 text-right font-semibold text-white";
  const td = "border border-gray-400 px-2 py-1.5 text-gray-800 dark:text-slate-100";
  const tdRight = "border border-gray-400 px-2 py-1.5 text-right tabular-nums text-gray-800 dark:text-slate-100";
  const totalTd = "border border-gray-400 bg-emerald-100 px-2 py-1.5 font-bold text-emerald-950 [print-color-adjust:exact]";
  const totalTdRight = "border border-gray-400 bg-emerald-100 px-2 py-1.5 text-right font-bold tabular-nums text-emerald-950 [print-color-adjust:exact]";

  return (
    <>
      <style>{`@media print {
  header, nav, .no-print { display: none !important; }
  main { max-width: none !important; padding: 0 !important; }
  body { background: #fff !important; }
}`}</style>

      <PageHeader
        title="Buwanang Resibo"
        subtitle={`Buwan: ${summary.monthLabel} · Lokal: ${summary.localName}`}
        action={
          <div className="no-print flex flex-wrap items-center gap-2">
            <MonthYearNav buwan={buwan} basePath={RESIBO_BASE} localId={selected.id} />
            <PrintButton />
            <a
              href={`${RESIBO_BASE}/pdf?buwan=${buwan}&local=${selected.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={btnGhostCls}
            >
              I-download PDF (Pagsamba/Ambagan/Aral/Pasalamat)
            </a>
          </div>
        }
      />
      <Notice ok={ok} error={error} />

            {/* Uri ng resibo: Per Local / Per Member (Kaanib) */}
      {ctx.local && (
        <div className="no-print mt-4 flex flex-wrap gap-2">
          <span className="rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
            Per Local
          </span>
          <Link
            href={KAANIB_RESIBO_BASE}
            className="rounded-full border border-white/70 bg-white/70 px-3 py-1 text-sm font-medium text-gray-700 backdrop-blur-sm hover:bg-white/90"
          >
            Per Member
          </Link>
        </div>
      )}



      
      {wide && locals.length > 1 && (
        <div className="no-print mt-6 flex flex-wrap gap-2">
          {locals.map((l) => (
            <Link
              key={l.id}
              href={pagePath(buwan, l.id)}
              className={`rounded-full border px-3 py-1 text-sm font-medium${
                l.id === selected.id
                  ? "border-emerald-600 bg-emerald-50/80 text-emerald-800 backdrop-blur-sm"
                  : "border-white/70 bg-white/70 text-gray-700 backdrop-blur-sm hover:bg-white/90 dark:border-white/25 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
              }`}
            >
              {l.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Panel
          title="IDBCJ — Buwanang Resibo"
          subtitle={`Lokal: ${summary.localName} · Buwan: ${summary.monthLabel} · Nabuo: ${summary.generatedLabel}`}
        >
          {summary.submittedCount === 0 ? (
            <Empty>Walang naitalang handog para sa buwang ito sa lokal na ito.</Empty>
          ) : (
            <div className="space-y-8">
              <section>
                <h3 className="font-semibold text-gray-900 dark:text-slate-50">Abuluyan <span className="text-xs font-normal text-gray-500 dark:text-slate-300">· lingguhang pinagsamang handog</span></h3>
                {summary.abuluyan.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500 dark:text-slate-300">(walang naipadalang Abuluyan)</p>
                ) : (
                  <table className="mt-2 w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className={th}>Linggo</th>
                        <th className={thRight}>Halaga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.abuluyan.map((w) => (
                        <tr key={w.serviceDate}>
                          <td className={td}>{w.serviceDate}</td>
                          <td className={tdRight}>{fmtPeso(w.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className={totalTd}>Kabuuan ng Abuluyan</td>
                        <td className={totalTdRight}>{fmtPeso(summary.abuluyanTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </section>

              <section>
                <h3 className="font-semibold text-gray-900 dark:text-slate-50">
                  Ambagan <span className="text-xs font-normal text-gray-500 dark:text-slate-300">· Pangalan bawat linggo (I–V)</span>
                </h3>
                {ambaganGrid.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500 dark:text-slate-300">(walang naipadalang Ambagan)</p>
                ) : (
                  <table className="mt-2 w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className={th}>Pangalan</th>
                        <th className={thRight}>I</th>
                        <th className={thRight}>II</th>
                        <th className={thRight}>III</th>
                        <th className={thRight}>IV</th>
                        <th className={thRight}>V</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ambaganGrid.map((r) => (
                        <tr key={r.memberId}>
                          <td className={td}>{r.memberName}</td>
                          {r.weeks.map((w, i) => (
                            <td key={i} className={tdRight}>
                              {w === null ? "—" : fmtPeso(w)}
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr>
                        <td className={td}>Kabuuan bawat linggo</td>
                        {ambaganWeekTotals.map((w, i) => (
                          <td key={i} className={tdRight}>
                            {fmtPeso(w)}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className={totalTd} colSpan={5}>TOTAL</td>
                        <td className={totalTdRight}>{fmtPeso(summary.ambaganTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </section>

              <section>
                <h3 className="font-semibold text-gray-900 dark:text-slate-50">Tulong sa Aral</h3>
                {aralRows.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500 dark:text-slate-300">(walang naipadalang Tulong sa Aral)</p>
                ) : (
                  <table className="mt-2 w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className={th}>Pangalan</th>
                        <th className={thRight}>Halaga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {aralRows.map((r) => (
                        <tr key={r.memberId}>
                          <td className={td}>{r.memberName}</td>
                          <td className={tdRight}>{fmtPeso(r.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className={totalTd}>TOTAL</td>
                        <td className={totalTdRight}>{fmtPeso(summary.tulongTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </section>

              <section>
                <h3 className="font-semibold text-gray-900 dark:text-slate-50">Pasalamat</h3>
                {summary.pasalamat.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500 dark:text-slate-300">(walang naipadalang Pasalamat)</p>
                ) : (
                  <table className="mt-2 w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className={th}>Kaanib</th>
                        <th className={th}>Uri</th>
                        <th className={th}>Petsa</th>
                        <th className={thRight}>Halaga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.pasalamat.map((r, i) => (
                        <tr key={`${r.memberId}-${i}`}>
                          <td className={td}>
                            {r.memberName}
                            {r.notes && <span className="block text-xs text-gray-500 dark:text-slate-300">{r.notes}</span>}
                          </td>
                          <td className={td}>{pasalamatTypeLabel(r.type)}</td>
                          <td className={td}>{r.date}</td>
                          <td className={tdRight}>{fmtPeso(r.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className={totalTd} colSpan={3}>Kabuuan ng Pasalamat</td>
                        <td className={totalTdRight}>{fmtPeso(summary.pasalamatTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </section>

              <div className="flex items-center justify-between rounded bg-emerald-200 px-3 py-2.5 text-base font-bold text-emerald-950 dark:text-emerald-100 [print-color-adjust:exact]">
                <span>Pangkalahatang kabuuan</span>
                <span className="tabular-nums">{fmtPeso(summary.grandTotal)}</span>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <div className="no-print mt-6">
        <Panel title="Submit">
          <form action={sendResiboToAdmin} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="buwan" value={buwan} />
            <input type="hidden" name="local" value={selected.id} />
            <button type="submit" className={btnCls}>
              Submit
            </button>
            <p className="text-xs text-gray-500 dark:text-slate-300">
              Isusumite ang resibong ito bilang liham sa Finance Ministry.
            </p>
          </form>
        </Panel>
      </div>
    </>
  );
}
