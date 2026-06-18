import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const supabase = createServerClient();

  const updateData: Record<string, unknown> = { status: body.status };

  if (body.status === "completed") {
    updateData.completed_at = new Date().toISOString();
    if (body.points_awarded) updateData.points_awarded = body.points_awarded;
  }

  const { data: app, error } = await supabase
    .from("hq_mission_applications")
    .update(updateData)
    .eq("id", id)
    .select("*, mission:hq_missions(reward_points)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Award points to user if completed
  if (body.status === "completed" && app.user_id) {
    const pointsToAward =
      body.points_awarded ?? (app.mission as { reward_points?: number })?.reward_points ?? 0;

    if (pointsToAward > 0) {
      const { data: user } = await supabase
        .from("hq_users")
        .select("points")
        .eq("id", app.user_id)
        .single();

      if (user) {
        await supabase
          .from("hq_users")
          .update({ points: user.points + pointsToAward })
          .eq("id", app.user_id);
      }
    }
  }

  return NextResponse.json({ application: app });
}
