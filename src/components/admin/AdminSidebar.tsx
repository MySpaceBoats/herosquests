"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: "🏠", exact: true },
  { href: "/admin/missions", label: "Missions", icon: "⚔️", exact: false },
  { href: "/admin/adventurers", label: "Aventuriers", icon: "👥", exact: false },
  { href: "/admin/market", label: "Marché des Points", icon: "⭐", exact: false },
  { href: "/admin/payments", label: "Paiements", icon: "💰", exact: false },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/5 bg-card-dark flex flex-col min-h-screen sticky top-0 h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-white/5">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center text-lg">
            ⚔️
          </div>
          <div>
            <div className="font-cinzel font-bold text-sm text-gold-gradient">
              HERO QUESTS
            </div>
            <div className="text-[10px] text-slate-500">Administration</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item ${isActive ? "active" : ""}`}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/5 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="admin-nav-item text-sm"
        >
          <span>🌐</span>
          <span>Voir le site</span>
        </Link>
        <button
          onClick={handleLogout}
          className="admin-nav-item w-full text-left text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <span>🚪</span>
          <span className="text-sm">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
