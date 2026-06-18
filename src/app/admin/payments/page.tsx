import { createServerClient } from "@/lib/supabase";
import type { HQUser, HQPayment, HQPointMarket } from "@/lib/types";
import { formatPoints } from "@/lib/utils";
import PaymentsClient from "./PaymentsClient";

export const revalidate = 0;

async function getData() {
  const supabase = createServerClient();

  const [adventurersRes, paymentsRes, marketRes] = await Promise.all([
    supabase.from("hq_users").select("*").eq("role", "adventurer").order("points", { ascending: false }),
    supabase
      .from("hq_payments")
      .select("*, user:hq_users(firstname, lastname, avatar)")
      .order("created_at", { ascending: false }),
    supabase
      .from("hq_point_market")
      .select("point_value")
      .order("date", { ascending: false })
      .limit(1)
      .single(),
  ]);

  return {
    adventurers: (adventurersRes.data ?? []) as HQUser[],
    payments: (paymentsRes.data ?? []) as HQPayment[],
    currentPointValue: Number(marketRes.data?.point_value ?? 1),
  };
}

export default async function PaymentsPage() {
  const { adventurers, payments, currentPointValue } = await getData();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-cinzel font-bold text-2xl text-slate-100">Paiements</h1>
        <p className="text-slate-500 text-sm mt-1">
          Convertissez les points des aventuriers en argent réel.
        </p>
      </div>

      <PaymentsClient
        adventurers={adventurers}
        payments={payments}
        currentPointValue={currentPointValue}
      />
    </div>
  );
}
