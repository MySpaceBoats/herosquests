import { createServerClient } from "@/lib/supabase";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MissionCard from "@/components/ui/MissionCard";
import PointMarketBanner from "@/components/ui/PointMarketBanner";
import StarField from "@/components/ui/StarField";
import Link from "next/link";
import type { HQMission, HQPointMarket, PointMarketSummary } from "@/lib/types";
import { getVariationPct } from "@/lib/utils";

async function getData() {
  const supabase = createServerClient();

  const [missionsRes, marketRes] = await Promise.all([
    supabase
      .from("hq_missions")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false }),
    supabase
      .from("hq_point_market")
      .select("*")
      .order("date", { ascending: false })
      .limit(2),
  ]);

  const missions: HQMission[] = missionsRes.data ?? [];
  const marketRows: HQPointMarket[] = marketRes.data ?? [];

  let market: PointMarketSummary | null = null;
  if (marketRows.length > 0) {
    const current = marketRows[0];
    const previous = marketRows[1];
    market = {
      current,
      previous,
      variationPct: previous
        ? getVariationPct(Number(current.point_value), Number(previous.point_value))
        : undefined,
    };
  }

  return { missions, market };
}

export const revalidate = 60;

export default async function HomePage() {
  const { missions, market } = await getData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative overflow-hidden py-20 px-4 text-center bg-hero-gradient">
          <StarField count={80} />

          {/* Decorative orbs */}
          <div className="absolute top-10 left-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 right-1/4 w-48 h-48 bg-amber-500/8 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-purple-600/20 border border-purple-500/30 rounded-full px-4 py-1.5 text-sm text-purple-300 mb-6">
              <span className="animate-pulse">✨</span>
              Bienvenue dans l'univers des quêtes
            </div>

            <h1 className="font-cinzel font-black text-5xl sm:text-6xl md:text-7xl text-gold-gradient mb-4 leading-tight">
              HERO QUESTS
            </h1>
            <p className="font-cinzel text-xl text-amber-500/70 tracking-widest mb-6">
              FAMILY
            </p>
            <p className="text-slate-400 text-lg mb-8 max-w-lg mx-auto">
              Chaque mission est une aventure. Accomplis les quêtes, gagne des
              points et deviens un héros légendaire.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="#missions" className="btn-gold text-base px-6 py-3">
                ⚔️ Voir les missions
              </a>
              <Link href="/leaderboard" className="btn-ghost text-base px-6 py-3">
                🏆 Classement
              </Link>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
          {/* Point Market */}
          {market && (
            <section>
              <h2 className="font-cinzel font-bold text-lg text-slate-300 mb-4">
                📊 Marché des Points
              </h2>
              <PointMarketBanner market={market} />
            </section>
          )}

          {/* Missions */}
          <section id="missions">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-cinzel font-bold text-2xl text-slate-100">
                  ⚔️ Quêtes Disponibles
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  {missions.length} mission{missions.length !== 1 ? "s" : ""}{" "}
                  disponible{missions.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {missions.length === 0 ? (
              <div className="text-center py-20 card-glow-purple rounded-2xl bg-card-navy">
                <div className="text-5xl mb-4">🏰</div>
                <h3 className="font-cinzel font-bold text-xl text-slate-300 mb-2">
                  Aucune quête disponible
                </h3>
                <p className="text-slate-500">
                  Revenez bientôt, le maître de guilde prépare de nouvelles aventures…
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {missions.map((mission) => (
                  <MissionCard key={mission.id} mission={mission} />
                ))}
              </div>
            )}
          </section>

          {/* How it works */}
          <section className="pb-8">
            <h2 className="font-cinzel font-bold text-2xl text-slate-100 mb-6 text-center">
              Comment ça marche ?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  icon: "🎯",
                  title: "1. Choisir une quête",
                  text: "Parcours les missions disponibles et choisis celle qui correspond à tes talents.",
                },
                {
                  icon: "⚡",
                  title: "2. L'accomplir",
                  text: "Réalise la mission et notifie le maître de guilde. Qualité et sérieux requis !",
                },
                {
                  icon: "⭐",
                  title: "3. Gagner des points",
                  text: "Le maître de guilde valide ta quête et t'attribue les points de récompense.",
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="card-glow-purple rounded-2xl bg-card-navy p-6 text-center"
                >
                  <div className="text-4xl mb-3">{step.icon}</div>
                  <h3 className="font-semibold text-slate-100 mb-2">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{step.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
