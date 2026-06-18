"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MISSION_EMOJIS } from "@/lib/utils";
import type { HQMission } from "@/lib/types";

export default function EditMissionPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    emoji: "⚔️",
    reward_points: 20,
    date: "",
    address: "",
    image: "",
    max_participants: 1,
    status: "available" as HQMission["status"],
  });

  useEffect(() => {
    fetch(`/api/missions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.mission) {
          const m = data.mission as HQMission;
          setForm({
            title: m.title,
            description: m.description ?? "",
            emoji: m.emoji ?? "⚔️",
            reward_points: m.reward_points,
            date: m.date ?? "",
            address: m.address ?? "",
            image: m.image ?? "",
            max_participants: m.max_participants ?? 1,
            status: m.status,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/missions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      router.push("/admin/missions");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center py-20">
        <div className="text-slate-400">Chargement…</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/missions" className="text-slate-400 hover:text-slate-200 transition-colors">
          ← Retour
        </Link>
        <span className="text-slate-600">/</span>
        <h1 className="font-cinzel font-bold text-xl text-slate-100">Modifier la mission</h1>
      </div>

      <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Emoji selector */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Emoji</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {MISSION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setForm({ ...form, emoji })}
                  className={`w-10 h-10 rounded-lg text-xl transition-all ${
                    form.emoji === emoji
                      ? "bg-purple-600/30 border border-purple-500/50 scale-110"
                      : "bg-white/5 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Titre *</label>
            <input
              className="input-dark"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Description</label>
            <textarea
              className="input-dark resize-none"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Points</label>
              <input
                type="number"
                className="input-dark"
                min={1}
                value={form.reward_points}
                onChange={(e) => setForm({ ...form, reward_points: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Participants max</label>
              <input
                type="number"
                className="input-dark"
                min={1}
                value={form.max_participants}
                onChange={(e) => setForm({ ...form, max_participants: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Date</label>
              <input
                type="date"
                className="input-dark"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Lieu</label>
              <input
                className="input-dark"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Statut</label>
            <select
              className="input-dark"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as HQMission["status"] })}
            >
              <option value="available">Disponible</option>
              <option value="closed">Fermée</option>
              <option value="completed">Terminée</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-gold flex-1 py-3 disabled:opacity-60">
              {submitting ? "Sauvegarde…" : "💾 Sauvegarder"}
            </button>
            <Link href="/admin/missions" className="btn-ghost py-3 px-5">
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
