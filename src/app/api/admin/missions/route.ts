import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import { sendNewMissionEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("hq_missions")
    .insert({
      title: body.title,
      description: body.description || null,
      emoji: body.emoji || "⚔️",
      reward_points: body.reward_points,
      date: body.date || null,
      address: body.address || null,
      image: body.image || null,
      max_participants: body.max_participants || 1,
      status: body.status || "available",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Send email to all adventurers if mission is available
  if (data.status === "available") {
    const { data: adventurers } = await supabase
      .from("hq_users")
      .select("email")
      .eq("role", "adventurer");

    if (adventurers && adventurers.length > 0) {
      const emails = adventurers.map((a) => a.email);
      const missionUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/mission/${data.id}`;
      await sendNewMissionEmail(emails, data, missionUrl);
    }
  }

  return NextResponse.json({ mission: data }, { status: 201 });
}
