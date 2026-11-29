import { describe, expect, it } from "vitest";

import { buildContentSecurityPolicy } from "@/lib/security/csp";

const nonce = "test-nonce";

describe("buildContentSecurityPolicy", () => {
  it("allows Blob media playback", () => {
    const policy = buildContentSecurityPolicy({ nonce });

    expect(policy).toContain("media-src 'self' https://*.public.blob.vercel-storage.com");
  });

  it("allows the Vercel Blob client upload API and CDN", () => {
    const policy = buildContentSecurityPolicy({ nonce });

    expect(policy).toContain("connect-src 'self' https://vercel.com https://*.public.blob.vercel-storage.com");
  });

  it("keeps the per-request nonce and strict-dynamic", () => {
    const policy = buildContentSecurityPolicy({ nonce });

    expect(policy).toContain(`'nonce-${nonce}'`);
    expect(policy).toContain("'strict-dynamic'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
  });

  it("adds development-only sources", () => {
    const development = buildContentSecurityPolicy({
      nonce,
      isDevelopment: true,
    });

    expect(development).toContain("'unsafe-eval'");
    expect(development).toContain("ws:");
    expect(development).not.toContain("upgrade-insecure-requests");

    const production = buildContentSecurityPolicy({ nonce });

    expect(production).not.toContain("'unsafe-eval'");
    expect(production).toContain("upgrade-insecure-requests");
  });

  it("uses the preview frame allowlist", () => {
    const policy = buildContentSecurityPolicy({
      nonce,
      frameSources: ["https://*.vercel.app", "https://example.com"],
    });

    expect(policy).toContain("frame-src https://*.vercel.app https://example.com");
  });

  it("falls back to 'none' for frames", () => {
    expect(buildContentSecurityPolicy({ nonce })).toContain("frame-src 'none'");
  });
});
