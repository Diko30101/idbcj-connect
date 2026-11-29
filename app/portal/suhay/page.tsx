import Link from "next/link";
import { requireSuhayAccess } from "@/lib/portal";
import { PageHeader, Panel } from "@/components/portal/ui";
import {
  suhayLessons,
  suhayYugto,
  suhayCore,
  suhayWelcome,
  resolveSuhayMedia,
} from "@/lib/suhay";

// SUHAY hub: ang pintuan ng programa ng pag-aaral ng Biblia para sa mga
// estudyanteng ministro. Access: mga kasapi lamang ng Pastoral Ministry
// (requireSuhayAccess — walang Admin/Secretary override).
export default async function SuhayHub() {
  await requireSuhayAccess();

  const welcome = suhayWelcome();
  const welcomeHtml = welcome ? await resolveSuhayMedia(welcome.html) : "";
  const yugto = suhayYugto();
  const lessons = suhayLessons();
  const core = suhayCore();

  return (
    <div>
      <PageHeader
        title="📚 SUHAY"
        subtitle="Programa ng Pag-aaral ng Biblia para sa mga Estudyanteng Ministro — Iglesia ng Dios na Buhay kay Cristo Jesus"
      />

      {welcome && (
        <Panel className="mb-6">
          <div
            className="suhay-content"
            dangerouslySetInnerHTML={{ __html: welcomeHtml }}
          />
        </Panel>
      )}

      <Panel title="Mga Yugto ng Programa" className="mb-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {yugto.map((p) => (
            <Link
              key={p.slug}
              href={`/portal/suhay/${p.slug}`}
              className="block glass-panel glass-panel-hover border-t-4 border-t-emerald-600 p-4 hover:border-t-amber-500"
            >
              <span className="block font-serif font-bold text-emerald-900 dark:text-emerald-100">
                {p.title}
              </span>
              {p.audio && (
                <span className="mt-1 block text-xs text-gray-500 dark:text-slate-300">
                  🎧 May audio narasyon
                </span>
              )}
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Mga Aralin (1–22)" className="mb-6">
        <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {lessons.map((p) => (
            <li key={p.slug} className="text-sm">
              <Link
                href={`/portal/suhay/${p.slug}`}
                className="font-medium text-emerald-800 dark:text-emerald-200 hover:underline"
              >
                {p.title}
              </Link>
              {p.audio && <span className="ml-1 text-xs text-gray-400 dark:text-slate-300">🎧</span>}
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="Mga Gabay at Sanggunian">
        <div className="grid gap-3 sm:grid-cols-2">
          {core.map((p) => (
            <Link
              key={p.slug}
              href={`/portal/suhay/${p.slug}`}
              className="block glass-panel glass-panel-hover p-4"
            >
              <span className="block font-serif font-bold text-emerald-900 dark:text-emerald-100">
                {p.title}
              </span>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}
