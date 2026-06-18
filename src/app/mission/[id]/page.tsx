"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import type { HQMission } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function MissionPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [mission, setMission] = useState<HQMission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    comment: "",
  });

  useEffect(() => {
    fetch(`/api/missions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.mission) setMission(data.mission);
        else router.push("/");
      })
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [id, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/missions/${id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur lors de l'envoi");
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4 animate-pulse">⚔️</div>
            <p className="text-slate-400">Chargement de la quête…</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!mission) return null;

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto px-4 py-10 w-full">
        {/* Back */}
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-6 transition-colors">
          ← Retour aux quêtes
        </Link>

        {success ? (
          /* Success state */
          <div className="card-glow-purple rounded-2xl bg-card-navy p-10 text-center animate-fade-in">
            <div className="text-7xl mb-4 celebrate">🎉</div>
            <h2 className="font-cinzel font-bold text-2xl text-slate-100 mb-2">
              Mission acceptée !
            </h2>
            <p className="text-slate-400 mb-6">
              Un email de confirmation vient d'être envoyé. Accomplis cette quête et remporte tes points !
            </p>
            <div className="bg-purple-600/10 border border-purple-500/20 rounded-xl p-4 mb-6 inline-block">
              <p className="text-slate-300">
                {mission.emoji} <strong>{mission.title}</strong>
              </p>
              <p className="text-amber-400 font-bold mt-1">
                ⭐ Récompense : {mission.reward_points} points
              </p>
            </div>
            <div>
              <Link href="/" className="btn-primary">
                Voir d'autres quêtes
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Mission header */}
            <div className="card-glow-purple rounded-2xl bg-card-navy p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600/30 to-violet-900/50 flex items-center justify-center text-3xl border border-purple-500/20">
                  {mission.emoji || "⚔️"}
                </div>
                <div>
                  <h1 className="font-cinzel font-bold text-xl text-slate-100">
                    {mission.title}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-0.5 text-amber-300 text-sm font-bold">
                      ⭐ {mission.reward_points} points
                    </span>
                    {mission.status !== "available" && (
                      <span className="status-closed text-xs px-2 py-0.5 rounded-full">
                        {mission.status === "closed" ? "Fermée" : "Terminée"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {mission.description && (
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                  {mission.description}
                </p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                {mission.date && (
                  <span>📅 {formatDate(mission.date)}</span>
                )}
                {mission.address && (
                  <span>📍 {mission.address}</span>
                )}
              </div>
            </div>

            {/* Form */}
            {mission.status === "available" ? (
              <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
                <h2 className="font-cinzel font-semibold text-lg text-slate-100 mb-5">
                  J'accepte cette mission
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      placeholder="ton@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-1.5">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      className="input-dark"
                      placeholder="06XXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-1.5">
                      Commentaire <span className="text-slate-600 text-xs">(optionnel)</span>
                    </label>
                    <textarea
                      className="input-dark resize-none"
                      rows={3}
                      placeholder="Une remarque, une question…"
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    />
                  </div>

                  {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full text-base py-3 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Envoi en cours…" : "⚔️ J'accepte cette mission"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-10 card-glow-purple rounded-2xl bg-card-navy">
                <div className="text-4xl mb-3">🔒</div>
                <p className="text-slate-400">Cette mission n'est plus disponible.</p>
                <Link href="/" className="btn-primary mt-4 inline-flex">
                  Voir d'autres quêtes
                </Link>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
