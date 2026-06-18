"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AVATAR_OPTIONS } from "@/lib/utils";

export default function NewAdventurerPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    avatar: "⚔️",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/adventurers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      router.push("/admin/adventurers");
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
        <Link href="/admin/adventurers" className="text-slate-400 hover:text-slate-200 transition-colors">
          ← Retour
        </Link>
        <span className="text-slate-600">/</span>
        <h1 className="font-cinzel font-bold text-xl text-slate-100">
          Nouvel aventurier
        </h1>
      </div>

      <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Avatar</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {AVATAR_OPTIONS.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setForm({ ...form, avatar })}
                  className={`w-10 h-10 rounded-lg text-xl transition-all ${
                    form.avatar === avatar
                      ? "bg-purple-600/30 border border-purple-500/50 scale-110"
                      : "bg-white/5 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">
                Prénom <span className="text-red-400">*</span>
              </label>
              <input
                className="input-dark"
                placeholder="Prénom"
                value={form.firstname}
                onChange={(e) => setForm({ ...form, firstname: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">
                Nom <span className="text-red-400">*</span>
              </label>
              <input
                className="input-dark"
                placeholder="Nom de famille"
                value={form.lastname}
                onChange={(e) => setForm({ ...form, lastname: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">
              Email <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              className="input-dark"
              placeholder="aventurier@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Téléphone</label>
            <input
              type="tel"
              className="input-dark"
              placeholder="06XXXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-gold flex-1 py-3 disabled:opacity-60">
              {submitting ? "Création…" : "👤 Créer l'aventurier"}
            </button>
            <Link href="/admin/adventurers" className="btn-ghost py-3 px-5">
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
