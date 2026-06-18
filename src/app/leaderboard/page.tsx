import { createServerClient } from "@/lib/supabase";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LevelBadge from "@/components/ui/LevelBadge";
import Link from "next/link";
import { formatPoints, getRankEmoji } from "@/lib/utils";
import type { HQUser } from "@/lib/types";

export const revalidate = 60;

async function getData() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("hq_users")
    .select("*")
    .eq("role", "adventurer")
    .order("points", { ascending: false });

  return { adventurers: (data ?? []) as HQUser[] };
}

export default async function LeaderboardPage() {
  const { adventurers } = await getData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full">
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="font-cinzel font-black text-4xl text-gold-gradient mb-2">
            CLASSEMENT
          </h1>
          <p className="text-slate-500">Les héros les plus méritants de la guilde</p>
        </div>

        {adventurers.length === 0 ? (
          <div className="text-center py-20 card-glow-purple rounded-2xl bg-card-navy">
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="font-cinzel font-bold text-xl text-slate-300 mb-2">
              Aucun aventurier encore
            </h3>
            <p className="text-slate-500">
              Le classement apparaîtra quand des aventuriers auront accompli des quêtes.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top 3 podium */}
            {adventurers.length >= 3 && (
              <div className="grid grid-cols-3 gap-4 mb-8">
                {/* Silver (2nd) */}
                <div className="card-glow-purple rounded-2xl bg-card-navy p-4 text-center mt-6">
                  <div className="text-3xl mb-2">{adventurers[1]?.avatar}</div>
                  <div className="text-2xl font-bold">🥈</div>
                  <p className="font-semibold text-slate-200 text-sm mt-1 truncate">
                    {adventurers[1]?.firstname}
                  </p>
                  <p className="text-amber-400 font-bold">
                    {formatPoints(adventurers[1]?.points ?? 0)} pts
                  </p>
                </div>

                {/* Gold (1st) */}
                <div
                  className="rounded-2xl p-4 text-center border border-amber-500/30 shadow-glow-gold"
                  style={{ background: "linear-gradient(180deg, rgba(245,158,11,0.1) 0%, #0f172a 100%)" }}
                >
                  <div className="text-4xl mb-2">{adventurers[0]?.avatar}</div>
                  <div className="text-3xl font-bold">🥇</div>
                  <p className="font-semibold text-slate-100 mt-1 truncate">
                    {adventurers[0]?.firstname}
                  </p>
                  <p className="text-amber-400 font-bold text-lg">
                    {formatPoints(adventurers[0]?.points ?? 0)} pts
                  </p>
                </div>

                {/* Bronze (3rd) */}
                <div className="card-glow-purple rounded-2xl bg-card-navy p-4 text-center mt-10">
                  <div className="text-3xl mb-2">{adventurers[2]?.avatar}</div>
                  <div className="text-2xl font-bold">🥉</div>
                  <p className="font-semibold text-slate-200 text-sm mt-1 truncate">
                    {adventurers[2]?.firstname}
                  </p>
                  <p className="text-amber-400 font-bold">
                    {formatPoints(adventurers[2]?.points ?? 0)} pts
                  </p>
                </div>
              </div>
            )}

            {/* Full list */}
            <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h2 className="font-cinzel font-semibold text-slate-200">
                  Tous les aventuriers
                </h2>
              </div>

              <div className="divide-y divide-white/5">
                {adventurers.map((user, index) => (
                  <Link
                    key={user.id}
                    href={`/profile/${user.id}`}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors group"
                  >
                    {/* Rank */}
                    <div className="w-8 text-center text-lg font-bold flex-shrink-0">
                      {getRankEmoji(index + 1)}
                    </div>

                    {/* Avatar */}
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-600/20 to-violet-900/40 flex items-center justify-center text-xl border border-purple-500/20 flex-shrink-0">
                      {user.avatar}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-200 group-hover:text-white transition-colors truncate">
                        {user.firstname} {user.lastname}
                      </p>
                      <div className="mt-0.5">
                        <LevelBadge points={user.points} size="sm" />
                      </div>
                    </div>

                    {/* Points */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-amber-400 font-bold">
                        {formatPoints(user.points)}
                      </div>
                      <div className="text-slate-500 text-xs">points</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
