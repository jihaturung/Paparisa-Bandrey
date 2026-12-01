"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  Bell, ChevronsLeft, ChevronsRight, CircleHelp, Clock, Coffee, LogOut, Menu, ReceiptText, Search, Settings, User, Users, X, AlertTriangle, CalendarDays,
} from "lucide-react";
import { NAV } from "@/lib/nav";
import { Logo } from "@/components/logo";
import { cn, fmtTime, ROLE_LABEL, rupiah, TZ } from "@/lib/format";
import { logoutAction } from "@/app/actions/auth";
import { globalSearch } from "@/app/actions/search";

type ShellUser = { id: string; name: string; email: string; role: string };
type Notif = { lowStock: { id: string; name: string; stock: number }[]; recent: { id: string; code: string; total: number; createdAt: string }[] };

const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span className={cn("grid place-items-center rounded-full bg-gradient-to-br from-teal-500 to-forest-700 text-white font-bold shrink-0", className ?? "size-10 text-sm")}>{initials(name)}</span>;
}

function NavList({ role, collapsed, onNavigate }: { role: string; collapsed: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2 space-y-1" aria-label="Navigasi utama">
      {NAV.filter((n) => n.roles.includes(role)).map((n) => {
        const active = path === n.href || path.startsWith(n.href + "/");
        const I = n.icon;
        return (
          <Link key={n.href} href={n.href} onClick={onNavigate} title={n.label} aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl h-11 px-3 text-sm font-semibold transition-all duration-150",
              collapsed && "justify-center lg:justify-start",
              active ? "bg-forest-700 text-white shadow-sm" : "text-stone-600 hover:bg-cream-100 hover:text-forest-800"
            )}>
            {active && <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-coffee-500" />}
            <I className={cn("size-5 shrink-0 transition-transform group-hover:scale-110", active ? "text-white" : "text-teal-600")} />
            <span className={cn("truncate", collapsed && "hidden")}>{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ user, collapsed }: { user: ShellUser; collapsed: boolean }) {
  return (
    <div className="border-t border-cream-200 p-3 space-y-1">
      <Link href="/help" title="Help & Support" className={cn("flex items-center gap-3 rounded-xl h-10 px-3 text-sm font-semibold text-stone-600 hover:bg-cream-100 hover:text-forest-800 transition", collapsed && "justify-center")}>
        <CircleHelp className="size-5 text-ocean-500 shrink-0" /><span className={cn(collapsed && "hidden")}>Help & Support</span>
      </Link>
      <div className={cn("flex items-center gap-3 rounded-xl p-2 bg-cream-50", collapsed && "justify-center")}>
        <Avatar name={user.name} className="size-9 text-xs" />
        <div className={cn("min-w-0 flex-1", collapsed && "hidden")}>
          <p className="text-sm font-bold text-forest-900 truncate">{user.name}</p>
          <p className="text-xs text-stone-500">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>
      <form action={logoutAction}>
        <button title="Logout" className={cn("w-full flex items-center gap-3 rounded-xl h-10 px-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer", collapsed && "justify-center")}>
          <LogOut className="size-5 shrink-0" /><span className={cn(collapsed && "hidden")}>Logout</span>
        </button>
      </form>
    </div>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-3 px-5 h-20 shrink-0", collapsed && "justify-center px-0")}>
      <Logo className="size-10 shrink-0" />
      <div className={cn("leading-tight", collapsed && "hidden")}>
        <p className="font-extrabold tracking-tight text-forest-900">PAPARISA</p>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-coffee-500">COFFEE · BANDA</p>
      </div>
    </Link>
  );
}

function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  if (!now) return <span className="h-4 w-48" />;
  const date = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500">
      <span className="flex items-center gap-1"><CalendarDays className="size-3.5 text-teal-600" />{date}</span>
      <span className="flex items-center gap-1"><Clock className="size-3.5 text-teal-600" />{fmtTime(now)} WIT</span>
    </span>
  );
}

type SearchRes = Awaited<ReturnType<typeof globalSearch>>;
function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<SearchRes | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const t = setTimeout(() => start(async () => setRes(await globalSearch(q))), 220);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); inputRef.current?.focus(); } };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);
  const go = (href: string) => { setOpen(false); setQ(""); router.push(href); };
  const empty = res && !res.products.length && !res.customers.length && !res.orders.length;

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
      <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        placeholder="Cari produk, pelanggan, atau no. order…" aria-label="Pencarian global"
        className="w-full h-11 rounded-xl bg-cream-50 border border-cream-200 pl-10 pr-14 text-sm focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition" />
      <kbd className="hidden lg:block absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-stone-400 border border-cream-300 rounded-md px-1.5 py-0.5">⌘K</kbd>
      {open && q.trim().length >= 2 && (
        <div className="absolute z-50 mt-2 w-full card shadow-pop p-2 animate-pop-in max-h-[70vh] overflow-y-auto">
          {pending && !res && <p className="p-3 text-sm text-stone-500">Mencari…</p>}
          {empty && <p className="p-3 text-sm text-stone-500">Tidak ada hasil untuk “{q}”.</p>}
          {res?.products.length ? <p className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase text-stone-400">Produk</p> : null}
          {res?.products.map((p) => (
            <button key={p.id} onClick={() => go(`/pos?q=${encodeURIComponent(p.name)}`)} className="w-full flex items-center gap-3 rounded-lg p-2 hover:bg-cream-50 text-left cursor-pointer">
              <Coffee className="size-4 text-coffee-500" /><span className="flex-1 text-sm font-medium">{p.name}</span><span className="text-xs text-stone-500">{rupiah(p.price)}</span>
            </button>
          ))}
          {res?.customers.length ? <p className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase text-stone-400">Pelanggan</p> : null}
          {res?.customers.map((c) => (
            <button key={c.id} onClick={() => go(`/customers?q=${encodeURIComponent(c.name)}`)} className="w-full flex items-center gap-3 rounded-lg p-2 hover:bg-cream-50 text-left cursor-pointer">
              <Users className="size-4 text-teal-600" /><span className="flex-1 text-sm font-medium">{c.name}</span><span className="text-xs text-stone-500">{c.phone}</span>
            </button>
          ))}
          {res?.orders.length ? <p className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase text-stone-400">Order</p> : null}
          {res?.orders.map((o) => (
            <button key={o.id} onClick={() => go(`/orders?q=${o.code}`)} className="w-full flex items-center gap-3 rounded-lg p-2 hover:bg-cream-50 text-left cursor-pointer">
              <ReceiptText className="size-4 text-ocean-500" /><span className="flex-1 text-sm font-medium">{o.code}</span><span className="text-xs text-stone-500">{rupiah(o.total)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function useOutside<T extends HTMLElement>(close: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const f = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    document.addEventListener("mousedown", f);
    return () => document.removeEventListener("mousedown", f);
  }, [close]);
  return ref;
}

function Notifications({ notif }: { notif: Notif }) {
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(() => setOpen(false));
  const count = notif.lowStock.length;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label={`Notifikasi (${count})`} className="relative grid place-items-center size-11 rounded-xl border border-cream-200 bg-white hover:bg-cream-50 transition cursor-pointer">
        <Bell className="size-5 text-forest-800" />
        {count > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 grid place-items-center rounded-full bg-coffee-600 text-white text-[10px] font-bold ring-2 ring-white">{count}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 card shadow-pop animate-pop-in overflow-hidden">
          <div className="px-4 py-3 border-b border-cream-200 font-bold text-forest-900">Notifikasi</div>
          <div className="max-h-96 overflow-y-auto">
            {notif.lowStock.map((p) => (
              <Link key={p.id} href="/inventory" onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-cream-50 border-b border-cream-100">
                <span className="grid place-items-center size-9 rounded-xl bg-amber-50 text-amber-600 shrink-0"><AlertTriangle className="size-4" /></span>
                <span className="text-sm"><b className="text-forest-900">{p.name}</b> hampir habis<br /><span className="text-xs text-stone-500">Sisa stok: {p.stock}</span></span>
              </Link>
            ))}
            {notif.recent.map((o) => (
              <Link key={o.id} href={`/orders?q=${o.code}`} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-cream-50 border-b border-cream-100">
                <span className="grid place-items-center size-9 rounded-xl bg-forest-50 text-forest-600 shrink-0"><ReceiptText className="size-4" /></span>
                <span className="text-sm"><b className="text-forest-900">{o.code}</b> dibayar<br /><span className="text-xs text-stone-500">{rupiah(o.total)} · {fmtTime(o.createdAt)} WIT</span></span>
              </Link>
            ))}
            {!notif.lowStock.length && !notif.recent.length && <p className="p-6 text-center text-sm text-stone-500">Belum ada notifikasi.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(() => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Menu profil" className="flex items-center gap-2.5 rounded-xl p-1 pr-3 hover:bg-cream-50 border border-transparent hover:border-cream-200 transition cursor-pointer">
        <Avatar name={user.name} />
        <span className="hidden xl:block text-left leading-tight">
          <span className="block text-sm font-bold text-forest-900">{user.name}</span>
          <span className="block text-xs text-stone-500">{ROLE_LABEL[user.role]}</span>
        </span>
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 card shadow-pop p-2 animate-pop-in">
          <div className="px-3 py-2 border-b border-cream-100 mb-1">
            <p className="text-sm font-bold text-forest-900">{user.name}</p>
            <p className="text-xs text-stone-500 truncate">{user.email}</p>
          </div>
          <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-50"><User className="size-4 text-teal-600" />Profil saya</Link>
          {user.role === "ADMIN" && <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-50"><Settings className="size-4 text-teal-600" />Pengaturan</Link>}
          <Link href="/help" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-50"><CircleHelp className="size-4 text-teal-600" />Bantuan</Link>
          <form action={logoutAction}><button className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"><LogOut className="size-4" />Logout</button></form>
        </div>
      )}
    </div>
  );
}

export function Shell({ user, notif, children }: { user: ShellUser; notif: Notif; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const path = usePathname();
  useEffect(() => { setCollapsed(localStorage.getItem("ppr_sidebar") === "1"); }, []);
  useEffect(() => setDrawer(false), [path]);
  const toggle = () => { setCollapsed((c) => { localStorage.setItem("ppr_sidebar", c ? "0" : "1"); return !c; }); };
  const firstName = user.name.split(" ")[0];

  return (
    <div className="min-h-dvh flex">
      {/* Desktop / tablet sidebar: rail on tablet, full on desktop unless collapsed */}
      <aside className={cn("hidden md:flex flex-col sticky top-0 h-dvh shrink-0 bg-white border-r border-cream-200 transition-[width] duration-200 w-20", !collapsed && "lg:w-64")}>
        <div className="lg:hidden"><Brand collapsed /></div>
        <div className="hidden lg:block"><Brand collapsed={collapsed} /></div>
        <div className="lg:hidden contents"><NavList role={user.role} collapsed /></div>
        <div className="hidden lg:flex flex-col flex-1 min-h-0"><NavList role={user.role} collapsed={collapsed} /></div>
        <div className="lg:hidden"><SidebarFooter user={user} collapsed /></div>
        <div className="hidden lg:block"><SidebarFooter user={user} collapsed={collapsed} /></div>
        <button onClick={toggle} aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="hidden lg:grid absolute -right-3 top-7 size-6 place-items-center rounded-full bg-white border border-cream-300 text-stone-500 hover:text-forest-700 shadow-sm cursor-pointer">
          {collapsed ? <ChevronsRight className="size-3.5" /> : <ChevronsLeft className="size-3.5" />}
        </button>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="md:hidden fixed inset-0 z-[80]">
          <div className="absolute inset-0 bg-forest-900/40 animate-fade-in" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white flex flex-col shadow-pop animate-slide-in">
            <div className="flex items-center justify-between pr-3"><Brand collapsed={false} />
              <button onClick={() => setDrawer(false)} aria-label="Tutup menu" className="grid place-items-center size-10 rounded-xl hover:bg-cream-100 cursor-pointer"><X className="size-5" /></button>
            </div>
            <NavList role={user.role} collapsed={false} onNavigate={() => setDrawer(false)} />
            <SidebarFooter user={user} collapsed={false} />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 bg-cream-100/85 backdrop-blur-md border-b border-cream-200/80">
          <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 h-[76px]">
            <button onClick={() => setDrawer(true)} aria-label="Buka menu" className="md:hidden grid place-items-center size-11 rounded-xl bg-white border border-cream-200 cursor-pointer"><Menu className="size-5" /></button>
            <div className="min-w-0 flex-1 md:flex-none">
              <h2 className="text-base sm:text-lg font-extrabold text-forest-900 truncate">Welcome back, <span className="hidden sm:inline">{user.name}</span><span className="sm:hidden">{firstName}</span>! 👋</h2>
              <LiveClock />
            </div>
            <div className="hidden md:flex flex-1 justify-center px-4"><GlobalSearch /></div>
            <div className="flex items-center gap-2">
              <Notifications notif={notif} />
              <ProfileMenu user={user} />
            </div>
          </div>
          <div className="md:hidden px-4 pb-3"><GlobalSearch /></div>
        </header>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
