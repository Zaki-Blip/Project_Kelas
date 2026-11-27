import "server-only";

import { redirect } from "next/navigation";

import type { AuthSession } from "@/lib/auth/session";
import { hasSessionCookie } from "@/lib/auth/cookies";
import { getSession } from "@/lib/auth/session";

/**
 * Admin-only page guard. Public visitors never reach this; they are redirected
 * to the hidden admin login page.
 */
export async function requireAdmin(nextPath = "/admin"): Promise<AuthSession> {
  const session = await getSession();

  if (!session) {
    const params = new URLSearchParams({ next: nextPath });

    if (await hasSessionCookie()) {
      params.set("expired", "1");
    }

    redirect(`/login?${params.toString()}`);
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard?notice=forbidden");
  }

  return session;
}

/**
 * Server Action variant of the admin guard. Actions must return a safe error
 * instead of redirecting so the caller cannot use them as a navigation oracle.
 */
export async function getAdminSession(): Promise<AuthSession | null> {
  const session = await getSession();

  return session?.user.role === "ADMIN" ? session : null;
}
