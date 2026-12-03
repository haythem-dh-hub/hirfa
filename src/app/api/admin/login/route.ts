import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_SECONDS, adminConfigured, checkPassword, createSessionToken } from "@/lib/auth";

const attempts = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { error: "Admin is not set up. Add ADMIN_PASSWORD and SESSION_SECRET to .env.local and restart." },
      { status: 503 },
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const prev = attempts.get(ip);
  if (prev && now - prev.t < 60_000 && prev.n >= 5) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute and try again." }, { status: 429 });
  }

  let password = "";
  try {
    password = String(((await req.json()) as { password?: string }).password ?? "");
  } catch {
    /* empty body */
  }

  if (!(await checkPassword(password))) {
    attempts.set(ip, !prev || now - prev.t >= 60_000 ? { n: 1, t: now } : { n: prev.n + 1, t: prev.t });
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
