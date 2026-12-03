import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

/**
 * Admin login: one password, no accounts, no session table.
 *
 * - The password is the ADMIN_PASSWORD secret (never in the code).
 * - Logging in sets a cookie holding an expiry time plus an HMAC signature of it.
 *   The signing key mixes AUTH_SECRET with the password, so changing either one
 *   logs every device out at once.
 * - Wrong passwords are limited to 5 per 5 minutes per visitor (IP), counted in D1;
 *   if that count can't be read, login is refused rather than left open.
 * - Every admin page and admin action calls requireAdmin() first.
 *   (Server Actions also only accept requests from this site's own origin.)
 */

const COOKIE = "ap_admin";
const SESSION_DAYS = 30;
const MAX_TRIES = 5;
const WINDOW_MS = 5 * 60 * 1000;

const enc = new TextEncoder();

async function secrets() {
  const { env } = await getCloudflareContext({ async: true });
  const password = env.ADMIN_PASSWORD;
  const secret = env.AUTH_SECRET;
  if (!password || !secret || secret.length < 32) throw new Error("Admin secrets are not set");
  return { env, password, secret };
}

async function hmac(secret: string, password: string, data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`${secret}\0${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Compares without leaking, through timing, how much of the value matched */
function sameBytes(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

const sha256 = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));

/** True when this request carries a valid, unexpired admin cookie */
export async function isAdmin(): Promise<boolean> {
  await connection(); // checks the clock: always at request time, never prerendered
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const { password, secret } = await secrets();
  return sameBytes(enc.encode(b64url(await hmac(secret, password, `admin.${exp}`))), enc.encode(sig));
}

/** The guard: call first in every admin page and admin action */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/prijava");
}

export async function logIn(attempt: string): Promise<{ ok: true } | { error: string }> {
  let s: Awaited<ReturnType<typeof secrets>>;
  try {
    s = await secrets();
  } catch {
    return { error: "Lozinka za admin još nije postavljena." };
  }
  const { env, password, secret } = s;
  const ip = (await headers()).get("cf-connecting-ip") ?? "local";
  const since = Date.now() - WINDOW_MS;

  let recent: number;
  try {
    await env.DB.prepare("DELETE FROM login_attempts WHERE at < ?").bind(since).run();
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND at >= ?")
      .bind(ip, since)
      .first<{ n: number }>();
    recent = row?.n ?? 0;
  } catch {
    return { error: "Prijava trenutno ne radi. Pokušajte ponovo za minut." };
  }
  if (recent >= MAX_TRIES) return { error: "Previše pokušaja. Sačekajte 5 minuta." };

  // Spaces at either end are ignored (phones add one after autocomplete or a paste)
  if (!sameBytes(await sha256(attempt.trim()), await sha256(password.trim()))) {
    try {
      await env.DB.prepare("INSERT INTO login_attempts (ip, at) VALUES (?, ?)").bind(ip, Date.now()).run();
    } catch {
      return { error: "Prijava trenutno ne radi. Pokušajte ponovo za minut." };
    }
    const left = MAX_TRIES - recent - 1;
    return {
      error: left > 0 ? `Pogrešna lozinka. ${left === 1 ? "Još jedan pokušaj." : `Još ${left} pokušaja.`}` : "Pogrešna lozinka. Sačekajte 5 minuta.",
    };
  }

  await env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?").bind(ip).run().catch(() => {});
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  (await cookies()).set(COOKIE, `${exp}.${b64url(await hmac(secret, password, `admin.${exp}`))}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(exp),
  });
  return { ok: true };
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
