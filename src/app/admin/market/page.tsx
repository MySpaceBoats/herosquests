"use client";

import { useEffect, useState } from "react";
import { MOOD_OPTIONS, WEATHER_OPTIONS, ENERGY_OPTIONS, computePointValue, getVariationPct } from "@/lib/utils";
import type { HQPointMarket } from "@/lib/types";

export default function MarketPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState<HQPointMarket[]>([]);

  const [form, setForm] = useState({
    mood: 3,
    weather: 3,
    energy: 3,
    bonus: 0,
  });

  const previewValue = computePointValue(form);

  useEffect(() => {
    fetch("/api/market")
      .then((r) => r.json())
      .then((data) => {
        if (data.current) {
          setForm({
            mood: data.current.mood,
            weather: data.current.weather,
            energy: data.current.energy,
            bonus: data.current.bonus,
          });
        }
        setHistory(data.history ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, point_value: previewValue }),
      });
      if (res.ok) {
        setSaved(true);
        const data = await res.json();
        setHistory((prev) => [data.market, ...prev].slice(0, 10));
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  const previousValue = history[1]?.point_value;
  const variation = previousValue ? getVariationPct(previewValue, Number(previousValue)) : null;

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center py-20">
        <div className="text-slate-400">Chargement…</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="font-cinzel font-bold text-2xl text-slate-100">Marché des Points</h1>
        <p className="text-slate-500 text-sm mt-1">
          Ajuste les facteurs pour définir la valeur du point du jour.
        </p>
      </div>

      {/* Preview */}
      <div className="card-glow-gold rounded-2xl p-6 text-center"
        style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(124,58,237,0.08) 100%)" }}>
        <p className="text-slate-400 text-sm mb-1">Valeur calculée aujourd'hui</p>
        <div className="text-5xl font-bold text-amber-400 mb-1">
          {previewValue.toFixed(2)} <span className="text-2xl">DH</span>
        </div>
        <div className="text-lg text-slate-300">⭐ 1 point</div>
        {variation !== null && (
          <div className={`mt-2 text-sm font-semibold ${variation >= 0 ? "text-green-400" : "text-red-400"}`}>
            {variation >= 0 ? "↗" : "↘"} {variation >= 0 ? "+" : ""}{variation}% par rapport à hier
          </div>
        )}
      </div>

      {/* Factors */}
      <div className="card-glow-purple rounded-2xl bg-card-navy p-6 space-y-6">
        <h2 className="font-cinzel font-semibold text-slate-200">Facteurs du jour</h2>

        {/* Mood */}
        <FactorSelector
          label="😊 Humeur"
          description="L'ambiance générale de la famille"
          options={MOOD_OPTIONS}
          value={form.mood}
          onChange={(v) => setForm({ ...form, mood: v })}
        />

        {/* Weather */}
        <FactorSelector
          label="🌤️ Météo"
          description="La météo d'aujourd'hui"
          options={WEATHER_OPTIONS}
          value={form.weather}
          onChange={(v) => setForm({ ...form, weather: v })}
        />

        {/* Energy */}
        <FactorSelector
          label="⚡ Énergie"
          description="Le niveau d'énergie de la guilde"
          options={ENERGY_OPTIONS}
          value={form.energy}
          onChange={(v) => setForm({ ...form, energy: v })}
        />

        {/* Bonus */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            🎁 Bonus spécial
          </label>
          <p className="text-slate-500 text-xs mb-2">Montant additionnel en DH (occasion spéciale, fête, etc.)</p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              className="input-dark w-32"
              value={form.bonus}
              onChange={(e) => setForm({ ...form, bonus: parseFloat(e.target.value) || 0 })}
            />
            <span className="text-slate-400">DH</span>
          </div>
        </div>

        {/* Formula explanation */}
        <div className="bg-white/3 rounded-xl p-4 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-400">Formule de calcul :</p>
          <p>Valeur = Base(1.00) × Humeur({(0.8 + (form.mood - 1) * 0.1).toFixed(2)}) × Météo({(0.9 + (form.weather - 1) * 0.05).toFixed(2)}) × Énergie({(0.9 + (form.energy - 1) * 0.05).toFixed(2)}) + Bonus({form.bonus})</p>
          <p className="text-amber-400 font-medium">= {previewValue.toFixed(2)} DH</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-gold w-full py-3 text-base disabled:opacity-60"
        >
          {saving ? "Sauvegarde…" : saved ? "✓ Sauvegardé !" : "📊 Publier le cours du jour"}
        </button>
      </div>

      {/* History */}
      {history.length > 1 && (
        <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h2 className="font-cinzel font-semibold text-slate-200">Historique des cours</h2>
          </div>
          <div className="divide-y divide-white/5">
            {history.map((entry, i) => (
              <div key={entry.id} className="flex items-center justify-between px-5 py-3">
                <div className="text-slate-400 text-sm">
                  {new Date(entry.date).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-400 font-bold">
                    {Number(entry.point_value).toFixed(2)} DH
                  </span>
                  {i < history.length - 1 && (
                    <span
                      className={`text-xs ${
                        Number(entry.point_value) >= Number(history[i + 1]?.point_value)
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {Number(entry.point_value) >= Number(history[i + 1]?.point_value) ? "↗" : "↘"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FactorSelector({
  label,
  description,
  options,
  value,
  onChange,
}: {
  label: string;
  description: string;
  options: { value: number; emoji: string; label: string }[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-0.5">{label}</label>
      <p className="text-slate-500 text-xs mb-2">{description}</p>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            title={opt.label}
            className={`flex-1 rounded-xl py-3 text-2xl transition-all border ${
              value === opt.value
                ? "bg-purple-600/25 border-purple-500/50 scale-105 shadow-glow-sm"
                : "bg-white/3 border-white/10 hover:bg-white/8 hover:scale-102"
            }`}
          >
            {opt.emoji}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-1 text-center">
        {options.find((o) => o.value === value)?.label}
      </p>
    </div>
  );
}
