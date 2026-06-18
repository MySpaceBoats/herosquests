"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/leaderboard", label: "Classement" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-purple-900/30 backdrop-blur-md bg-[#07091a]/80">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-violet-800 flex items-center justify-center text-lg shadow-lg group-hover:shadow-purple-500/30 transition-shadow">
            ⚔️
          </div>
          <div>
            <div className="font-cinzel font-bold text-sm text-gold-gradient leading-tight hidden sm:block">
              HERO QUESTS
            </div>
            <div className="font-cinzel font-bold text-sm text-gold-gradient leading-tight sm:hidden">
              HQ
            </div>
            <div className="text-[10px] text-slate-500 hidden sm:block">
              FAMILY
            </div>
          </div>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === link.href
                  ? "bg-purple-600/20 text-purple-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/admin"
            className="ml-2 px-4 py-2 rounded-lg text-sm font-semibold border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 transition-all"
          >
            ⚙ Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
