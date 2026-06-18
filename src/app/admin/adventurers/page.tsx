import { createServerClient } from "@/lib/supabase";
import Link from "next/link";
import type { HQUser } from "@/lib/types";
import { formatPoints } from "@/lib/utils";
import LevelBadge from "@/components/ui/LevelBadge";
import AdventurersClient from "./AdventurersClient";

export const revalidate = 0;

async function getData() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("hq_users")
    .select("*")
    .eq("role", "adventurer")
    .order("points", { ascending: false });

  return { adventurers: (data ?? []) as HQUser[] };
}

export default async function AdventurersPage() {
  const { adventurers } = await getData();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-cinzel font-bold text-2xl text-slate-100">Aventuriers</h1>
          <p className="text-slate-500 text-sm mt-1">
            {adventurers.length} membre{adventurers.length !== 1 ? "s" : ""} dans la guilde
          </p>
        </div>
        <Link href="/admin/adventurers/new" className="btn-gold text-sm py-2.5 px-5">
          ➕ Nouvel aventurier
        </Link>
      </div>

      <AdventurersClient adventurers={adventurers} />
    </div>
  );
}
