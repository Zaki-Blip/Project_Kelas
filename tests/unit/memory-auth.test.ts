import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSessionMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: getSessionMock,
}));

vi.mock("@/lib/auth/cookies", () => ({
  hasSessionCookie: vi.fn(async () => false),
}));

import { requireAdminApi } from "@/lib/auth/guards";
import type { AuthSession } from "@/lib/auth/session";

const session: AuthSession = {
  id: "session-1",
  expiresAt: new Date(Date.now() + 60_000),
  user: {
    id: "user-1",
    fullName: "Admin Kelas",
    username: "admin",
    email: "admin@example.test",
    role: "ADMIN",
  },
};

beforeEach(() => {
  getSessionMock.mockReset();
});

describe("requireAdminApi", () => {
  it("returns 401 without a session", async () => {
    getSessionMock.mockResolvedValue(null);

    await expect(requireAdminApi()).resolves.toEqual({
      ok: false,
      status: 401,
    });
  });

  it("returns 403 for a signed-in non-admin", async () => {
    getSessionMock.mockResolvedValue({
      ...session,
      user: { ...session.user, role: "USER" },
    });

    await expect(requireAdminApi()).resolves.toEqual({
      ok: false,
      status: 403,
    });
  });

  it("returns the session for an admin", async () => {
    getSessionMock.mockResolvedValue(session);

    await expect(requireAdminApi()).resolves.toEqual({
      ok: true,
      session,
    });
  });
});
