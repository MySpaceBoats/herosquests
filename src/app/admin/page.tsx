import { createServerClient } from "@/lib/supabase";
import Link from "next/link";
import { formatPoints, formatDatetime } from "@/lib/utils";
import type { HQMissionApplication } from "@/lib/types";

export const revalidate = 30;

async function getData() {
  const supabase = createServerClient();

  const [missionsRes, adventurersRes, applicationsRes, pointsRes] = await Promise.all([
    supabase.from("hq_missions").select("id, status"),
    supabase.from("hq_users").select("id, points").eq("role", "adventurer"),
    supabase
      .from("hq_mission_applications")
      .select("*, mission:hq_missions(title, emoji), user:hq_users(firstname, lastname)")
      .eq("status", "pending")
      .order("accepted_at", { ascending: false })
      .limit(10),
    supabase
      .from("hq_point_market")
      .select("point_value")
      .order("date", { ascending: false })
      .limit(1)
      .single(),
  ]);

  const missions = missionsRes.data ?? [];
  const adventurers = adventurersRes.data ?? [];
  const applications = (applicationsRes.data ?? []) as HQMissionApplication[];
  const currentPointValue = pointsRes.data?.point_value ?? 1.0;

  const totalPoints = adventurers.reduce((sum, u) => sum + (u.points ?? 0), 0);

  return {
    stats: {
      totalMissions: missions.length,
      availableMissions: missions.filter((m) => m.status === "available").length,
      totalAdventurers: adventurers.length,
      totalPoints,
      pendingApplications: applications.length,
      currentPointValue,
    },
    recentApplications: applications,
  };
}

export default async function AdminDashboard() {
  const { stats, recentApplications } = await getData();

  return (
    <div className="p-6 space-y-6">
      {/* Page title */}
      <div>
        <h1 className="font-cinzel font-bold text-2xl text-slate-100">
          Tableau de bord
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Bienvenue, Maître de Guilde. Voici l'état de votre guilde.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="⚔️"
          label="Missions actives"
          value={stats.availableMissions}
          sub={`${stats.totalMissions} au total`}
          color="purple"
          href="/admin/missions"
        />
        <StatCard
          icon="👥"
          label="Aventuriers"
          value={stats.totalAdventurers}
          sub="membres actifs"
          color="blue"
          href="/admin/adventurers"
        />
        <StatCard
          icon="⭐"
          label="Points distribués"
          value={formatPoints(stats.totalPoints)}
          sub="tous aventuriers"
          color="gold"
          href="/admin/adventurers"
        />
        <StatCard
          icon="📬"
          label="Demandes en attente"
          value={stats.pendingApplications}
          sub="à valider"
          color={stats.pendingApplications > 0 ? "red" : "green"}
          href="/admin/missions"
        />
      </div>

      {/* Point value */}
      <div className="card-glow-gold rounded-2xl bg-card-navy p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⭐</span>
          <div>
            <p className="text-slate-400 text-sm">Valeur actuelle du point</p>
            <p className="text-amber-400 font-bold text-2xl">
              {Number(stats.currentPointValue).toFixed(2)} DH
            </p>
          </div>
        </div>
        <Link href="/admin/market" className="btn-gold text-sm py-2 px-4">
          Modifier
        </Link>
      </div>

      {/* Recent applications */}
      <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="font-cinzel font-semibold text-slate-200">
            📬 Demandes récentes
          </h2>
          <Link
            href="/admin/missions"
            className="text-purple-400 text-sm hover:text-purple-300 transition-colors"
          >
            Voir tout →
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <div className="text-3xl mb-2">📭</div>
            <p>Aucune demande en attente.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {recentApplications.map((app) => (
              <div key={app.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{app.mission?.emoji ?? "⚔️"}</span>
                  <div>
                    <p className="text-slate-200 text-sm font-medium">
                      {app.applicant_firstname} {app.applicant_lastname}
                    </p>
                    <p className="text-slate-500 text-xs">
                      {app.mission?.title} · {formatDatetime(app.accepted_at)}
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  En attente
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/admin/missions/new", label: "Nouvelle mission", icon: "➕" },
          { href: "/admin/adventurers/new", label: "Nouvel aventurier", icon: "👤" },
          { href: "/admin/market", label: "Marché des points", icon: "📊" },
          { href: "/admin/payments", label: "Paiements", icon: "💰" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="card-glow-purple rounded-xl bg-card-navy p-4 text-center hover:bg-white/5 transition-colors group"
          >
            <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
              {action.icon}
            </div>
            <p className="text-slate-300 text-sm font-medium">{action.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub: string;
  color: "purple" | "blue" | "gold" | "red" | "green";
  href: string;
}

const colorMap = {
  purple: { bg: "rgba(124,58,237,0.1)", border: "rgba(124,58,237,0.25)", text: "#a855f7" },
  blue: { bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.25)", text: "#60a5fa" },
  gold: { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)", text: "#fbbf24" },
  red: { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)", text: "#f87171" },
  green: { bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.25)", text: "#34d399" },
};

function StatCard({ icon, label, value, sub, color, href }: StatCardProps) {
  const c = colorMap[color];
  return (
    <Link
      href={href}
      className="rounded-2xl p-5 hover:scale-105 transition-transform cursor-pointer"
      style={{ background: c.bg, border: `1px solid ${c.border}` }}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <div className="text-2xl font-bold" style={{ color: c.text }}>
        {value}
      </div>
      <div className="text-slate-400 text-sm mt-0.5">{label}</div>
      <div className="text-slate-600 text-xs mt-0.5">{sub}</div>
    </Link>
  );
}
