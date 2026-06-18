import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = createServerClient();

  const { data } = await supabase
    .from("hq_point_market")
    .select("*")
    .order("date", { ascending: false })
    .limit(10);

  const history = data ?? [];
  const current = history[0] ?? null;

  return NextResponse.json({ current, history });
}
