import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import { sendMissionAcceptedEmail, sendAdminNotificationEmail } from "@/lib/email";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const supabase = createServerClient();

  // Validate required fields
  if (!body.firstname || !body.lastname || !body.email) {
    return NextResponse.json({ error: "Prénom, nom et email sont requis." }, { status: 400 });
  }

  // Check mission exists and is available
  const { data: mission } = await supabase
    .from("hq_missions")
    .select("*")
    .eq("id", id)
    .single();

  if (!mission) {
    return NextResponse.json({ error: "Mission non trouvée." }, { status: 404 });
  }

  if (mission.status !== "available") {
    return NextResponse.json({ error: "Cette mission n'est plus disponible." }, { status: 409 });
  }

  // Find matching user by email
  const { data: matchedUser } = await supabase
    .from("hq_users")
    .select("id")
    .eq("email", body.email)
    .single();

  // Create application
  const { data: application, error } = await supabase
    .from("hq_mission_applications")
    .insert({
      mission_id: id,
      user_id: matchedUser?.id ?? null,
      applicant_firstname: body.firstname,
      applicant_lastname: body.lastname,
      applicant_email: body.email,
      applicant_phone: body.phone || null,
      comment: body.comment || null,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: "Erreur lors de l'enregistrement." }, { status: 500 });
  }

  // Send emails asynchronously
  const adventurerName = `${body.firstname} ${body.lastname}`;
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@heroquest.family";

  await Promise.allSettled([
    sendMissionAcceptedEmail(body.email, adventurerName, mission),
    sendAdminNotificationEmail(adminEmail, {
      firstname: body.firstname,
      lastname: body.lastname,
      email: body.email,
      phone: body.phone,
    }, mission),
  ]);

  return NextResponse.json({ application }, { status: 201 });
}
