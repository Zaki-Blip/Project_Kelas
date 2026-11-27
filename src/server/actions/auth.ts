"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { Role } from "@/generated/prisma/client";
import { createSession, destroySession } from "@/lib/auth/session";
import { DUMMY_PASSWORD_HASH, verifyPassword } from "@/lib/auth/password";
import { getClientIp } from "@/lib/auth/request";
import {
  clearLoginFailures,
  isLoginRateLimited,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { prisma } from "@/lib/db";
import { assertSameOrigin, OriginError } from "@/lib/security/origin";
import { safeNextPath } from "@/lib/security/urls";
import { loginSchema } from "@/lib/validation/auth";
import type { AuthActionState } from "@/types/action";

const INVALID_REQUEST_ERROR = "Permintaan tidak valid. Muat ulang halaman lalu coba lagi.";
const INVALID_LOGIN_ERROR = "Email/username atau password salah.";
const RATE_LIMIT_ERROR = "Terlalu banyak percobaan. Coba lagi nanti.";
const GENERIC_ERROR = "Terjadi kesalahan. Coba lagi nanti.";

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function getOptionalFormString(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);

  return typeof value === "string" ? value : undefined;
}

export async function loginAction(
  previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  try {
    await assertSameOrigin();
  } catch (error) {
    if (!(error instanceof OriginError)) {
      console.error("Login origin check failed.", error);
    }

    return { formError: INVALID_REQUEST_ERROR, values: previousState?.values };
  }

  const rawIdentifier = getFormString(formData, "identifier");
  const parsed = loginSchema.safeParse({
    identifier: rawIdentifier,
    password: getFormString(formData, "password"),
    next: getOptionalFormString(formData, "next"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { identifier: rawIdentifier },
    };
  }

  const { identifier, password, next } = parsed.data;
  const nextPath = safeNextPath(next);

  try {
    const headerStore = await headers();
    const ip = getClientIp(headerStore);

    if (await isLoginRateLimited(identifier, ip)) {
      return { formError: RATE_LIMIT_ERROR, values: { identifier } };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      select: {
        id: true,
        passwordHash: true,
        role: true,
      },
    });

    let passwordMatches = false;

    if (user) {
      passwordMatches = await verifyPassword(user.passwordHash, password);
    } else {
      await verifyPassword(DUMMY_PASSWORD_HASH, password);
    }

    // Only administrators can sign in. Regular visitor accounts are no longer
    // part of the product, so any non-admin user is rejected with the same
    // generic error as a wrong password.
    if (!user || !passwordMatches || user.role !== Role.ADMIN) {
      await recordLoginFailure(identifier, ip);

      return { formError: INVALID_LOGIN_ERROR, values: { identifier } };
    }

    await clearLoginFailures(identifier, ip);
    await createSession(user.id);
  } catch (error) {
    console.error("Login failed.", error);

    return { formError: GENERIC_ERROR, values: { identifier } };
  }

  redirect(nextPath);
}

export async function logoutAction(): Promise<void> {
  try {
    await assertSameOrigin();
  } catch (error) {
    if (!(error instanceof OriginError)) {
      console.error("Logout origin check failed.", error);
    }

    redirect("/");
  }

  try {
    await destroySession();
  } catch (error) {
    console.error("Logout failed.", error);
  }

  redirect("/");
}
