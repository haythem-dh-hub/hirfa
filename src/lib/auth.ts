import { cookies } from "next/headers";
import { webcrypto } from "node:crypto";

export const SESSION_COOKIE = "hirfa_admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

const enc = new TextEncoder();

/** Admin is switched on only when both secrets are set in the environment. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD) && (process.env.SESSION_SECRET?.length ?? 0) >= 16;
}

async function sign(message: string): Promise<string> {
  const key = await webcrypto.subtle.importKey(
    "raw",
    enc.encode(process.env.SESSION_SECRET ?? ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await webcrypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(input: string): Promise<boolean> {
  // Compare signed digests so the comparison takes the same time whatever was typed.
  return safeEqual(await sign(`pw:${input}`), await sign(`pw:${process.env.ADMIN_PASSWORD ?? ""}`));
}

export async function createSessionToken(): Promise<string> {
  const exp = Date.now() + SESSION_SECONDS * 1000;
  return `${exp}.${await sign(`session:${exp}`)}`;
}

export async function verifySessionToken(token?: string): Promise<boolean> {
  if (!token || !adminConfigured()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(`session:${exp}`));
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
