import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const supabase = createServerClient();

  if (body.points_delta !== undefined) {
    // Increment/decrement points
    const { data: user } = await supabase
      .from("hq_users")
      .select("points")
      .eq("id", id)
      .single();

    const newPoints = Math.max(0, (user?.points ?? 0) + body.points_delta);
    const { data, error } = await supabase
      .from("hq_users")
      .update({ points: newPoints })
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ user: data });
  }

  // General update
  const updateData: Record<string, unknown> = {};
  const allowed = ["firstname", "lastname", "email", "phone", "avatar", "points"];
  for (const key of allowed) {
    if (key in body) updateData[key] = body[key];
  }

  const { data, error } = await supabase
    .from("hq_users")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ user: data });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createServerClient();

  const { error } = await supabase.from("hq_users").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
