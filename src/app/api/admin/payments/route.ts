import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = createServerClient();

  // Get user name for record
  const { data: user } = await supabase
    .from("hq_users")
    .select("firstname, lastname, points")
    .eq("id", body.user_id)
    .single();

  const { data, error } = await supabase
    .from("hq_payments")
    .insert({
      user_id: body.user_id,
      user_name: user ? `${user.firstname} ${user.lastname}` : null,
      points: body.points,
      amount: body.amount,
      status: "pending",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Deduct points from user
  if (user) {
    await supabase
      .from("hq_users")
      .update({ points: Math.max(0, user.points - body.points) })
      .eq("id", body.user_id);
  }

  return NextResponse.json({ payment: data }, { status: 201 });
}
