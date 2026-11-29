import { isBlobUrl } from "@/lib/security/images";

export type MemoryMediaKind = "image" | "video" | "poster";

const MEMORY_PATH_PREFIX: Record<MemoryMediaKind, string> = {
  image: "/memories/images/",
  video: "/memories/videos/",
  poster: "/memories/posters/",
};

const MEMORY_PATH = /^\/memories\/(?:images|videos|posters)\/[a-z0-9][a-z0-9/._~-]*$/i;
const SEED_MEMORY_IMAGE = /^\/seed\/memories\/[a-z0-9-]+\.(?:png|jpe?g|webp)$/i;

export function getMemoryPathname(value: string): string | null {
  if (!isBlobUrl(value)) {
    return null;
  }

  try {
    const { pathname } = new URL(value);

    if (
      !MEMORY_PATH.test(pathname) ||
      pathname.includes("..") ||
      pathname.includes("//")
    ) {
      return null;
    }

    return pathname;
  } catch {
    return null;
  }
}

/**
 * Memory media must live on the same Vercel Blob host allowlist as the
 * rest of the app and inside `memories/`. The kind argument additionally pins
 * the folder so a poster URL can never be used as a video (or the reverse).
 */
export function isAllowedMemoryMediaUrl(
  value: string,
  kind?: MemoryMediaKind,
): boolean {
  // Demo seed photos live in the repository, not Blob storage.
  if (SEED_MEMORY_IMAGE.test(value)) {
    return kind === undefined || kind === "image";
  }

  const pathname = getMemoryPathname(value);

  if (!pathname) {
    return false;
  }

  return kind ? pathname.startsWith(MEMORY_PATH_PREFIX[kind]) : true;
}

/** Any orphaned upload under `memories/` may be cleaned up. */
export function isMemoryBlobUrl(value: string): boolean {
  return getMemoryPathname(value) !== null;
}

export function getMemoryMediaKind(value: string): MemoryMediaKind | null {
  const pathname = getMemoryPathname(value);

  if (!pathname) {
    return null;
  }

  if (pathname.startsWith(MEMORY_PATH_PREFIX.video)) {
    return "video";
  }

  if (pathname.startsWith(MEMORY_PATH_PREFIX.poster)) {
    return "poster";
  }

  if (pathname.startsWith(MEMORY_PATH_PREFIX.image)) {
    return "image";
  }

  return null;
}

export const MEMORY_VIDEO_CONTENT_TYPES = ["video/mp4", "video/webm"] as const;
