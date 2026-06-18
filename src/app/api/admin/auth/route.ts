import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, ADMIN_COOKIE, SESSION_DURATION } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  const token = createAdminSession(password);
  if (!token) {
    return NextResponse.json({ error: "Mot de passe incorrect" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION,
    path: "/",
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(ADMIN_COOKIE);
  return response;
}
