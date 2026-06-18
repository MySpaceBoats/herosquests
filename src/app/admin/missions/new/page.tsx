"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MISSION_EMOJIS } from "@/lib/utils";

export default function NewMissionPage() {
  const router = useRouter();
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
    status: "available" as "available" | "closed",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/missions", {
        method: "POST",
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

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/missions" className="text-slate-400 hover:text-slate-200 transition-colors">
          ← Retour
        </Link>
        <span className="text-slate-600">/</span>
        <h1 className="font-cinzel font-bold text-xl text-slate-100">
          Nouvelle mission
        </h1>
      </div>

      <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Emoji selector */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Emoji de la mission</label>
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
            <input
              className="input-dark w-24 text-center text-xl"
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              maxLength={4}
            />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">
              Titre <span className="text-red-400">*</span>
            </label>
            <input
              className="input-dark"
              placeholder="Ex: Nettoyer le salon"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Description</label>
            <textarea
              className="input-dark resize-none"
              rows={3}
              placeholder="Décris la mission en détail…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {/* Points & max participants */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">
                Points de récompense <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                className="input-dark"
                min={1}
                value={form.reward_points}
                onChange={(e) => setForm({ ...form, reward_points: parseInt(e.target.value) || 1 })}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">
                Participants max
              </label>
              <input
                type="number"
                className="input-dark"
                min={1}
                value={form.max_participants}
                onChange={(e) => setForm({ ...form, max_participants: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>

          {/* Date & Address */}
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
                placeholder="Ex: Appartement"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">
              Image (URL) <span className="text-slate-600 text-xs">— optionnel</span>
            </label>
            <input
              type="url"
              className="input-dark"
              placeholder="https://…"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Statut initial</label>
            <select
              className="input-dark"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "available" | "closed" })}
            >
              <option value="available">Disponible (publiée immédiatement)</option>
              <option value="closed">Fermée (brouillon)</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-gold flex-1 py-3 disabled:opacity-60"
            >
              {submitting ? "Publication…" : "🚀 Publier la mission"}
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
