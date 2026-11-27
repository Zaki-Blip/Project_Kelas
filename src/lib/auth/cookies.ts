import "server-only";

import { cookies } from "next/headers";

import {
  SESSION_COOKIE_NAME_DEVELOPMENT,
  SESSION_MAX_AGE_SECONDS,
  getSessionCookieName,
  isProduction,
} from "@/lib/auth/constants";

export async function getSessionCookie(): Promise<string | null> {
  const cookieStore = await cookies();

  // Read the legacy unprefixed cookie too, so sessions created before the
  // `__Host-` prefix migration keep working.
  return (
    cookieStore.get(getSessionCookieName())?.value ??
    cookieStore.get(SESSION_COOKIE_NAME_DEVELOPMENT)?.value ??
    null
  );
}

export async function hasSessionCookie(): Promise<boolean> {
  const cookieStore = await cookies();

  return (
    cookieStore.has(getSessionCookieName()) ||
    cookieStore.has(SESSION_COOKIE_NAME_DEVELOPMENT)
  );
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set({
    name: getSessionCookieName(),
    value: token,
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_MAX_AGE_SECONDS,
    priority: "high",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const names = new Set([
    getSessionCookieName(),
    SESSION_COOKIE_NAME_DEVELOPMENT,
    "__Host-kk_session",
  ]);

  for (const name of names) {
    try {
      cookieStore.set({
        name,
        value: "",
        httpOnly: true,
        secure: name.startsWith("__Host-") ? true : isProduction(),
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
        maxAge: 0,
      });
    } catch {
      // Ignore cookies the current protocol cannot set (e.g. __Host- on HTTP).
    }
  }
}
