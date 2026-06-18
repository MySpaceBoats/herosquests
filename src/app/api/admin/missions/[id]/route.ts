import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const supabase = createServerClient();

  const updateData: Record<string, unknown> = {};
  const allowed = ["title", "description", "emoji", "reward_points", "date", "address", "image", "max_participants", "status"];
  for (const key of allowed) {
    if (key in body) updateData[key] = body[key] || null;
    if (key === "reward_points" || key === "max_participants") {
      if (key in body) updateData[key] = body[key];
    }
  }

  const { data, error } = await supabase
    .from("hq_missions")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mission: data });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createServerClient();

  const { error } = await supabase.from("hq_missions").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
