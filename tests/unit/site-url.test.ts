import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveSiteUrl } from "@/lib/site-url";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveSiteUrl", () => {
  it("uses a configured APP_URL", () => {
    vi.stubEnv("APP_URL", "https://karyakelas.example");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");

    expect(resolveSiteUrl().toString()).toBe("https://karyakelas.example/");
  });

  it("ignores a loopback APP_URL on Vercel", () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("APP_URL", "http://localhost:3000");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "project-kelas-deploy.vercel.app");
    vi.stubEnv("VERCEL_URL", "");

    expect(resolveSiteUrl().toString()).toBe(
      "https://project-kelas-deploy.vercel.app/",
    );
  });

  it("falls back to the deployment hostname on previews", () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("APP_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "preview-abc.vercel.app");

    expect(resolveSiteUrl().toString()).toBe("https://preview-abc.vercel.app/");
  });

  it("falls back to localhost outside Vercel", () => {
    vi.stubEnv("APP_URL", "");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");

    expect(resolveSiteUrl().toString()).toBe("http://localhost:3000/");
  });
});
