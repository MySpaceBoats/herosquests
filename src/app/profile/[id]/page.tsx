import { createServerClient } from "@/lib/supabase";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LevelBadge from "@/components/ui/LevelBadge";
import { formatPoints, formatDateShort } from "@/lib/utils";
import type { HQUser, HQMissionApplication } from "@/lib/types";
import { notFound } from "next/navigation";

export const revalidate = 30;

async function getData(id: string) {
  const supabase = createServerClient();

  const [userRes, applicationsRes] = await Promise.all([
    supabase.from("hq_users").select("*").eq("id", id).single(),
    supabase
      .from("hq_mission_applications")
      .select("*, mission:hq_missions(*)")
      .eq("user_id", id)
      .eq("status", "completed")
      .order("completed_at", { ascending: false }),
  ]);

  return {
    user: userRes.data as HQUser | null,
    applications: (applicationsRes.data ?? []) as HQMissionApplication[],
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, applications } = await getData(id);

  if (!user) notFound();

  const totalPoints = user.points;
  const completedMissions = applications.length;

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full">
        {/* Profile Card */}
        <div className="card-glow-purple rounded-2xl bg-card-navy p-6 mb-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600/30 to-violet-900/50 flex items-center justify-center text-4xl border border-purple-500/30 flex-shrink-0">
              {user.avatar}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="font-cinzel font-bold text-2xl text-slate-100">
                {user.firstname} {user.lastname}
              </h1>
              <div className="mt-2">
                <LevelBadge points={totalPoints} showProgress />
              </div>
            </div>

            {/* Points */}
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold text-amber-400">
                {formatPoints(totalPoints)}
              </div>
              <div className="text-slate-500 text-sm">points total</div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/5">
            <div className="text-center">
              <div className="text-xl font-bold text-slate-100">{completedMissions}</div>
              <div className="text-xs text-slate-500">Missions</div>
            </div>
            <div className="text-center border-x border-white/5">
              <div className="text-xl font-bold text-amber-400">
                {formatPoints(totalPoints)}
              </div>
              <div className="text-xs text-slate-500">Points</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-purple-400">
                {applications.reduce((sum, a) => sum + (a.points_awarded ?? 0), 0)}
              </div>
              <div className="text-xs text-slate-500">Pts gagnés</div>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
          <h2 className="font-cinzel font-semibold text-lg text-slate-100 mb-4">
            📜 Historique des quêtes
          </h2>

          {applications.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-3">🌱</div>
              <p className="text-slate-400">Aucune mission accomplie pour l'instant.</p>
              <p className="text-slate-500 text-sm mt-1">
                L'aventure commence maintenant !
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 p-4 bg-white/3 rounded-xl border border-white/5 hover:border-purple-500/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">
                      {app.mission?.emoji ?? "⚔️"}
                    </span>
                    <div>
                      <p className="text-slate-200 font-medium text-sm">
                        {app.mission?.title ?? "Mission"}
                      </p>
                      {app.completed_at && (
                        <p className="text-slate-500 text-xs">
                          ✔ {formatDateShort(app.completed_at)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-amber-400 font-bold text-sm">
                      +{app.points_awarded ?? app.mission?.reward_points ?? 0} pts
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-slate-400 font-medium">Total gagné</span>
                <span className="text-amber-400 font-bold text-lg">
                  {formatPoints(
                    applications.reduce((sum, a) => sum + (a.points_awarded ?? 0), 0)
                  )}{" "}
                  pts
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
