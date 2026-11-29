import Link from "next/link";
import { requirePortalAccess, fmtDate, DPO_CONTACT } from "@/lib/portal";
import { updateMyProfile } from "../actions";
import { Field, Notice, Panel, PageHeader, RoleBadge, StatusBadge, btnCls, btnGhostCls, inputCls } from "@/components/portal/ui";
import { NotificationBell } from "@/components/portal/notification-bell";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const { supabase, profile: p } = await requirePortalAccess();

  const { data: mine } = await supabase
    .from("ministry_members")
    .select("is_leader, ministries(name)")
    .eq("profile_id", p.id);

  return (
    <>
      <PageHeader title="My Profile" subtitle="Ang iyong impormasyon sa talaan ng simbahan." />
      <Notice ok={ok} error={error} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Update Information" className="lg:col-span-2">
          <form action={updateMyProfile} className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name / Buong Pangalan">
              <input name="full_name" defaultValue={p.full_name ?? ""} required className={inputCls} />
            </Field>
            <Field label="Phone Number / Telepono">
              <input name="phone_number" defaultValue={p.phone_number ?? ""} inputMode="tel" className={inputCls} />
            </Field>
            <Field label="Birthday / Kaarawan">
              <input type="date" name="birthday" defaultValue={p.birthday ?? ""} className={inputCls} />
            </Field>
            <Field label="City or Town / Lungsod o Bayan">
              <input name="city" defaultValue={p.city ?? ""} className={inputCls} />
            </Field>
            <Field label="Emergency Contact Name" hint="Kamag-anak na maaaring tawagan.">
              <input name="emergency_contact_name" defaultValue={p.emergency_contact_name ?? ""} className={inputCls} />
            </Field>
            <Field label="Emergency Contact Phone">
              <input name="emergency_contact_phone" defaultValue={p.emergency_contact_phone ?? ""} inputMode="tel" className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <button type="submit" className={btnCls}>Save Changes</button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel title="Account">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-300">Email</dt>
                <dd className="break-all text-gray-800 dark:text-slate-100">{p.email}</dd>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <NotificationBell />
                <RoleBadge role={p.role} />
                <StatusBadge status={p.status} />
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-300">Ministries</dt>
                <dd className="text-gray-800 dark:text-slate-100">
                  {(mine ?? []).length
                    ? (mine as any[]).map((m) => m.ministries?.name).join(", ")
                    : "Wala pa"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-300">Baptism</dt>
                <dd className="text-gray-800 dark:text-slate-100">
                  {p.baptism_status ?? "-"}
                  {p.baptism_date ? ` (${fmtDate(p.baptism_date)})` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-300">Member since</dt>
                <dd className="text-gray-800 dark:text-slate-100">{fmtDate(p.member_since)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-gray-400 dark:text-slate-300">
              Ang status, binyag, at ministry ay inaayos ng secretary o ng Presiding Minister.
            </p>
            <Link href="/change-password" className={btnGhostCls + " mt-4 inline-block"}>
              Baguhin ang Password
            </Link>
          </Panel>

          <Panel title="Privacy">
            <p className="text-xs text-gray-600 dark:text-slate-300">
              Pumayag ka sa Privacy Notice noong {fmtDate(p.consent_at)} ({p.consent_version}). Para humiling
              na itama o alisin ang iyong data: {DPO_CONTACT}.
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
