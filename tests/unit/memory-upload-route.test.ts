import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApiMock, handleUploadMock, sameOriginMock, rateLimitMock } =
  vi.hoisted(() => ({
    requireAdminApiMock: vi.fn(),
    handleUploadMock: vi.fn(),
    sameOriginMock: vi.fn(),
    rateLimitMock: vi.fn(),
  }));

vi.mock("@/lib/auth/guards", () => ({
  requireAdminApi: requireAdminApiMock,
}));

vi.mock("@/lib/auth/rate-limit", () => ({
  isMemoryUploadRateLimited: rateLimitMock,
  recordMemoryUpload: vi.fn(async () => undefined),
}));

vi.mock("@/lib/env", () => ({
  env: { BLOB_READ_WRITE_TOKEN: "test-token", MEMORY_MAX_VIDEO_MB: 100 },
}));

vi.mock("@/lib/security/origin", () => ({
  assertSameOrigin: sameOriginMock,
}));

vi.mock("@vercel/blob/client", () => ({
  handleUpload: handleUploadMock,
}));

import { POST } from "@/app/api/memories/upload/route";

const adminSession = {
  user: { id: "admin-1", role: "ADMIN" },
};

function request(): Request {
  return new Request("http://localhost:3000/api/memories/upload", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:3000",
    },
    body: JSON.stringify({
      type: "blob.generate-client-token",
      payload: {
        pathname: "memories/videos/a.mp4",
        multipart: true,
        clientPayload: null,
      },
    }),
  });
}

beforeEach(() => {
  requireAdminApiMock.mockReset();
  handleUploadMock.mockReset();
  sameOriginMock.mockReset();
  rateLimitMock.mockReset();
  sameOriginMock.mockResolvedValue(undefined);
  rateLimitMock.mockResolvedValue(false);
});

describe("POST /api/memories/upload", () => {
  it("rejects anonymous requests with 401", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: false, status: 401 });

    const response = await POST(request());

    expect(response.status).toBe(401);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("rejects signed-in non-admins with 403", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: false, status: 403 });

    const response = await POST(request());

    expect(response.status).toBe(403);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("rejects cross-origin requests", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: true, session: adminSession });
    sameOriginMock.mockRejectedValue(new Error("cross origin"));

    const response = await POST(request());

    expect(response.status).toBe(403);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("returns 429 when the admin is rate limited", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: true, session: adminSession });
    rateLimitMock.mockResolvedValue(true);

    const response = await POST(request());

    expect(response.status).toBe(429);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("returns a client token for an admin", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: true, session: adminSession });
    handleUploadMock.mockResolvedValue({
      type: "blob.generate-client-token",
      clientToken: "signed-token",
    });

    const response = await POST(request());
    const body = (await response.json()) as { clientToken: string };

    expect(response.status).toBe(200);
    expect(body.clientToken).toBe("signed-token");
    expect(handleUploadMock).toHaveBeenCalledTimes(1);
  });

  it("rejects pathnames outside memories/videos", async () => {
    requireAdminApiMock.mockResolvedValue({ ok: true, session: adminSession });
    handleUploadMock.mockImplementation(
      async (options: {
        onBeforeGenerateToken: (pathname: string) => Promise<unknown>;
      }) => options.onBeforeGenerateToken("memories/posters/a.webp"),
    );

    const response = await POST(request());

    expect(response.status).toBe(400);
  });
});
