import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const ADMIN_COOKIE = "hq_admin_session";
const SESSION_DURATION = 60 * 60 * 24 * 7; // 7 days

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE);
  if (!session) return false;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  return session.value === Buffer.from(adminPassword).toString("base64");
}

export function isAdminAuthenticatedFromRequest(req: NextRequest): boolean {
  const session = req.cookies.get(ADMIN_COOKIE);
  if (!session) return false;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  return session.value === Buffer.from(adminPassword).toString("base64");
}

export function createAdminSession(password: string): string | null {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || password !== adminPassword) return null;
  return Buffer.from(adminPassword).toString("base64");
}

export { ADMIN_COOKIE, SESSION_DURATION };
