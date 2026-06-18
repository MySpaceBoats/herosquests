import { createServerClient } from "@/lib/supabase";
import Link from "next/link";
import { formatDateShort, STATUS_LABELS } from "@/lib/utils";
import type { HQMission, HQMissionApplication } from "@/lib/types";
import AdminMissionsClient from "./AdminMissionsClient";

export const revalidate = 0;

async function getData() {
  const supabase = createServerClient();

  const [missionsRes, applicationsRes] = await Promise.all([
    supabase
      .from("hq_missions")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("hq_mission_applications")
      .select("*, user:hq_users(firstname, lastname, email, phone, avatar)")
      .order("accepted_at", { ascending: false }),
  ]);

  return {
    missions: (missionsRes.data ?? []) as HQMission[],
    applications: (applicationsRes.data ?? []) as HQMissionApplication[],
  };
}

export default async function AdminMissionsPage() {
  const { missions, applications } = await getData();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-cinzel font-bold text-2xl text-slate-100">Missions</h1>
          <p className="text-slate-500 text-sm mt-1">
            {missions.length} mission{missions.length !== 1 ? "s" : ""} au total
          </p>
        </div>
        <Link href="/admin/missions/new" className="btn-gold text-sm py-2.5 px-5">
          ➕ Nouvelle mission
        </Link>
      </div>

      <AdminMissionsClient missions={missions} applications={applications} />
    </div>
  );
}
