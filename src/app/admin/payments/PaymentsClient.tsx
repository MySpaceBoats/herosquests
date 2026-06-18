"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { HQUser, HQPayment } from "@/lib/types";
import { formatPoints, formatCurrency, formatDateShort } from "@/lib/utils";

interface Props {
  adventurers: HQUser[];
  payments: HQPayment[];
  currentPointValue: number;
}

export default function PaymentsClient({ adventurers, payments, currentPointValue }: Props) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  const [form, setForm] = useState({
    user_id: "",
    points: "",
  });

  const selectedUser = adventurers.find((a) => a.id === form.user_id);
  const pointsNum = parseInt(form.points) || 0;
  const amount = parseFloat((pointsNum * currentPointValue).toFixed(2));

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.user_id || !pointsNum) return;
    setCreating(true);

    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: form.user_id,
          points: pointsNum,
          amount,
        }),
      });

      if (res.ok) {
        setForm({ user_id: "", points: "" });
        router.refresh();
      }
    } finally {
      setCreating(false);
    }
  }

  async function markAsPaid(paymentId: string) {
    setUpdating(paymentId);
    try {
      await fetch(`/api/admin/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "paid" }),
      });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  const pendingPayments = payments.filter((p) => p.status === "pending");
  const paidPayments = payments.filter((p) => p.status === "paid");

  return (
    <div className="space-y-6">
      {/* Create payment */}
      <div className="card-glow-purple rounded-2xl bg-card-navy p-6">
        <h2 className="font-cinzel font-semibold text-slate-200 mb-4">
          💰 Nouveau paiement
        </h2>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Aventurier</label>
              <select
                className="input-dark"
                value={form.user_id}
                onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                required
              >
                <option value="">Choisir un aventurier…</option>
                {adventurers.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.avatar} {a.firstname} {a.lastname} — {formatPoints(a.points)} pts
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Points à convertir</label>
              <input
                type="number"
                className="input-dark"
                min={1}
                max={selectedUser?.points}
                placeholder="Ex: 100"
                value={form.points}
                onChange={(e) => setForm({ ...form, points: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Preview */}
          {pointsNum > 0 && (
            <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4 flex items-center justify-between">
              <div className="text-slate-400 text-sm">
                <span className="text-slate-200 font-semibold">{selectedUser?.firstname ?? "?"}</span>
                {" · "}{formatPoints(pointsNum)} pts × {currentPointValue.toFixed(2)} DH
              </div>
              <div className="text-amber-400 font-bold text-xl">
                {formatCurrency(amount)}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={creating || !form.user_id || !pointsNum}
            className="btn-gold py-3 disabled:opacity-60"
          >
            {creating ? "Création…" : "Créer le paiement"}
          </button>
        </form>
      </div>

      {/* Current point value info */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span>⭐</span>
        <span>Valeur actuelle du point :</span>
        <span className="text-amber-400 font-semibold">{currentPointValue.toFixed(2)} DH</span>
      </div>

      {/* Pending payments */}
      {pendingPayments.length > 0 && (
        <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h2 className="font-cinzel font-semibold text-slate-200">
              ⏳ En attente ({pendingPayments.length})
            </h2>
          </div>
          <div className="divide-y divide-white/5">
            {pendingPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between gap-3 px-5 py-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{payment.user?.avatar ?? "👤"}</span>
                  <div>
                    <p className="text-slate-200 font-medium text-sm">
                      {payment.user?.firstname ?? payment.user_name ?? "—"}{" "}
                      {payment.user?.lastname ?? ""}
                    </p>
                    <p className="text-slate-500 text-xs">
                      {formatPoints(payment.points)} points · {formatDateShort(payment.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-400 font-bold text-lg">
                    {formatCurrency(Number(payment.amount))}
                  </span>
                  <button
                    onClick={() => markAsPaid(payment.id)}
                    disabled={updating === payment.id}
                    className="btn-gold text-sm py-2 px-4 disabled:opacity-60"
                  >
                    {updating === payment.id ? "…" : "✓ Marquer payé"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment history */}
      <div className="card-glow-purple rounded-2xl bg-card-navy overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="font-cinzel font-semibold text-slate-200">
            📋 Historique des paiements
          </h2>
        </div>

        {payments.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <div className="text-3xl mb-2">📋</div>
            <p>Aucun paiement enregistré.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5 text-left">
                  <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Aventurier</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Points</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Montant</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Date</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4 text-slate-200 text-sm">
                      {payment.user?.avatar ?? "👤"}{" "}
                      {payment.user?.firstname ?? payment.user_name ?? "—"}{" "}
                      {payment.user?.lastname ?? ""}
                    </td>
                    <td className="px-5 py-4 text-amber-400 font-bold">
                      {formatPoints(payment.points)} ⭐
                    </td>
                    <td className="px-5 py-4 text-slate-200 font-semibold">
                      {formatCurrency(Number(payment.amount))}
                    </td>
                    <td className="px-5 py-4 text-slate-400 text-sm">
                      {formatDateShort(payment.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full ${
                          payment.status === "paid"
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {payment.status === "paid" ? "✓ Payé" : "En attente"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
