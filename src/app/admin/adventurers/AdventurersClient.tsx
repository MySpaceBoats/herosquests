"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { HQUser } from "@/lib/types";
import { formatPoints } from "@/lib/utils";
import LevelBadge from "@/components/ui/LevelBadge";

export default function AdventurersClient({ adventurers }: { adventurers: HQUser[] }) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);
  const [awardingPoints, setAwardingPoints] = useState<string | null>(null);
  const [pointsInput, setPointsInput] = useState<Record<string, string>>({});

  async function awardPoints(userId: string) {
    const points = parseInt(pointsInput[userId] ?? "0");
    if (!points || isNaN(points)) return;

    setUpdating(userId);
    try {
      await fetch(`/api/admin/adventurers/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points_delta: points }),
      });
      setAwardingPoints(null);
      setPointsInput({ ...pointsInput, [userId]: "" });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  async function deleteAdventurer(id: string) {
    if (!confirm("Supprimer cet aventurier ?")) return;
    setUpdating(id);
    try {
      await fetch(`/api/admin/adventurers/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  if (adventurers.length === 0) {
    return (
      <div className="text-center py-20 card-glow-purple rounded-2xl bg-card-navy">
        <div className="text-5xl mb-4">👥</div>
        <h3 className="font-cinzel font-bold text-xl text-slate-300 mb-2">
          Aucun aventurier
        </h3>
        <p className="text-slate-500 mb-4">La guilde attend ses premiers héros.</p>
        <Link href="/admin/adventurers/new" className="btn-primary inline-flex">
          Ajouter le premier aventurier
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {adventurers.map((user) => (
        <div key={user.id} className="card-glow-purple rounded-2xl bg-card-navy p-5 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600/20 to-violet-900/40 flex items-center justify-center text-2xl border border-purple-500/20 flex-shrink-0">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-100 truncate">
                {user.firstname} {user.lastname}
              </p>
              <p className="text-slate-500 text-xs truncate">{user.email}</p>
              <div className="mt-1">
                <LevelBadge points={user.points} size="sm" />
              </div>
            </div>
          </div>

          {/* Points */}
          <div className="flex items-center justify-between bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3">
            <span className="text-slate-400 text-sm">Points</span>
            <span className="text-amber-400 font-bold text-lg">
              {formatPoints(user.points)} ⭐
            </span>
          </div>

          {/* Award points */}
          {awardingPoints === user.id ? (
            <div className="flex gap-2">
              <input
                type="number"
                className="input-dark flex-1 text-sm py-2"
                placeholder="Nombre de points"
                value={pointsInput[user.id] ?? ""}
                onChange={(e) => setPointsInput({ ...pointsInput, [user.id]: e.target.value })}
                autoFocus
              />
              <button
                onClick={() => awardPoints(user.id)}
                disabled={updating === user.id}
                className="btn-gold text-sm py-2 px-3 disabled:opacity-60"
              >
                ✓
              </button>
              <button
                onClick={() => setAwardingPoints(null)}
                className="btn-ghost text-sm py-2 px-3"
              >
                ✗
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setAwardingPoints(user.id)}
                className="btn-primary text-sm py-2 flex-1"
              >
                ⭐ Attribuer des points
              </button>
              <Link
                href={`/profile/${user.id}`}
                target="_blank"
                className="btn-ghost text-sm py-2 px-3"
                title="Voir le profil"
              >
                👁
              </Link>
              <button
                onClick={() => deleteAdventurer(user.id)}
                disabled={updating === user.id}
                className="text-sm py-2 px-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                title="Supprimer"
              >
                🗑
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
