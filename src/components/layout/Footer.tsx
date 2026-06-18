import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-purple-900/20 mt-auto py-8">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <div className="font-cinzel font-bold text-amber-500/70 text-sm mb-2">
          ⚔️ HERO QUESTS FAMILY
        </div>
        <p className="text-slate-600 text-xs mb-4">
          Transformez le quotidien en aventure. Chaque tâche est une quête.
        </p>
        <div className="flex items-center justify-center gap-6 text-xs text-slate-600">
          <Link href="/" className="hover:text-slate-400 transition-colors">
            Accueil
          </Link>
          <Link href="/leaderboard" className="hover:text-slate-400 transition-colors">
            Classement
          </Link>
          <Link href="/admin" className="hover:text-slate-400 transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
