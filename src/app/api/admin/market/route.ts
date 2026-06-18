import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = createServerClient();

  const today = new Date().toISOString().split("T")[0];

  // Upsert today's market entry
  const { data, error } = await supabase
    .from("hq_point_market")
    .upsert(
      {
        date: today,
        point_value: body.point_value,
        mood: body.mood,
        weather: body.weather,
        energy: body.energy,
        bonus: body.bonus ?? 0,
      },
      { onConflict: "date" }
    )
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ market: data });
}
