"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  FileSearch,
  Gift,
  HandHeart,
  HandHelping,
  HelpCircle,
  HeartHandshake,
  Home,
  Inbox,
  LayoutDashboard,
  Megaphone,
  Menu,
  Mic,
  Network,
  PiggyBank,
  Receipt,
  ScrollText,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { NotificationBell } from "./notification-bell";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { PortalSearch } from "./portal-search";

export type NavItem = { href: string; label: string; children?: NavItem[]; badge?: number };

// Lokal na kopya ng role labels — hindi ini-import ang @/lib/portal dito
// dahil may server-only code ito (next/headers).
const ROLE_LABEL: Record<string, string> = {
  admin: "Admin (Presiding Minister)",
  secretary: "General Secretary",
  leader: "Ministry Leader",
  member: "Member",
  treasurer: "Treasurer",
  local_secretary: "Local Secretary",
  general_treasurer: "General Treasurer",
};

function isActive(pathname: string, href: string) {
  return href === "/portal" ? pathname === "/portal" : pathname.startsWith(href);
}

// Icon bawat nav href; fallback kung may bagong idagdag na link sa hinaharap.
const ICONS: Record<string, LucideIcon> = {
  "/portal": Home,
  "/portal/inbox": Inbox,
  "/portal/announcements": Megaphone,
  "/portal/ministries": Network,
  "/portal/prayer": HeartHandshake,
  "/portal/profile": User,
  "/portal/help": HelpCircle,
  "/portal/attendance": ClipboardCheck,
  "/portal/members": Users,
  "/portal/sermons": Mic,
  "/portal/events": CalendarDays,
  "/portal/finance": Wallet,
  "/portal/finance/report": FileSearch,
  "/portal/finance/expenses": Receipt,
  "/portal/finance/local": Building2,
  "/portal/courses": BookOpen,
  "/portal/finance/abuluyan": HandHeart,
  "/portal/finance/ambagan": PiggyBank,
  "/portal/finance/tulong": HandHelping,
  "/portal/finance/pasalamat": Gift,
  "/portal/roster": ClipboardList,
  "/portal/attendance-record": ClipboardCheck,
  "/portal/audit": ScrollText,
  "/portal/pagsamba": BookOpen,
  "/portal/sugo": Mic,
};

function SidebarLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const Icon = ICONS[item.href] ?? LayoutDashboard;
  const active = isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition${
        active
          ? "bg-white/85 font-semibold text-[#083e31] shadow-sm"
          : "font-medium text-[#dceae4]/90 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
      {item.badge != null && item.badge > 0 && (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold leading-none text-white">
          {item.badge > 9 ? "9+" : item.badge}
        </span>
      )}
    </Link>
  );
}

// Expandable na subgroup (hal. Finance → Financial Management, Audit Report, Expenses).
// Ang label mismo ay link sa parent href; ang chevron ang nagbubukas ng mga anak.
// Recursive na active check -- kasama ang mga nested na submenu (hal. Finance Record
// sa loob ng Local Ministry).
function hasActiveDescendant(pathname: string, items: NavItem[]): boolean {
  return items.some((c) => pathname === c.href || hasActiveDescendant(pathname, c.children ?? []));
}

function SidebarGroup({
  item,
  pathname,
  onNavigate,
  depth = 0,
}: {
  item: NavItem;
  pathname: string;
  onNavigate: () => void;
  depth?: number;
}) {
  const Icon = ICONS[item.href] ?? LayoutDashboard;
  const children = item.children ?? [];
  const childActive = hasActiveDescendant(pathname, children);
  const sectionActive = isActive(pathname, item.href) || childActive;
  const [open, setOpen] = useState(sectionActive);

  // Kapag lumipat sa isang child route, awtomatikong buksan ang grupo.
  useEffect(() => {
    if (sectionActive) setOpen(true);
  }, [sectionActive]);

  return (
    <div>
      <div
        className={`flex items-center rounded-lg transition ${
          sectionActive && !open
            ? "bg-white/85 font-semibold text-[#083e31] shadow-sm"
            : "font-medium text-[#dceae4]/90 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={sectionActive && !open ? "page" : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-sm"
        >
          <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`${item.label}: ${open ? "isara" : "buksan"} ang submenu`}
          className="mr-1 shrink-0 rounded-md p-2 transition hover:bg-white/10"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>
      {open && (
        <ul className={`mb-1 mt-1 space-y-0.5 border-l border-white/15 pl-3 ${depth === 0 ? "ml-5" : "ml-2"}`}>
          {children.map((child) => {
            if (child.children && child.children.length > 0) {
              return (
                <li key={`${child.label}-${child.href}`}>
                  <SidebarGroup item={child} pathname={pathname} onNavigate={onNavigate} depth={depth + 1} />
                </li>
              );
            }
            const active = pathname === child.href;
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-[13px] transition${
                    active
                      ? "bg-white/85 font-semibold text-[#083e31] shadow-sm"
                      : "text-[#dceae4]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

import { SignOutMenu } from "./sign-out-menu";

const signOutDark = <SignOutMenu dark />;

// Bagong emerald sidebar shell — para lang sa portal home (/portal).
function SidebarShell({
  navItems,
  displayName,
  role,
  children,
}: {
  navItems: NavItem[];
  displayName: string;
  role: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => setDrawerOpen(false);

  // Ang mga dropdown group (hal. Finance, Gawain, Local Ministry) ay
  // nire-render nang direkta bilang expandable na SidebarGroup sa sidebar.
  const sidebarItems: NavItem[] = navItems;

  // Isara ang drawer kapag lumipat ng page.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Isara sa Escape; i-lock ang scroll ng body habang bukas sa mobile.
  useEffect(() => {
    if (!drawerOpen) return;
    const mq = window.matchMedia("(max-width: 1023.5px)");
    if (mq.matches) document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen portal-bg lg:pl-64">
      {/* Top bar — laging makikita (mobile at desktop). Sa mobile: hamburger + app title sa
          kaliwa. Sa kanan: Help at Notification bell (tingnan ang layout.tsx -- inalis na
          ang "Help" sa sidebar list at inilipat dito) -- MALIBAN sa Home page (/portal),
          dahil doon ay mayroon nang sariling Help icon at Notification bell ang "Welcome"
          banner (tabi ng Active badge) -- iiwasan ang duplicate. */}
      <header className="glass-topbar sticky top-0 z-30 flex h-16 items-center gap-3 px-4 lg:px-8">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-label="Buksan ang menu"
          className="rounded-lg p-2 text-gray-600 dark:text-slate-300 transition hover:bg-emerald-50 hover:text-[#075f47] dark:hover:text-emerald-200 lg:hidden"
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
        <span className="text-base font-bold text-[#075f47] dark:text-emerald-200 lg:hidden">IDBCJ Connect</span>
        <div className="ml-auto flex items-center gap-1">
          {/* Dark/Light toggle -- tulad ng sa design preview; nakikita sa lahat ng portal page. */}
          <ThemeSwitcher />
          {pathname !== "/portal" && (
            <>
              <Link
                href="/portal/help"
                aria-label="Help"
                title="Help"
                className="rounded-full p-2 text-gray-500 dark:text-slate-300 transition hover:bg-emerald-50 hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </Link>
              <NotificationBell />
            </>
          )}
        </div>
      </header>

      {/* Mobile overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — fixed sa desktop, slide-out drawer sa mobile */}
      <aside
        aria-label="Pangunahing menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col glass-sidebar text-[#dceae4] shadow-2xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <Link href="/portal" onClick={closeDrawer} className="flex items-center gap-3">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20">
              <Image src="/logo.png" alt="IDBCJ Logo" fill sizes="40px" className="object-cover" />
            </span>
            <span className="whitespace-nowrap text-lg font-bold text-white">IDBCJ Connect</span>
          </Link>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Isara ang menu"
            className="shrink-0 rounded-lg p-2 text-[#b7d2c4] transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Portal navigation">
          <ul className="space-y-1">
            {sidebarItems.map((item) => (
              <li key={item.href}>
                {item.children && item.children.length > 0 ? (
                  <SidebarGroup item={item} pathname={pathname} onNavigate={closeDrawer} />
                ) : (
                  <SidebarLink item={item} pathname={pathname} onNavigate={closeDrawer} />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c6eedb] text-sm font-bold text-[#084533]"
              aria-hidden="true"
            >
              {initialsOf(displayName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{displayName}</p>
              <p className="truncate text-xs text-[#b7d2c4]">{ROLE_LABEL[role] ?? role}</p>
            </div>
          </div>
          <div className="mt-3">{signOutDark}</div>
        </div>
      </aside>

      {/* Content -- may search bar sa itaas (tulad ng design preview) at
          bottom tab bar sa mobile para hindi na kailangang buksan ang drawer. */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-8 lg:pt-8">
        <PortalSearch navItems={navItems} />
        {children}
      </main>

      <BottomTabBar navItems={navItems} />
    </div>
  );
}

// Bottom tab bar (mobile lang, tulad ng design preview): Home, Pananalapi,
// Miyembro, Ministeryo, Iskedyul -- naka-map sa TUNAY na ruta ng bawat
// seksyon, at ang tab ay lumalabas lang kung nakikita ito ng user sa sidebar
// (parehong role/ministry filter -- walang bagong access na binubuksan).
const TABS: { label: string; hrefs: string[]; Icon: LucideIcon }[] = [
  { label: "Home", hrefs: ["/portal"], Icon: Home },
  { label: "Pananalapi", hrefs: ["/portal/finance"], Icon: Wallet },
  { label: "Miyembro", hrefs: ["/portal/roster", "/portal/members"], Icon: Users },
  { label: "Ministeryo", hrefs: ["/portal/ministries", "/portal/suhay", "/portal/courses"], Icon: Network },
  { label: "Iskedyul", hrefs: ["/portal/events", "/portal/sugo", "/portal/pagsamba"], Icon: CalendarDays },
];

function flattenHrefs(items: NavItem[]): Set<string> {
  const out = new Set<string>();
  for (const it of items) {
    out.add(it.href);
    if (it.children) for (const h of flattenHrefs(it.children)) out.add(h);
  }
  return out;
}

function BottomTabBar({ navItems }: { navItems: NavItem[] }) {
  const pathname = usePathname();
  const visible = flattenHrefs(navItems);
  const tabs = TABS.map((t) => ({ ...t, href: t.hrefs.find((h) => visible.has(h)) })).filter(
    (t): t is { label: string; hrefs: string[]; Icon: LucideIcon; href: string } => !!t.href,
  );
  if (tabs.length === 0) return null;
  return (
    <nav
      aria-label="Mabilisang menu"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/55 bg-white/75 backdrop-blur-[18px] dark:border-white/20 dark:bg-[#0a2e23]/85 lg:hidden"
    >
      <ul
        className="grid px-2 pb-[env(safe-area-inset-bottom)] pt-1.5"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map(({ label, href, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] transition ${
                  active
                    ? "bg-white/50 font-semibold text-emerald-700 dark:bg-white/10 dark:text-emerald-300"
                    : "font-medium text-gray-500 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PortalShell({
  navItems,
  displayName,
  role,
  children,
}: {
  navItems: NavItem[];
  displayName: string;
  role: string;
  status: string;
  children: React.ReactNode;
}) {
  // Iisang emerald sidebar para sa LAHAT ng portal pages (testing):
  // tinanggal ang klasikong header + pill nav (top menu).
  return (
    <SidebarShell navItems={navItems} displayName={displayName} role={role}>
      {children}
    </SidebarShell>
  );
}
