import { describe, expect, it } from "vitest";

import {
  INVALID_IMAGE_ERROR,
  MAX_IMAGE_BYTES,
  parseUploadScope,
  validateImageFile,
} from "@/lib/storage/upload-image";

function imageFile(
  type: string,
  bytes = 16,
  name = "foto",
): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("validateImageFile", () => {
  it("accepts JPEG, PNG, and WebP files within the size limit", () => {
    expect(validateImageFile(imageFile("image/jpeg"))).toBeNull();
    expect(validateImageFile(imageFile("image/png"))).toBeNull();
    expect(validateImageFile(imageFile("image/webp"))).toBeNull();
  });

  it("rejects unsupported MIME types", () => {
    expect(validateImageFile(imageFile("image/svg+xml"))).toBe(INVALID_IMAGE_ERROR);
    expect(validateImageFile(imageFile("text/html"))).toBe(INVALID_IMAGE_ERROR);
  });

  it("rejects empty and oversized files", () => {
    expect(validateImageFile(imageFile("image/jpeg", 0))).toBe(INVALID_IMAGE_ERROR);
    expect(
      validateImageFile(imageFile("image/jpeg", MAX_IMAGE_BYTES + 1)),
    ).toBe(INVALID_IMAGE_ERROR);
  });

  it("accepts a file exactly at the size limit", () => {
    expect(
      validateImageFile(imageFile("image/jpeg", MAX_IMAGE_BYTES)),
    ).toBeNull();
  });
});

describe("parseUploadScope", () => {
  it("supports memory scopes", () => {
    expect(parseUploadScope("memory-image")).toBe("memory-image");
    expect(parseUploadScope("memory-poster")).toBe("memory-poster");
  });

  it("keeps existing scopes and falls back to projects", () => {
    expect(parseUploadScope("profiles")).toBe("profiles");
    expect(parseUploadScope("projects")).toBe("projects");
    expect(parseUploadScope("unknown")).toBe("projects");
    expect(parseUploadScope(null)).toBe("projects");
  });
});
