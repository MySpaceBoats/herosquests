"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { HQMission, HQMissionApplication } from "@/lib/types";
import { formatDateShort, STATUS_LABELS } from "@/lib/utils";

interface Props {
  missions: HQMission[];
  applications: HQMissionApplication[];
}

export default function AdminMissionsClient({ missions, applications }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"missions" | "applications">("missions");
  const [updating, setUpdating] = useState<string | null>(null);

  const pendingApps = applications.filter((a) => a.status === "pending");

  async function updateMissionStatus(id: string, status: string) {
    setUpdating(id);
    try {
      await fetch(`/api/admin/missions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  async function deleteMission(id: string) {
    if (!confirm("Supprimer cette mission ?")) return;
    setUpdating(id);
    try {
      await fetch(`/api/admin/missions/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  async function updateApplicationStatus(id: string, status: string, pointsAwarded?: number) {
    setUpdating(id);
    try {
      await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, points_awarded: pointsAwarded }),
      });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 bg-card-dark rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab("missions")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "missions"
              ? "bg-purple-600/30 text-purple-300"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          ⚔️ Missions ({missions.length})
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "applications"
              ? "bg-purple-600/30 text-purple-300"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          📬 Demandes
          {pendingApps.length > 0 && (
            <span className="ml-1.5 bg-amber-500 text-amber-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {pendingApps.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "missions" ? (
        <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
          {missions.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <div className="text-4xl mb-3">📋</div>
              <p>Aucune mission créée.</p>
              <Link href="/admin/missions/new" className="btn-primary mt-4 inline-flex text-sm py-2 px-4">
                Créer la première mission
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5 text-left">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Mission</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Points</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Statut</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {missions.map((mission) => (
                    <tr key={mission.id} className="hover:bg-white/2 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{mission.emoji}</span>
                          <div>
                            <p className="text-slate-200 font-medium text-sm">{mission.title}</p>
                            {mission.address && (
                              <p className="text-slate-500 text-xs">📍 {mission.address}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-amber-400 font-bold">⭐ {mission.reward_points}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-400 text-sm">
                        {mission.date ? formatDateShort(mission.date) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium status-${mission.status}`}>
                          {STATUS_LABELS[mission.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/admin/missions/${mission.id}/edit`}
                            className="text-xs btn-ghost py-1.5 px-3"
                          >
                            Modifier
                          </Link>
                          {mission.status === "available" && (
                            <button
                              onClick={() => updateMissionStatus(mission.id, "closed")}
                              disabled={updating === mission.id}
                              className="text-xs py-1.5 px-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                            >
                              Fermer
                            </button>
                          )}
                          {mission.status === "closed" && (
                            <button
                              onClick={() => updateMissionStatus(mission.id, "available")}
                              disabled={updating === mission.id}
                              className="text-xs py-1.5 px-3 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                            >
                              Rouvrir
                            </button>
                          )}
                          {mission.status !== "completed" && (
                            <button
                              onClick={() => updateMissionStatus(mission.id, "completed")}
                              disabled={updating === mission.id}
                              className="text-xs py-1.5 px-3 rounded-lg bg-slate-500/10 text-slate-400 border border-slate-500/20 hover:bg-slate-500/20 transition-colors disabled:opacity-50"
                            >
                              Terminer
                            </button>
                          )}
                          <button
                            onClick={() => deleteMission(mission.id)}
                            disabled={updating === mission.id}
                            className="text-xs py-1.5 px-3 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/25 transition-colors disabled:opacity-50"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Applications tab */
        <ApplicationsPanel applications={applications} updating={updating} onUpdate={updateApplicationStatus} />
      )}
    </div>
  );
}

function ApplicationsPanel({
  applications,
  updating,
  onUpdate,
}: {
  applications: HQMissionApplication[];
  updating: string | null;
  onUpdate: (id: string, status: string, points?: number) => Promise<void>;
}) {
  const [pointsInput, setPointsInput] = useState<Record<string, string>>({});

  return (
    <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
      {applications.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">📭</div>
          <p>Aucune demande reçue pour l'instant.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {applications.map((app) => (
            <div key={app.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {(app.mission as HQMission | undefined)?.emoji ?? "⚔️"}
                  </span>
                  <div>
                    <p className="text-slate-200 font-semibold">
                      {app.applicant_firstname} {app.applicant_lastname}
                    </p>
                    <p className="text-slate-500 text-xs">
                      {(app.mission as HQMission | undefined)?.title ?? "Mission"} ·{" "}
                      {app.applicant_email}
                    </p>
                    {app.applicant_phone && (
                      <p className="text-slate-500 text-xs">📱 {app.applicant_phone}</p>
                    )}
                    {app.comment && (
                      <p className="text-slate-400 text-xs mt-1 italic">"{app.comment}"</p>
                    )}
                  </div>
                </div>

                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    app.status === "pending"
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      : app.status === "completed"
                      ? "bg-green-500/10 text-green-400 border border-green-500/20"
                      : app.status === "approved"
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                  }`}
                >
                  {STATUS_LABELS[app.status]}
                </span>
              </div>

              {app.status === "pending" && (
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={() => onUpdate(app.id, "approved")}
                    disabled={updating === app.id}
                    className="text-sm py-1.5 px-3 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors disabled:opacity-50"
                  >
                    ✓ Approuver
                  </button>
                  <button
                    onClick={() => onUpdate(app.id, "rejected")}
                    disabled={updating === app.id}
                    className="text-sm py-1.5 px-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                  >
                    ✗ Rejeter
                  </button>
                </div>
              )}

              {app.status === "approved" && (
                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    type="number"
                    className="input-dark w-28 text-sm py-1.5"
                    placeholder="Points"
                    value={pointsInput[app.id] ?? (app.mission as HQMission | undefined)?.reward_points ?? ""}
                    onChange={(e) => setPointsInput({ ...pointsInput, [app.id]: e.target.value })}
                  />
                  <button
                    onClick={() =>
                      onUpdate(
                        app.id,
                        "completed",
                        parseInt(pointsInput[app.id] ?? String((app.mission as HQMission | undefined)?.reward_points ?? 0))
                      )
                    }
                    disabled={updating === app.id}
                    className="text-sm py-1.5 px-3 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                  >
                    ⭐ Marquer complétée & attribuer pts
                  </button>
                </div>
              )}

              {app.status === "completed" && app.points_awarded && (
                <p className="text-green-400 text-sm">
                  ✓ {app.points_awarded} points attribués
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
